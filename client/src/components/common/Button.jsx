import React from 'react';
import clsx from 'clsx';

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-700/30 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
  };

  const variantStyles = {
    primary: 'bg-brand-700 text-white hover:bg-brand-500 shadow-sm',
    secondary: 'bg-brand-100 text-brand-800 hover:bg-brand-200',
    outline: 'border border-borderColor text-textColor hover:bg-black/5 bg-transparent',
    ghost: 'text-textColor hover:bg-black/5 bg-transparent',
    danger: 'bg-statusDanger text-white hover:bg-red-700 shadow-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      {...props}
    >
      {loading && (
        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
