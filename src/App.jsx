import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import CampusCareLogo from './components/common/CampusCareLogo';
import { COMPLAINT_STATUSES } from './config/institution';

import Home from './pages/public/Home';
import StudentLogin from './pages/auth/StudentLogin';
import StudentSignup from './pages/auth/StudentSignup';
import AdminLogin from './pages/auth/AdminLogin';
import ResetPassword from './pages/auth/ResetPassword';
import StudentDashboard from './pages/student/StudentDashboard';
import RegisterComplaint from './pages/student/RegisterComplaint';
import MyComplaints from './pages/student/MyComplaints';
import TrackComplaints from './pages/student/TrackComplaints';
import ComplaintHistory from './pages/student/ComplaintHistory';
import ComplaintDetails from './pages/shared/ComplaintDetails';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManagementComplaints from './pages/admin/ManagementComplaints';
import ManagementTeams from './pages/admin/ManagementTeams';
import Analytics from './pages/admin/Analytics';
import Profile from './pages/shared/Profile';

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <CampusCareLogo compact />
      <h1 className="mt-8 font-display text-6xl font-extrabold text-navy-900">
        404
      </h1>
      <p className="mt-2 text-base font-medium text-slate-600">
        The page you are looking for does not exist on CampusCare.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-royal-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-royal-500"
      >
        Return to Homepage
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/student/signup" element={<StudentSignup />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/register-complaint"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <RegisterComplaint />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/complaints"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <MyComplaints />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/complaints/:complaintId"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <ComplaintDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/track"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <TrackComplaints />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/history"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <ComplaintHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementComplaints statusPreset="ALL" title="All Complaints" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints/pending"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementComplaints
                    statusPreset={COMPLAINT_STATUSES.PENDING}
                    title="Pending Complaints"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints/in-progress"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementComplaints
                    statusPreset={COMPLAINT_STATUSES.IN_PROGRESS}
                    title="In Progress Complaints"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints/resolved"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementComplaints
                    statusPreset={COMPLAINT_STATUSES.RESOLVED}
                    title="Resolved Complaints"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints/rejected"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementComplaints
                    statusPreset={COMPLAINT_STATUSES.REJECTED}
                    title="Rejected Complaints"
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/complaints/detail/:complaintId"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ComplaintDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/teams"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <ManagementTeams />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Analytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Convenience redirects */}
            <Route path="/student" element={<Navigate to="/student/dashboard" replace />} />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
