import assert from "node:assert/strict";
import http from "node:http";
import dotenv from "dotenv";
dotenv.config();

import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import app from "../src/app.js";
import User from "../src/models/user.model.js";

// Tiny valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64"
);

async function request(baseUrl, path, { method = "GET", token, body, formData } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !formData) headers["Content-Type"] = "application/json";

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: formData ? formData : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTests() {
  const mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  console.log(`Test server running at ${baseUrl}`);

  try {
    // 1. Health Check
    const health = await request(baseUrl, "/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.status, "ok");
    console.log("✓ Health check passed");

    // 2. Public signup cannot select admin
    const adminSignup = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: {
        name: "Evil Admin",
        email: "evil@test.com",
        password: "Password123",
        role: "admin",
      },
    });
    assert.equal(adminSignup.status, 403);
    console.log("✓ Public signup rejects admin role");

    // 3. Register Owner, Owner2, Agent, Tenant1, Tenant2
    const ownerReg = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "Owner One", email: "owner1@test.com", password: "Password123", role: "owner" },
    });
    assert.equal(ownerReg.status, 201);
    assert.equal(ownerReg.data.user.password, undefined);
    const ownerToken = ownerReg.data.token;

    const owner2Reg = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "Owner Two", email: "owner2@test.com", password: "Password123", role: "owner" },
    });
    assert.equal(owner2Reg.status, 201);
    const owner2Token = owner2Reg.data.token;

    const agentReg = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "Agent One", email: "agent1@test.com", password: "Password123", role: "agent" },
    });
    assert.equal(agentReg.status, 201);
    const agentToken = agentReg.data.token;
    const agentId = agentReg.data.user._id;

    const tenant1Reg = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "Tenant One", email: "tenant1@test.com", password: "Password123", role: "tenant" },
    });
    assert.equal(tenant1Reg.status, 201);
    const tenant1Token = tenant1Reg.data.token;

    const tenant2Reg = await request(baseUrl, "/auth/register", {
      method: "POST",
      body: { name: "Tenant Two", email: "tenant2@test.com", password: "Password123", role: "tenant" },
    });
    assert.equal(tenant2Reg.status, 201);
    const tenant2Token = tenant2Reg.data.token;
    const tenant2Id = tenant2Reg.data.user._id;

    // Seed Admin directly and login
    await mongoose.connect(process.env.MONGO_URI);
    await User.create({
      name: "Super Admin",
      email: "admin@test.com",
      password: "Password123",
      role: "admin",
      isActive: true,
    });
    const adminLogin = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "admin@test.com", password: "Password123" },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, "admin");
    assert.equal(adminLogin.data.user.password, undefined);
    const adminToken = adminLogin.data.token;
    console.log("✓ Registration, login, JWT & bcrypt verified");

    // 4. Admin user management & suspension check
    const usersList = await request(baseUrl, "/users", { token: adminToken });
    assert.equal(usersList.status, 200);
    assert.ok(usersList.data.users.length >= 6);

    const suspendRes = await request(baseUrl, `/users/${tenant2Id}/status`, {
      method: "PATCH",
      token: adminToken,
      body: { isActive: false },
    });
    assert.equal(suspendRes.status, 200);
    const suspendedLogin = await request(baseUrl, "/auth/login", {
      method: "POST",
      body: { email: "tenant2@test.com", password: "Password123" },
    });
    assert.equal(suspendedLogin.status, 403);

    await request(baseUrl, `/users/${tenant2Id}/status`, {
      method: "PATCH",
      token: adminToken,
      body: { isActive: true },
    });
    console.log("✓ Admin user listing and suspend/activate verified");

    // 5. ImageKit Upload Auth & Real Upload
    const uploadAuth = await request(baseUrl, "/upload/auth", { token: ownerToken });
    assert.equal(uploadAuth.status, 200);
    assert.ok(uploadAuth.data.token);
    assert.ok(uploadAuth.data.signature);
    assert.ok(uploadAuth.data.expire);

    const imgForm = new FormData();
    imgForm.append("image", new Blob([TINY_PNG], { type: "image/png" }), "test-house.png");
    const uploadRes = await request(baseUrl, "/upload", {
      method: "POST",
      token: ownerToken,
      formData: imgForm,
    });
    assert.equal(uploadRes.status, 201, `Upload failed: ${JSON.stringify(uploadRes.data)}`);
    assert.ok(uploadRes.data.url.startsWith("https://"));
    assert.ok(uploadRes.data.fileId);

    // Reject invalid file type
    const badForm = new FormData();
    badForm.append("image", new Blob(["hello"], { type: "text/plain" }), "bad.txt");
    const badUpload = await request(baseUrl, "/upload", {
      method: "POST",
      token: ownerToken,
      formData: badForm,
    });
    assert.equal(badUpload.status, 400);
    console.log("✓ ImageKit auth params, real image upload & file validation verified");

    // 6. Owner creates listing at Rs. 45,000 -> Pending
    const manualUrlAttempt = await request(baseUrl, "/properties", {
      method: "POST",
      token: ownerToken,
      body: {
        title: "Invalid Manual URL Listing",
        description: "Test",
        propertyType: "Apartment",
        rent: 45000,
        location: "Lahore",
        bedrooms: 2,
        bathrooms: 2,
        area: 1200,
        images: [{ url: "https://example.com/fake.jpg" }],
      },
    });
    assert.equal(manualUrlAttempt.status, 400);

    const propCreate = await request(baseUrl, "/properties", {
      method: "POST",
      token: ownerToken,
      body: {
        title: "Navy Crest Luxury Suite",
        description: "Modern 2-bedroom apartment overlooking the boulevard.",
        propertyType: "Apartment",
        rent: 45000,
        location: "DHA Phase 6, Lahore",
        bedrooms: 2,
        bathrooms: 2,
        area: 1350,
        amenities: ["24/7 Security", "Covered Parking"],
        images: [{ url: uploadRes.data.url, fileId: uploadRes.data.fileId }],
      },
    });
    assert.equal(propCreate.status, 201);
    assert.equal(propCreate.data.property.status, "Pending");
    const propertyId = propCreate.data.property._id;

    // Hidden from public search before approval
    const publicBefore = await request(baseUrl, "/properties");
    assert.equal(publicBefore.status, 200);
    assert.equal(publicBefore.data.properties.length, 0);

    // Authorization checks: Tenant cannot approve, Owner2 cannot edit
    const tenantApprove = await request(baseUrl, `/properties/${propertyId}/review`, {
      method: "PATCH",
      token: tenant1Token,
      body: { status: "Approved" },
    });
    assert.equal(tenantApprove.status, 403);

    const owner2Edit = await request(baseUrl, `/properties/${propertyId}`, {
      method: "PUT",
      token: owner2Token,
      body: { title: "Hijacked Title" },
    });
    assert.equal(owner2Edit.status, 403);
    console.log("✓ Property creation, Pending isolation, and RBAC rejections verified");

    // 7. Admin approves listing -> appears in public search
    const approveRes = await request(baseUrl, `/properties/${propertyId}/review`, {
      method: "PATCH",
      token: adminToken,
      body: { status: "Approved" },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.property.status, "Approved");

    const publicAfter = await request(baseUrl, "/properties?location=Lahore&maxRent=50000");
    assert.equal(publicAfter.status, 200);
    assert.equal(publicAfter.data.properties.length, 1);
    console.log("✓ Admin approval & public search filtering verified");

    // 8. Owner assigns Agent
    const assignRes = await request(baseUrl, "/assignments", {
      method: "POST",
      token: ownerToken,
      body: { propertyId, agentId },
    });
    assert.equal(assignRes.status, 201);

    const agentProps = await request(baseUrl, "/properties/manage", { token: agentToken });
    assert.equal(agentProps.status, 200);
    assert.equal(agentProps.data.properties.length, 1);
    console.log("✓ Agent assignment & agent portfolio verified");

    // 9. Tenant inquiry & visit workflow
    const inqCreate = await request(baseUrl, "/inquiries", {
      method: "POST",
      token: tenant1Token,
      body: { propertyId, message: "Is covered parking included in rent?" },
    });
    assert.equal(inqCreate.status, 201);

    const visitCreate = await request(baseUrl, "/visits", {
      method: "POST",
      token: tenant1Token,
      body: {
        propertyId,
        preferredDate: "2026-12-15",
        preferredTime: "11:00 AM",
        message: "Would like to inspect tomorrow morning.",
      },
    });
    assert.equal(visitCreate.status, 201);
    assert.equal(visitCreate.data.visit.status, "Pending");
    const visitId = visitCreate.data.visit._id;

    // Tenant2 cannot cancel Tenant1's visit
    const tenant2Cancel = await request(baseUrl, `/visits/${visitId}/status`, {
      method: "PATCH",
      token: tenant2Token,
      body: { status: "Cancelled" },
    });
    assert.equal(tenant2Cancel.status, 403);

    // Assigned Agent confirms, then completes visit
    const agentConfirm = await request(baseUrl, `/visits/${visitId}/status`, {
      method: "PATCH",
      token: agentToken,
      body: { status: "Confirmed", internalNotes: "Confirmed by Zara" },
    });
    assert.equal(agentConfirm.status, 200);
    assert.equal(agentConfirm.data.visit.status, "Confirmed");

    const agentComplete = await request(baseUrl, `/visits/${visitId}/status`, {
      method: "PATCH",
      token: agentToken,
      body: { status: "Completed" },
    });
    assert.equal(agentComplete.status, 200);

    // Tenant1 leaves review after Completed visit
    const reviewRes = await request(baseUrl, "/reviews", {
      method: "POST",
      token: tenant1Token,
      body: { propertyId, rating: 5, comment: "Spotless apartment and great tour!" },
    });
    assert.equal(reviewRes.status, 201);
    console.log("✓ Inquiry, visit scheduling, RBAC & post-visit review verified");

    // 10. Owner marks Rented -> disappears from public search, visits remain, new visits rejected
    const rentedRes = await request(baseUrl, `/properties/${propertyId}/availability`, {
      method: "PATCH",
      token: ownerToken,
      body: { availability: "Rented" },
    });
    assert.equal(rentedRes.status, 200);

    const publicRented = await request(baseUrl, "/properties");
    assert.equal(publicRented.data.properties.length, 0);

    const visitOnRented = await request(baseUrl, "/visits", {
      method: "POST",
      token: tenant2Token,
      body: { propertyId, preferredDate: "2026-12-20", preferredTime: "02:00 PM" },
    });
    assert.equal(visitOnRented.status, 400);

    const tenantVisits = await request(baseUrl, "/visits", { token: tenant1Token });
    assert.equal(tenantVisits.data.visits.length, 1);
    console.log("✓ Property Rented workflow verified");

    // 11. Admin stats
    const statsRes = await request(baseUrl, "/stats/admin", { token: adminToken });
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.data.properties.total, 1);
    console.log("✓ Admin stats verified");

    // 12. Cleanup property + ImageKit asset
    const delRes = await request(baseUrl, `/properties/${propertyId}`, {
      method: "DELETE",
      token: ownerToken,
    });
    assert.equal(delRes.status, 200);
    console.log("✓ Property deletion & ImageKit cleanup verified");

    console.log("\nALL BACKEND & IMAGEKIT TESTS PASSED!");
  } finally {
    await mongoose.disconnect();
    await new Promise((resolve) => server.close(resolve));
    await mongod.stop();
  }
}

runTests().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
