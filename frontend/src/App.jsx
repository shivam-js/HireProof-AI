import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home/Home";
import AuthLayout from "./layouts/AuthLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const JobsPage = lazy(() => import("./pages/Dashboard/JobsPage"));
const CandidatesPage = lazy(() => import("./pages/Dashboard/CandidatesPage"));
const ShortlistedPage = lazy(() => import("./pages/Dashboard/ShortlistedPage"));
const ReportsPage = lazy(() => import("./pages/Dashboard/ReportsPage"));
const AdminPage = lazy(() => import("./pages/Admin/AdminPage"));
const PublicApplyPage = lazy(() => import("./pages/Public/PublicApplyPage"));

const Login = lazy(() => import("./pages/auth/pages/Login"));
const Register = lazy(() => import("./pages/auth/pages/Register"));
const ForgotPassword = lazy(() => import("./pages/auth/pages/ForgotPassword"));

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
    <div className="flex items-center gap-3 text-sm font-semibold">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      Loading workspace...
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/apply/:jobId" element={<PublicApplyPage />} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/jobs"
            element={
              <ProtectedRoute>
                <JobsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/candidates"
            element={
              <ProtectedRoute>
                <CandidatesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/shortlisted"
            element={
              <ProtectedRoute>
                <ShortlistedPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/reports"
            element={
              <ProtectedRoute>
                <ReportsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
