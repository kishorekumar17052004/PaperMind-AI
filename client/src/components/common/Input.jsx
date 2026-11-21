import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import clsx from 'clsx';

export function Input({
  label,
  type = 'text',
  error,
  helperText,
  id,
  className = '',
  required = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-textColor mb-1.5 uppercase tracking-wider">
          {label} {required && <span className="text-statusDanger">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={inputType}
          className={clsx(
            'w-full px-3.5 py-2.5 bg-surface text-textColor text-sm rounded-sm border transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-brand-700/20 focus:border-brand-700',
            error ? 'border-statusDanger focus:ring-red-500/20 focus:border-statusDanger' : 'border-borderColor',
            isPassword ? 'pr-10' : '',
            className
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-mutedText hover:text-textColor focus:outline-none"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-statusDanger font-medium">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-mutedText">{helperText}</p>}
    </div>
  );
}
