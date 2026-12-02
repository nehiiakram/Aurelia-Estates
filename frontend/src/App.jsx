import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import BrowsePropertiesPage from "./pages/BrowsePropertiesPage";
import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import AccessDeniedPage from "./pages/AccessDeniedPage";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminListingsPage from "./pages/admin/AdminListingsPage";
import AdminActivityPage from "./pages/admin/AdminActivityPage";

import OwnerPropertiesPage from "./pages/owner/OwnerPropertiesPage";
import OwnerPropertyFormPage from "./pages/owner/OwnerPropertyFormPage";
import OwnerInquiriesVisitsPage from "./pages/owner/OwnerInquiriesVisitsPage";

import AgentPropertiesPage from "./pages/agent/AgentPropertiesPage";
import AgentInquiriesPage from "./pages/agent/AgentInquiriesPage";
import AgentVisitsPage from "./pages/agent/AgentVisitsPage";

import TenantDashboardPage from "./pages/tenant/TenantDashboardPage";
import TenantSavedPage from "./pages/tenant/TenantSavedPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col bg-[#071124] text-slate-100">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/properties" element={<BrowsePropertiesPage />} />
                <Route path="/properties/:id" element={<PropertyDetailsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/access-denied" element={<AccessDeniedPage />} />

                {/* Shared Authenticated Profile */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/listings"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminListingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/activity"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminActivityPage />
                    </ProtectedRoute>
                  }
                />

                {/* Owner Routes */}
                <Route
                  path="/owner"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <OwnerPropertiesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/properties/new"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <OwnerPropertyFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/properties/:id/edit"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <OwnerPropertyFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/requests"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <OwnerInquiriesVisitsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Agent Routes */}
                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute allowedRoles={["agent"]}>
                      <AgentPropertiesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agent/inquiries"
                  element={
                    <ProtectedRoute allowedRoles={["agent"]}>
                      <AgentInquiriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agent/visits"
                  element={
                    <ProtectedRoute allowedRoles={["agent"]}>
                      <AgentVisitsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Tenant Routes */}
                <Route
                  path="/tenant"
                  element={
                    <ProtectedRoute allowedRoles={["tenant"]}>
                      <TenantDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/tenant/saved"
                  element={
                    <ProtectedRoute allowedRoles={["tenant"]}>
                      <TenantSavedPage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
