import React from 'react';

export function PageLoader({ label = 'Loading CampusCare...' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-royal-600" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2.5">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="h-8 w-14 rounded bg-slate-200" />
            </div>
            <div className="h-11 w-11 rounded-xl bg-slate-100" />
          </div>
          <div className="mt-4 h-3 w-32 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="animate-pulse space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center gap-4 py-2">
          <div className="h-4 w-28 rounded bg-slate-200" />
          <div className="h-4 flex-1 rounded bg-slate-100" />
          <div className="hidden h-4 w-28 rounded bg-slate-100 sm:block" />
          <div className="h-6 w-20 rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
