import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ArrowLeft, KeyRound, CheckCircle2 } from 'lucide-react';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import SupabaseConfigBanner from '@/components/common/SupabaseConfigBanner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { resetPassword } from '@/services/authService';
import { INSTITUTION } from '@/config/institution';
import { validateEmailFormat } from '@/utils/validators';
import { getFriendlySupabaseError } from '@/utils/formatters';

export default function StudentLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password mode
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const { loginStudent, isConfigured } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/student/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const emailErr = validateEmailFormat(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginStudent({ email, password });
      toast.success(
        `Welcome back, ${result.profile.fullName}!`,
        'Signed In'
      );
      navigate(from.startsWith('/student') ? from : '/student/dashboard', {
        replace: true,
      });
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
      toast.success('Password reset link sent to your email.');
    } catch (err) {
      setError(getFriendlySupabaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-royal-600 p-12 text-white lg:flex lg:w-[44%]">
        <div>
          <Link to="/">
            <CampusCareLogo variant="light" />
          </Link>
        </div>

        <div className="max-w-md space-y-5">
          <span className="inline-flex rounded-full border border-blue-400/25 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
            Student Portal
          </span>
          <h1 className="font-display text-3xl font-extrabold leading-tight">
            Report campus issues and track every resolution in real time.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Sign in with your verified {INSTITUTION.shortName} college email to
            view your permanent roll number, submit complaints, and check live
            updates from college management teams.
          </p>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-blue-100 backdrop-blur-sm">
            <p className="font-semibold text-white">Illustrative Demo Email</p>
            <p className="mt-1 font-mono">{INSTITUTION.demoEmails.student}</p>
            <p className="mt-1 text-[11px] text-blue-200/80">
              Example format only â€” create a real student account via Student Signup once Supabase is connected.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Â© {INSTITUTION.academicYear} CampusCare | {INSTITUTION.collegeName}
        </p>
      </div>

      {/* Right Form Panel */}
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
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold text-navy-900">
                {resetMode ? 'Reset Your Password' : 'Student Login'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                {resetMode
                  ? `Enter your ${INSTITUTION.shortName} college email to receive a password reset link.`
                  : `Access your ${INSTITUTION.collegeName} student dashboard.`}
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
                    We sent a password reset link to{' '}
                    <strong className="font-mono">{email}</strong>. Check your
                    inbox and spam folder.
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
                    Return to Student Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePasswordReset} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      College Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={INSTITUTION.demoEmails.student}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-royal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-royal-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {submitting ? 'Sending Link...' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(false);
                      setError('');
                    }}
                    className="w-full py-2 text-center text-sm font-medium text-slate-600 hover:text-navy-900"
                  >
                    Cancel and return to login
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="student-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    College Email
                  </label>
                  <input
                    id="student-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={INSTITUTION.demoEmails.student}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="student-password"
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
                      id="student-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-4 pr-11 text-sm text-slate-900 outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-royal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <LogIn className="h-4 w-4" />
                  {submitting ? 'Signing In...' : 'Sign In to Student Portal'}
                </button>
              </form>
            )}

            <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
              <p>
                New student at {INSTITUTION.shortName}?{' '}
                <Link
                  to="/student/signup"
                  className="font-semibold text-royal-600 hover:text-royal-500"
                >
                  Create Student Account
                </Link>
              </p>
              <p className="text-xs text-slate-500">
                College Management Team?{' '}
                <Link
                  to="/admin/login"
                  className="font-semibold text-navy-900 hover:underline"
                >
                  Go to Admin Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
