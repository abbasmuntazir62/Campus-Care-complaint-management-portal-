import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, ArrowLeft, Info } from 'lucide-react';
import CampusCareLogo from '@/components/common/CampusCareLogo';
import SupabaseConfigBanner from '@/components/common/SupabaseConfigBanner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import {
  COURSES,
  DEPARTMENTS,
  INSTITUTION,
  SEMESTERS,
  YEARS,
} from '@/config/institution';
import {
  validatePassword,
  validateStudentEmail,
} from '@/utils/validators';
import { getFriendlySupabaseError } from '@/utils/formatters';

export default function StudentSignup() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: DEPARTMENTS[0],
    course: COURSES[0],
    year: YEARS[0],
    semester: SEMESTERS[0],
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSentEmail, setConfirmationSentEmail] = useState('');

  const { registerStudent, isConfigured } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const errors = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    const emailCheck = validateStudentEmail(form.email);
    if (!emailCheck.valid) {
      errors.email = emailCheck.message;
    }
    const pwdErr = validatePassword(form.password);
    if (pwdErr) {
      errors.password = pwdErr;
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.department) errors.department = 'Select a department.';
    if (!form.course) errors.course = 'Select a course.';
    if (!form.year) errors.year = 'Select your year.';
    if (!form.semester) errors.semester = 'Select your semester.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await registerStudent(form);
      if (result.needsEmailConfirmation) {
        setConfirmationSentEmail(form.email.trim().toLowerCase());
        toast.success(
          'Account created! Please verify your email before signing in.',
          'Check Your Inbox'
        );
        return;
      }
      toast.success(
        `Account created! Your roll number is ${result.profile?.rollNumber || 'assigned'}.`,
        'Registration Complete'
      );
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setSubmitError(getFriendlySupabaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link to="/">
            <CampusCareLogo compact />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <SupabaseConfigBanner compact />

        <div className="shadow-card mt-5 overflow-hidden rounded-3xl border border-slate-200/80 bg-white">
          <div className="border-b border-slate-100 bg-gradient-to-r from-navy-900 to-navy-800 px-6 py-6 text-white sm:px-8">
            <span className="inline-flex rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-200">
              Student Registration â€¢ {INSTITUTION.shortName}
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Create Your Student Account
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Register with your official {INSTITUTION.collegeName} email. A
              unique roll number (e.g.,{' '}
              <span className="font-mono text-blue-200">
                {INSTITUTION.shortName}
                {INSTITUTION.academicYear}-10482
              </span>
              ) will be generated once and saved permanently to your profile.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
            {confirmationSentEmail ? (
              <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <h2 className="font-display text-xl font-bold text-emerald-900">
                  Verify Your College Email
                </h2>
                <p className="text-sm text-emerald-800">
                  We sent a confirmation link to{' '}
                  <strong className="font-mono">{confirmationSentEmail}</strong>.
                  Once confirmed, sign in to access your dashboard and assigned
                  roll number.
                </p>
                <Link
                  to="/student/login"
                  className="inline-flex items-center justify-center rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
                >
                  Proceed to Student Login
                </Link>
              </div>
            ) : (
            <>
            {submitError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </div>
            )}

            <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
              <p>
                {INSTITUTION.allowedStudentDomains.length > 0 ? (
                  <>
                    Allowed domain:{' '}
                    <strong className="font-mono text-navy-900">
                      @{INSTITUTION.allowedStudentDomains.join(', @')}
                    </strong>
                    .
                  </>
                ) : (
                  <>Any valid email address is accepted for student registration.</>
                )}{' '}
                Verify your account via the confirmation link sent to your email
                if email confirmation is enabled.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  College Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder={INSTITUTION.demoEmails.student}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Min. 8 chars (letters & numbers)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-4 pr-11 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Confirm Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-4 pr-11 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Department *
                </label>
                <select
                  value={form.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Course *
                </label>
                <select
                  value={form.course}
                  onChange={(e) => updateField('course', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                >
                  {COURSES.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Year *
                </label>
                <select
                  value={form.year}
                  onChange={(e) => updateField('year', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                >
                  {YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Semester *
                </label>
                <select
                  value={form.semester}
                  onChange={(e) => updateField('semester', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-royal-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-royal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Register Student Account'}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have a student account?{' '}
              <Link
                to="/student/login"
                className="font-semibold text-royal-600 hover:text-royal-500"
              >
                Sign In
              </Link>
            </p>
            </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
