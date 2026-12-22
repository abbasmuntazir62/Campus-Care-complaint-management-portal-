import React from 'react';

const TONE_MAP = {
  navy: {
    iconBg: 'bg-navy-900/8',
    iconText: 'text-navy-900',
    accent: 'border-t-navy-900',
  },
  blue: {
    iconBg: 'bg-blue-50',
    iconText: 'text-royal-600',
    accent: 'border-t-royal-600',
  },
  orange: {
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-600',
    accent: 'border-t-orange-500',
  },
  green: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    accent: 'border-t-emerald-500',
  },
  red: {
    iconBg: 'bg-red-50',
    iconText: 'text-red-600',
    accent: 'border-t-red-500',
  },
};

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'blue',
  onClick,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.blue;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`shadow-card group flex w-full flex-col justify-between rounded-2xl border border-slate-200/80 border-t-[3px] bg-white p-5 text-left transition-all duration-200 ${styles.accent} ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${styles.iconBg} ${styles.iconText}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {subtext && (
        <p className="mt-3 text-xs font-medium text-slate-500">{subtext}</p>
      )}
    </Wrapper>
  );
}
