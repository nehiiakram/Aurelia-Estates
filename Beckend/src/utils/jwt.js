import jwt from "jsonwebtoken";
import crypto from "node:crypto";

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0) {
    return process.env.JWT_SECRET;
  }
  const seed = process.env.IMAGEKIT_PRIVATE_KEY || process.env.MONGO_URI || "dev-portal-secret";
  return crypto.createHash("sha256").update(`property-portal:${seed}`).digest("hex");
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
