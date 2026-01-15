'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
    children: ReactNode;
    className?: string;
    elevated?: boolean;
    animate?: boolean;
}

export function Card({ children, className = '', elevated = false, animate = true }: CardProps) {
    const classes = ['card', elevated ? 'card-elevated' : '', className]
        .filter(Boolean)
        .join(' ');

    if (animate) {
        return (
            <motion.div
                className={classes}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                {children}
            </motion.div>
        );
    }

    return <div className={classes}>{children}</div>;
}
