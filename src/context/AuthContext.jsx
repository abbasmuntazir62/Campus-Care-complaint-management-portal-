import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchAccountProfile,
  loginAdmin as loginAdminService,
  loginStudent as loginStudentService,
  logoutUser as logoutUserService,
  refreshAuthUser,
  registerStudent as registerStudentService,
  updateStudentProfile as updateStudentProfileService,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');

  const syncProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null);
      setProfile(null);
      setRole(null);
      return;
    }

    try {
      const account = await fetchAccountProfile(authUser.id);
      setUser({ ...authUser, uid: authUser.id });
      setRole(account.role);
      setProfile(account.profile);
      setAuthError('');
    } catch (err) {
      console.error('Failed to load user profile from Supabase:', err);
      setUser({ ...authUser, uid: authUser.id });
      setRole(null);
      setProfile(null);
      setAuthError(
        err.message || 'Could not load your account profile from Supabase.'
      );
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;

    // Initial session restoration
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      await syncProfile(session?.user || null);
      if (mounted) setLoading(false);
    });

    // Listen to sign-in, sign-out, token refresh, and password recovery events
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        setRole(null);
        setAuthError('');
        setLoading(false);
        return;
      }
      if (session?.user) {
        // Defer profile query to avoid blocking Supabase's auth lock
        setTimeout(() => {
          if (mounted) {
            syncProfile(session.user).finally(() => {
              if (mounted) setLoading(false);
            });
          }
        }, 0);
      } else {
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [syncProfile]);

  const registerStudent = useCallback(async (formData) => {
    const result = await registerStudentService(formData);
    if (!result.needsEmailConfirmation && result.user) {
      setUser({ ...result.user, uid: result.user.id });
      setProfile(result.profile);
      setRole(result.role);
      setAuthError('');
    }
    return result;
  }, []);

  const loginStudent = useCallback(async (credentials) => {
    const result = await loginStudentService(credentials);
    setUser({ ...result.user, uid: result.user.id });
    setProfile(result.profile);
    setRole('student');
    setAuthError('');
    return result;
  }, []);

  const loginAdmin = useCallback(async (credentials) => {
    const result = await loginAdminService(credentials);
    setUser({ ...result.user, uid: result.user.id });
    setProfile(result.profile);
    setRole('admin');
    setAuthError('');
    return result;
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await logoutUserService();
    }
    setUser(null);
    setProfile(null);
    setRole(null);
    setAuthError('');
  }, []);

  const refreshVerification = useCallback(async () => {
    const updatedUser = await refreshAuthUser();
    if (updatedUser) {
      setUser({ ...updatedUser, uid: updatedUser.id });
      return Boolean(updatedUser.email_confirmed_at || updatedUser.confirmed_at);
    }
    return false;
  }, []);

  const updateProfileData = useCallback(
    async (updates) => {
      if (!user || role !== 'student') {
        throw new Error('Only signed-in students can update this profile.');
      }
      const updated = await updateStudentProfileService(user.id, updates);
      setProfile(updated);
      return updated;
    },
    [user, role]
  );

  const emailVerified = Boolean(
    user?.email_confirmed_at || user?.confirmed_at
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        loading,
        authError,
        isConfigured: isSupabaseConfigured,
        isAuthenticated: Boolean(user && role && profile),
        isStudent: role === 'student',
        isAdmin: role === 'admin',
        emailVerified,
        registerStudent,
        loginStudent,
        loginAdmin,
        logout,
        refreshVerification,
        updateProfileData,
        reloadProfile: async () => {
          const current = await refreshAuthUser();
          await syncProfile(current);
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
