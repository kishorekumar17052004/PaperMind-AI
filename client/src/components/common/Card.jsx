import React from 'react';
import clsx from 'clsx';

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={clsx(
        'bg-surface border border-borderColor rounded-md shadow-card transition-all',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
