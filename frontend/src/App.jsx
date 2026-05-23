// src/App.jsx
// CHANGES: Add public HomePage at "/" for unauthenticated users
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import HomePage from './pages/home/HomePage';

// Auth Pages
import Login          from './pages/auth/Login';
import Register       from './pages/auth/Register';
import VerifyOtp      from './pages/auth/VerifyOtp';
import ForgotPassword from './pages/auth/ForgotPassword';

// Main Pages
import Dashboard        from './pages/dashboard/Dashboard';
import PlotListing      from './pages/plots/PlotListing';
import PlotDetail       from './pages/plots/PlotDetail';
import PlotComparison   from './pages/plots/PlotComparison';
import BookingPage      from './pages/booking/BookingPage';
import BuilderDashboard from './pages/builder/BuilderDashboard';
import Analytics        from './pages/analytics/Analytics';
import AdminDashboard   from './pages/admin/AdminDashboard';

// Profile Pages (NEW)
import { EditProfile, ChangePassword, ProfileHistory } from './pages/profile/ProfilePages';

// Booking Pages (NEW)
import BuilderBookings  from './pages/booking/Builderbookings';
import CustomerBookings from './pages/booking/Customerbookings';

// Layout & Guard
import MainLayout    from './components/layout/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

/** Shows landing page for guests, admin panel for ADMIN, dashboard for others */
function SmartHome() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;
  if (isAuthenticated && isAdmin) return <Navigate to="/admin" replace />;
  if (isAuthenticated) return <Dashboard />;
  return <HomePage />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login"           element={<Login />} />
        <Route path="/register"        element={<Register />} />
        <Route path="/verify-email"    element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Protected App Routes — wrapped in MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="/"          element={<SmartHome />} />
          <Route path="/plots"     element={<PlotListing />} />
          <Route path="/plots/:id" element={<PlotDetail />} />
          <Route path="/compare"   element={<PlotComparison />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/book/:plotId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
          <Route path="/builder"   element={
            <ProtectedRoute roles={['BUILDER','ADMIN']}>
              <BuilderDashboard />
            </ProtectedRoute>
          } />

          {/* ── Admin Route ── */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* ── Profile Routes (NEW) ── */}
          <Route path="/profile/edit"     element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/profile/password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
          <Route path="/profile/history"  element={<ProtectedRoute><ProfileHistory /></ProtectedRoute>} />

          {/* ── Bookings Routes (NEW) ── */}
          <Route path="/builder/bookings" element={
            <ProtectedRoute roles={['BUILDER','ADMIN']}>
              <BuilderBookings />
            </ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute>
              <CustomerBookings />
            </ProtectedRoute>
          } />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}