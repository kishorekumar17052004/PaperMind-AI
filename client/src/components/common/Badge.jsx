import React from 'react';
import clsx from 'clsx';

export function Badge({ status = 'uploaded', children, className = '' }) {
  const statusConfig = {
    ready: {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500',
      label: 'Ready to Chat',
    },
    processing: {
      bg: 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse',
      dot: 'bg-amber-500',
      label: 'Processing PDF',
    },
    uploaded: {
      bg: 'bg-blue-50 text-blue-800 border-blue-200',
      dot: 'bg-blue-500',
      label: 'Uploaded',
    },
    failed: {
      bg: 'bg-red-50 text-red-800 border-red-200',
      dot: 'bg-red-500',
      label: 'Processing Failed',
    },
    deleting: {
      bg: 'bg-gray-100 text-gray-700 border-gray-200',
      dot: 'bg-gray-400',
      label: 'Deleting',
    },
  };

  const current = statusConfig[status] || {
    bg: 'bg-gray-50 text-gray-700 border-gray-200',
    dot: 'bg-gray-400',
    label: status,
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        current.bg,
        className
      )}
    >
      <span className={clsx('h-1.5 w-1.5 rounded-full', current.dot)} />
      {children || current.label}
    </span>
  );
}
