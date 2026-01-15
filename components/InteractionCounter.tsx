'use client';

interface InteractionCounterProps {
    remaining: number;
    max: number;
}

export function InteractionCounter({ remaining, max }: InteractionCounterProps) {
    const percentage = (remaining / max) * 100;

    let color = 'var(--color-accent-secondary)';
    if (percentage <= 25) {
        color = 'var(--color-error)';
    } else if (percentage <= 50) {
        color = 'var(--color-warning)';
    }

    return (
        <div className="counter-badge">
            <span style={{ color }}>
                <strong>{remaining}</strong>
            </span>
            <span>/ {max} remaining</span>
        </div>
    );
}
