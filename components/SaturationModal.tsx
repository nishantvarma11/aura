'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { AuraLogicSaturationResponse } from '@/lib/types';

interface SaturationModalProps {
    isOpen: boolean;
    response: AuraLogicSaturationResponse | null;
    onDismiss: () => void;
}

export function SaturationModal({ isOpen, response, onDismiss }: SaturationModalProps) {
    const [countdown, setCountdown] = useState(600); // 10 minutes in seconds
    const [canDismiss, setCanDismiss] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setCountdown(600);
            setCanDismiss(false);
            return;
        }

        // Allow dismiss after 30 seconds (for better UX, full 10min would be too long)
        const dismissTimer = setTimeout(() => {
            setCanDismiss(true);
        }, 30000);

        // Countdown timer
        const interval = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    setCanDismiss(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            clearTimeout(dismissTimer);
            clearInterval(interval);
        };
    }, [isOpen]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!response) return null;

    return (
        <Modal isOpen={isOpen}>
            <div className="text-center">
                {/* Saturation Icon */}
                <div
                    style={{
                        width: '64px',
                        height: '64px',
                        margin: '0 auto var(--space-xl)',
                        background: 'var(--color-accent-muted)',
                        borderRadius: 'var(--radius-full)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-primary)" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                </div>

                <h3 style={{ marginBottom: 'var(--space-lg)' }}>
                    Logic Saturation Reached
                </h3>

                <p className="text-secondary mb-xl" style={{ lineHeight: 'var(--line-height-relaxed)' }}>
                    {response.message}
                </p>

                {/* Next Steps */}
                <div
                    style={{
                        textAlign: 'left',
                        padding: 'var(--space-lg)',
                        background: 'var(--color-bg-primary)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-xl)',
                    }}
                >
                    <p className="text-sm text-muted mb-md">Suggested Actions:</p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                        {response.next_steps.map((step, index) => (
                            <li
                                key={index}
                                className="flex gap-sm mb-sm"
                                style={{ alignItems: 'flex-start' }}
                            >
                                <span className="text-accent">•</span>
                                <span className="text-secondary text-sm">{step}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Timer */}
                {!canDismiss && (
                    <div className="mb-lg">
                        <p className="text-muted text-sm mb-sm">Pause timer</p>
                        <p style={{
                            fontSize: 'var(--font-size-2xl)',
                            fontWeight: 'var(--font-weight-bold)',
                            color: 'var(--color-accent-secondary)'
                        }}>
                            {formatTime(countdown)}
                        </p>
                    </div>
                )}

                <Button
                    variant={canDismiss ? 'primary' : 'secondary'}
                    fullWidth
                    size="lg"
                    onClick={onDismiss}
                    disabled={!canDismiss}
                >
                    {canDismiss ? "I've Taken a Break" : 'Please Wait...'}
                </Button>

                <p className="text-xs text-muted mt-lg">
                    {response.footer}
                </p>
            </div>
        </Modal>
    );
}
