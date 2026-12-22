import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  Lock,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import SupabaseConfigBanner from '@/components/common/SupabaseConfigBanner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { resetPassword } from '@/services/authService';
import { INSTITUTION } from '@/config/institution';
import { validateEmailFormat } from '@/utils/validators';
import { getFriendlySupabaseError } from '@/utils/formatters';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const { loginAdmin, isConfigured } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const emailErr = validateEmailFormat(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (!password) {
      setError('Please enter your official management password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginAdmin({ email, password });
      toast.success(
        `Welcome back, ${result.profile.fullName}!`,
        'Admin Portal Unlocked'
      );
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(getFriendlySupabaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setError('');
    const emailErr = validateEmailFormat(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email);
      setResetSent(true);
      toast.success('Reset link sent if this account is registered.');
    } catch (err) {
      setError(getFriendlySupabaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left Security Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:w-[44%]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-royal-600/25 blur-3xl"
        />
        <div className="relative">
          <Link to="/">
            <CampusCareLogo variant="light" />
          </Link>
        </div>

        <div className="relative max-w-md space-y-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/25 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
            <ShieldCheck className="h-3.5 w-3.5 text-blue-300" />
            Authorized Management Portal
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight">
            {INSTITUTION.shortName} Complaint Operations &amp; Team Management
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Review student submissions, assign specialized maintenance teams,
            update statuses, and maintain complete resolution records.
          </p>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs">
            <p className="font-semibold text-white">
              Supabase-Backed Access Control
            </p>
            <p className="mt-2 leading-relaxed text-slate-300">
              Admin accounts are stored permanently in Supabase Auth and
              authorized through Row Level Security (<code>profiles.role = &apos;admin&apos;</code>).
              Sign in directly with your provisioned administrator email and password.
            </p>
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          Â© {INSTITUTION.academicYear} CampusCare | {INSTITUTION.collegeName}
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-navy-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <div className="lg:hidden">
              <CampusCareLogo showCollege={false} compact />
            </div>
          </div>

          <SupabaseConfigBanner compact />

          <div className="shadow-card mt-5 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-blue-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-navy-900">
                  {resetMode ? 'Admin Password Reset' : 'Admin Portal Login'}
                </h2>
                <p className="text-xs text-slate-500">
                  {INSTITUTION.collegeName} Management
                </p>
              </div>
            </div>

            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-900" />
              <p>
                <strong>Public admin signup is disabled.</strong> Administrator
                accounts must be provisioned securely in Supabase Auth and promoted in the{' '}
                <code>profiles</code> database table by an authorized
                institution owner.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {resetMode ? (
              resetSent ? (
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <p className="text-sm text-slate-700">
                    If <strong className="font-mono">{email}</strong> is registered
                    in Supabase Auth, a reset link has been sent.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(false);
                      setResetSent(false);
                      setError('');
                    }}
                    className="w-full rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy-800"
                  >
                    Return to Admin Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePasswordReset} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Official Management Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={INSTITUTION.demoEmails.admin}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm outline-none transition focus:border-navy-900 focus:bg-white focus:ring-4 focus:ring-slate-200"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {submitting ? 'Sending...' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(false);
                      setError('');
                    }}
                    className="w-full py-2 text-center text-sm font-medium text-slate-600 hover:text-navy-900"
                  >
                    Back to Admin Login
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Official Management Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={INSTITUTION.demoEmails.admin}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-navy-900 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(true);
                        setError('');
                      }}
                      className="text-xs font-semibold text-royal-600 hover:text-royal-500"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter management password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-4 pr-11 text-sm text-slate-900 outline-none transition focus:border-navy-900 focus:bg-white focus:ring-4 focus:ring-slate-200"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isConfigured}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4 text-blue-300" />
                  {submitting ? 'Verifying Access...' : 'Sign In to Admin Portal'}
                </button>
              </form>
            )}

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
              Are you a student?{' '}
              <Link
                to="/student/login"
                className="font-semibold text-royal-600 hover:text-royal-500"
              >
                Use Student Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
