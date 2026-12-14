import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home/Home";
import AuthLayout from "./layouts/AuthLayout";
import Dashboard from "./pages/Dashboard/Dashboard";
import JobsPage from "./pages/Dashboard/JobsPage";
import CandidatesPage from "./pages/Dashboard/CandidatesPage";
import ShortlistedPage from "./pages/Dashboard/ShortlistedPage";
import ReportsPage from "./pages/Dashboard/ReportsPage";
import ProtectedRoute from "./routes/ProtectedRoute";

import Login from "./pages/auth/pages/Login";
import Register from "./pages/auth/pages/Register";
import ForgotPassword from "./pages/auth/pages/ForgotPassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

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
      </Routes>
    </BrowserRouter>
  );
}

export default App;
