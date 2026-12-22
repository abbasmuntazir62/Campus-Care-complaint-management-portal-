import React from 'react';
import { INSTITUTION } from '@/config/institution';

/**
 * Custom fictional university emblem for North Valley Institute of Technology (NVIT)
 * paired with the CampusCare platform wordmark.
 */
export function NvitEmblem({ className = 'h-10 w-10' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label={`${INSTITUTION.shortName} Emblem`}
    >
      <rect width="64" height="64" rx="16" fill="#0B1E3D" />
      <path
        d="M32 9L51 17.5V32C51 43.8 42.9 52.6 32 56C21.1 52.6 13 43.8 13 32V17.5L32 9Z"
        fill="#1D4ED8"
      />
      <path
        d="M32 13.8L46.5 20.3V31.8C46.5 41.1 40.3 48.2 32 51.2C23.7 48.2 17.5 41.1 17.5 31.8V20.3L32 13.8Z"
        fill="#0F2747"
      />
      <path
        d="M24 33L29.5 38.5L40.5 26"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="20.5" r="2.3" fill="#93C5FD" />
    </svg>
  );
}

export default function CampusCareLogo({
  variant = 'dark',
  showCollege = true,
  compact = false,
  className = '',
}) {
  const isLightText = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <NvitEmblem
        className={compact ? 'h-9 w-9 shrink-0' : 'h-10 w-10 shrink-0'}
      />
      <div className="min-w-0 leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display text-lg font-extrabold tracking-tight ${
              isLightText ? 'text-white' : 'text-navy-900'
            }`}
          >
            Campus<span className={isLightText ? 'text-blue-400' : 'text-royal-600'}>Care</span>
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isLightText
                ? 'bg-blue-500/20 text-blue-200 border border-blue-400/25'
                : 'bg-blue-50 text-royal-600 border border-blue-100'
            }`}
          >
            {INSTITUTION.shortName}
          </span>
        </div>
        {showCollege && (
          <p
            className={`truncate text-[11px] font-medium ${
              isLightText ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {INSTITUTION.collegeName}
          </p>
        )}
      </div>
    </div>
  );
}
