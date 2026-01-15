'use client';

import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface CrisisModalProps {
    isOpen: boolean;
    onAcknowledge: () => void;
}

const CRISIS_PHONE = '9999999999';

export function CrisisModal({ isOpen, onAcknowledge }: CrisisModalProps) {
    return (
        <Modal isOpen={isOpen} variant="crisis">
            <div className="text-center">
                {/* Warning Icon */}
                <div
                    style={{
                        width: '64px',
                        height: '64px',
                        margin: '0 auto var(--space-xl)',
                        background: 'rgba(220, 38, 38, 0.2)',
                        borderRadius: 'var(--radius-full)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-crisis)" strokeWidth="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                </div>

                <h3 style={{ marginBottom: 'var(--space-lg)', color: 'var(--color-text-primary)' }}>
                    Immediate Support Required
                </h3>

                <p className="text-secondary mb-lg" style={{ lineHeight: 'var(--line-height-relaxed)' }}>
                    This system cannot assist with this state.
                    Immediate human support is required.
                </p>

                <div
                    style={{
                        padding: 'var(--space-lg)',
                        background: 'var(--color-bg-primary)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-xl)',
                    }}
                >
                    <p className="text-sm text-muted mb-sm">Emergency Support Line</p>
                    <a
                        href={`tel:${CRISIS_PHONE}`}
                        style={{
                            fontSize: 'var(--font-size-2xl)',
                            fontWeight: 'var(--font-weight-bold)',
                            color: 'var(--color-text-primary)',
                            textDecoration: 'none',
                        }}
                    >
                        {CRISIS_PHONE}
                    </a>
                </div>

                <Button
                    variant="danger"
                    fullWidth
                    size="lg"
                    onClick={onAcknowledge}
                >
                    I Will Seek Immediate Help
                </Button>

                <p className="text-xs text-muted mt-lg">
                    Aura is a metacognitive tool for pattern awareness,<br />
                    not a medical device or crisis service.
                </p>
            </div>
        </Modal>
    );
}
