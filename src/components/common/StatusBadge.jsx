import React from 'react';
import { getStatusStyle } from '@/utils/formatters';

export default function StatusBadge({ status, size = 'md' }) {
  const style = getStatusStyle(status);
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs'
      : 'px-3 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium ${style.bg} ${style.text} ${style.border} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status || 'Unknown'}
    </span>
  );
}
