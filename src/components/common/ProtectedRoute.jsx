import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/common/LoadingSkeleton';
import SupabaseConfigBanner from '@/components/common/SupabaseConfigBanner';
import { Link } from 'react-router-dom';

/**
 * Enforces role-based route protection.
 * - Unauthenticated users are redirected to the appropriate login portal.
 * - Students cannot access admin routes and vice-versa.
 * - When Firebase credentials are not configured yet, shows setup instructions.
 */
export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { loading, isAuthenticated, role, isConfigured } = useAuth();
  const location = useLocation();

  if (!isConfigured) {
    return (
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-5 px-4 py-12">
        <SupabaseConfigBanner />
        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
          >
            Back to Homepage
          </Link>
          <Link
            to={allowedRoles.includes('admin') ? '/admin/login' : '/student/login'}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Go to Login Page
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return <PageLoader label="Verifying your CampusCare session..." />;
  }

  if (!isAuthenticated) {
    const loginPath = allowedRoles.includes('admin')
      ? '/admin/login'
      : '/student/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const redirectPath =
      role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
