'use client';

import { ReactNode, MouseEvent } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps {
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    loading?: boolean;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
    className?: string;
    children: ReactNode;
}

export function Button({
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    disabled = false,
    type = 'button',
    onClick,
    className = '',
    children,
}: ButtonProps) {
    const baseClass = 'btn';
    const variantClass = `btn-${variant}`;
    const sizeClass = size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : '';
    const widthClass = fullWidth ? 'btn-full' : '';

    const classes = [baseClass, variantClass, sizeClass, widthClass, className]
        .filter(Boolean)
        .join(' ');

    return (
        <motion.button
            whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
            className={classes}
            disabled={disabled || loading}
            type={type}
            onClick={onClick}
        >
            {loading ? (
                <>
                    <span className="spinner" />
                    Processing...
                </>
            ) : (
                children
            )}
        </motion.button>
    );
}
