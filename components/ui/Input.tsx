'use client';

import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, className = '', ...props }, ref) => {
        const inputClasses = ['input', error ? 'input-error' : '', className]
            .filter(Boolean)
            .join(' ');

        return (
            <div className="flex flex-col gap-sm">
                {label && (
                    <label className="text-sm text-secondary">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    className={inputClasses}
                    {...props}
                />
                {error && (
                    <span className="text-xs" style={{ color: 'var(--color-error)' }}>
                        {error}
                    </span>
                )}
            </div>
        );
    }
);

Input.displayName = 'Input';
