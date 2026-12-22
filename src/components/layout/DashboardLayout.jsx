import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, MailCheck, AlertCircle, RefreshCw } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { resendVerificationEmail } from '@/services/authService';
import { getInitials } from '@/utils/formatters';
import { INSTITUTION } from '@/config/institution';

export default function DashboardLayout({
  sidebarItems,
  portalLabel,
  pageTitle,
  pageSubtitle,
  children,
  headerActions,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);

  const { profile, role, emailVerified, logout, refreshVerification } = useAuth();
  const { toast } = useToast();

  const profileRoute = role === 'admin' ? '/admin/profile' : '/student/profile';

  const handleResendVerification = async () => {
    setSendingVerify(true);
    try {
      await resendVerificationEmail(profile?.email);
      toast.success(
        'Verification email sent! Please check your inbox and spam folder.',
        'Email Sent'
      );
    } catch (err) {
      toast.error(err.message || 'Could not resend verification email.');
    } finally {
      setSendingVerify(false);
    }
  };

  const handleCheckVerification = async () => {
    setCheckingVerify(true);
    try {
      const verified = await refreshVerification();
      if (verified) {
        toast.success('Your college email is now verified!', 'Verified');
      } else {
        toast.info(
          'Your email is not verified yet. Open the verification link sent to your inbox.',
          'Still Pending'
        );
      }
    } catch (err) {
      toast.error(err.message || 'Unable to refresh verification status.');
    } finally {
      setCheckingVerify(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      <Sidebar
        items={sidebarItems}
        portalLabel={portalLabel}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-navy-900 sm:text-lg">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {headerActions}
            <Link
              to={profileRoute}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1.5 pl-1.5 pr-3 transition hover:border-blue-200 hover:bg-blue-50/40"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                {getInitials(profile?.fullName)}
              </div>
              <div className="hidden min-w-0 text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900">
                  {profile?.fullName || 'User'}
                </p>
                <p className="max-w-[140px] truncate text-[10px] font-medium text-slate-500">
                  {role === 'admin'
                    ? profile?.assignedTeam || INSTITUTION.shortName
                    : profile?.rollNumber || 'Student'}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Student Email Verification Banner */}
        {role === 'student' && !emailVerified && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5 text-sm text-amber-950">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  <strong className="font-semibold">Verify your email address.</strong>{' '}
                  We sent a verification link to{' '}
                  <span className="font-mono text-xs">{profile?.email}</span>.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={sendingVerify}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
                >
                  <MailCheck className="h-3.5 w-3.5" />
                  {sendingVerify ? 'Sending...' : 'Resend Link'}
                </button>
                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={checkingVerify}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${checkingVerify ? 'animate-spin' : ''}`}
                  />
                  Refresh Status
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main workspace content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
