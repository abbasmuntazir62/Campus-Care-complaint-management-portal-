import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)?.trim();

const isPlaceholder = (value) => {
  if (!value) return true;
  const lowered = value.toLowerCase();
  return (
    lowered.includes('your-project-ref') ||
    lowered.includes('your-supabase') ||
    lowered.includes('your_supabase') ||
    lowered === 'undefined' ||
    lowered === 'null'
  );
};

export const missingSupabaseKeys = [];
if (isPlaceholder(supabaseUrl)) missingSupabaseKeys.push('VITE_SUPABASE_URL');
if (isPlaceholder(supabaseAnonKey)) missingSupabaseKeys.push('VITE_SUPABASE_ANON_KEY');

export const isSupabaseConfigured = missingSupabaseKeys.length === 0;

export const STORAGE_BUCKET = 'complaint-images';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    const error = new Error(
      'Supabase is not configured yet. Copy .env.example to .env and add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.'
    );
    error.code = 'supabase/not-configured';
    throw error;
  }
  return supabase;
}
