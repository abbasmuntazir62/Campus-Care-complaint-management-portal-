import { requireSupabase } from '../lib/supabase';
import { validateStudentEmail } from '../utils/validators';

/**
 * Normalizes a Supabase `public.profiles` row (snake_case) to the camelCase
 * shape used across the existing CampusCare React UI components.
 */
export function mapProfileRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    uid: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    rollNumber: row.roll_number || '',
    department: row.department || '',
    course: row.course || '',
    year: row.year || '',
    semester: row.semester || '',
    assignedTeam: row.assigned_team || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetches the authenticated user's profile and role directly from Postgres.
 * Never trusts client-side state or editable user_metadata for roles.
 */
export async function fetchAccountProfile(userId) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, email, role, roll_number, department, course, year, semester, assigned_team, created_at, updated_at'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return { role: null, profile: null };

  const profile = mapProfileRow(data);
  return { role: profile.role, profile };
}

/**
 * Registers a new student via Supabase Auth.
 * The Postgres trigger `on_auth_user_created` creates the `public.profiles`
 * row with role strictly locked to 'student' and generates a unique roll_number.
 */
export async function registerStudent({
  fullName,
  email,
  password,
  department,
  course,
  year,
  semester,
}) {
  const supabase = requireSupabase();
  const normalizedEmail = email.trim().toLowerCase();

  const domainCheck = validateStudentEmail(normalizedEmail);
  if (!domainCheck.valid) {
    throw new Error(domainCheck.message);
  }

  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/student/login`,
      data: {
        full_name: fullName.trim(),
        department,
        course,
        year,
        semester,
      },
    },
  });

  if (error) throw error;

  // Supabase returns an empty identities array when email already exists
  // (when email enumeration protection is enabled).
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    throw new Error(
      'An account with this college email already exists. Please sign in instead.'
    );
  }

  const needsEmailConfirmation = !data.session;
  if (needsEmailConfirmation || !data.user) {
    return {
      user: data.user,
      session: null,
      profile: null,
      role: 'student',
      needsEmailConfirmation: true,
    };
  }

  const account = await fetchAccountProfile(data.user.id);
  return {
    user: data.user,
    session: data.session,
    profile: account.profile,
    role: account.role || 'student',
    needsEmailConfirmation: false,
  };
}

export async function loginStudent({ email, password }) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;

  const account = await fetchAccountProfile(data.user.id);

  if (account.role === 'admin') {
    await supabase.auth.signOut();
    throw new Error(
      'This account belongs to the College Management Team. Please sign in through the Admin Login portal.'
    );
  }

  if (account.role !== 'student' || !account.profile) {
    await supabase.auth.signOut();
    throw new Error(
      'No student profile was found for this account. Please ensure the SQL schema migration has been run or contact support.'
    );
  }

  return {
    user: data.user,
    session: data.session,
    profile: account.profile,
    role: 'student',
  };
}

export async function loginAdmin({ email, password }) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) throw error;

  const account = await fetchAccountProfile(data.user.id);

  if (account.role !== 'admin' || !account.profile) {
    await supabase.auth.signOut();
    throw new Error(
      'Access denied. This account is not authorized as an administrator in the profiles table.'
    );
  }

  return {
    user: data.user,
    session: data.session,
    profile: account.profile,
    role: 'admin',
  };
}

export async function resetPassword(email) {
  const supabase = requireSupabase();
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    {
      redirectTo: `${window.location.origin}/reset-password`,
    }
  );
  if (error) throw error;
}

export async function updatePassword(newPassword) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data.user;
}

export async function resendVerificationEmail(email) {
  const supabase = requireSupabase();
  let targetEmail = email?.trim().toLowerCase();
  if (!targetEmail) {
    const { data } = await supabase.auth.getUser();
    targetEmail = data?.user?.email;
  }
  if (!targetEmail) {
    throw new Error('Could not determine your email address to resend verification.');
  }

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: targetEmail,
    options: {
      emailRedirectTo: `${window.location.origin}/student/login`,
    },
  });
  if (error) throw error;
}

export async function refreshAuthUser() {
  const supabase = requireSupabase();
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user || null;
}

export async function updateStudentProfile(userId, updates) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: updates.fullName.trim(),
      department: updates.department,
      course: updates.course,
      year: updates.year,
      semester: updates.semester,
    })
    .eq('id', userId)
    .select(
      'id, full_name, email, role, roll_number, department, course, year, semester, assigned_team, created_at, updated_at'
    )
    .single();

  if (error) throw error;
  return mapProfileRow(data);
}

export async function logoutUser() {
  const supabase = requireSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
