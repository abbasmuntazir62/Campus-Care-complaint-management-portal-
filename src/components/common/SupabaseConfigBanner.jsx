import React from 'react';
import { AlertTriangle, Terminal } from 'lucide-react';
import { isSupabaseConfigured, missingSupabaseKeys } from '@/lib/supabase';

export default function SupabaseConfigBanner({ compact = false }) {
  if (isSupabaseConfigured) return null;

  return (
    <div
      className={`rounded-2xl border border-amber-200 bg-amber-50/90 text-amber-950 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold text-amber-950">
            Supabase Connection Needed
          </p>
          <p className="mt-1 leading-relaxed text-amber-900/90">
            Authentication, Postgres database queries, Realtime updates, and
            image uploads require your Supabase project credentials. No fake or
            dummy data is used.
          </p>
          {!compact && (
            <div className="mt-3 space-y-1.5 rounded-xl border border-amber-200/80 bg-white/80 p-3 font-mono text-xs text-slate-700">
              <div className="flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-800">
                <Terminal className="h-3.5 w-3.5 text-royal-600" />
                Quick setup
              </div>
              <p>1. Copy <code>.env.example</code> to <code>.env</code></p>
              <p>
                2. Add your Supabase Project URL &amp; publishable/anon key (missing:{' '}
                {missingSupabaseKeys.join(', ')})
              </p>
              <p>
                3. Run <code>supabase/migrations/001_campuscare_schema.sql</code> in the Supabase SQL Editor
              </p>
              <p>4. Restart <code>npm run dev</code></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
