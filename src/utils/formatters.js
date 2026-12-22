import { INSTITUTION } from '../config/institution';

/**
 * Generates a formatted candidate roll number like NVIT2026-10482.
 * Note: In Supabase mode, authoritative roll numbers are generated uniquely
 * in PostgreSQL by the `on_auth_user_created` trigger sequence.
 */
export function generateCandidateRollNumber() {
  const randomFive = Math.floor(10000 + Math.random() * 90000);
  return `${INSTITUTION.shortName}${INSTITUTION.academicYear}-${randomFive}`;
}

export function formatComplaintId(sequenceNumber) {
  return `CC-${INSTITUTION.shortName}-${INSTITUTION.academicYear}-${sequenceNumber}`;
}

export function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value, includeTime = false) {
  const date = toDate(value);
  if (!date) return '—';
  const options = includeTime
    ? {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }
    : {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      };
  return new Intl.DateTimeFormat('en-IN', options).format(date);
}

export function formatRelativeTime(value) {
  const date = toDate(value);
  if (!date) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

export function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'CC'
  );
}

export function getStatusStyle(status) {
  switch (status) {
    case 'Pending':
      return {
        bg: 'bg-orange-50',
        text: 'text-orange-700',
        border: 'border-orange-200',
        dot: 'bg-orange-500',
        hex: '#F97316',
      };
    case 'In Progress':
      return {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        dot: 'bg-blue-600',
        hex: '#2563EB',
      };
    case 'Resolved':
      return {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500',
        hex: '#10B981',
      };
    case 'Rejected':
      return {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        dot: 'bg-red-500',
        hex: '#EF4444',
      };
    default:
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        dot: 'bg-slate-400',
        hex: '#64748B',
      };
  }
}

/**
 * Translates common Supabase Auth, PostgREST, and Storage error messages into
 * clear, user-friendly feedback.
 */
export function getFriendlySupabaseError(error) {
  const message = (error?.message || '').trim();
  const code = error?.code || '';
  const lowered = message.toLowerCase();

  if (code === 'supabase/not-configured') return message;

  if (
    lowered.includes('invalid login credentials') ||
    lowered.includes('invalid_credentials')
  ) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (lowered.includes('email not confirmed')) {
    return 'Please verify your email address before signing in. Check your inbox and spam folder.';
  }
  if (lowered.includes('user already registered')) {
    return 'An account with this college email already exists. Try signing in instead.';
  }
  if (lowered.includes('password should be at least')) {
    return 'Password is too short. Use at least 8 characters with letters and numbers.';
  }
  if (lowered.includes('rate limit') || code === '429') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === '42501' || lowered.includes('row-level security')) {
    return 'Permission denied by database security policies (RLS). Verify your account role and policies.';
  }
  if (code === '42P01' || lowered.includes('does not exist')) {
    return 'Database table is missing. Please run supabase/migrations/001_campuscare_schema.sql in the Supabase SQL Editor.';
  }
  if (code === '23505') {
    return 'A duplicate record already exists. Please refresh and try again.';
  }
  if (code === '23514') {
    return message || 'Please verify all form inputs meet the required rules.';
  }
  if (lowered.includes('bucket not found')) {
    return 'Storage bucket "complaint-images" is missing. Run supabase/migrations/001_campuscare_schema.sql to create it.';
  }
  if (lowered.includes('failed to fetch') || lowered.includes('network')) {
    return 'Network error. Please verify your internet connection and VITE_SUPABASE_URL.';
  }

  return message || 'An unexpected error occurred. Please try again.';
}
