'use client';

import { motion } from 'framer-motion';
import type { AuraAnalysisResponse } from '@/lib/types';

interface ChatMessageProps {
    response: AuraAnalysisResponse;
}

export function ChatMessage({ response }: ChatMessageProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card"
            style={{
                marginBottom: 'var(--space-lg)',
                padding: 'var(--space-xl)',
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0, 0, 0, 0.04)',
                borderLeft: '3px solid var(--color-accent-primary)',
            }}
        >
            {/* Pattern Badge */}
            <div className="flex items-center gap-sm mb-lg">
                <span className="badge">
                    {response.pattern_identified}
                </span>
            </div>

            {/* Filter Statements */}
            <div className="flex flex-col gap-md mb-xl">
                {response.filter.map((statement, index) => (
                    <motion.p
                        key={index}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 + index * 0.08 }}
                        className="text-secondary"
                        style={{ lineHeight: '1.7', fontSize: 'var(--font-size-base)' }}
                    >
                        {statement}
                    </motion.p>
                ))}
            </div>

            {/* Anchor - Key Insight */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                style={{
                    padding: 'var(--space-lg)',
                    background: 'linear-gradient(135deg, var(--color-accent-muted), rgba(139, 92, 246, 0.05))',
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: 'var(--space-lg)',
                }}
            >
                <p className="text-sm" style={{
                    color: 'var(--color-accent-primary)',
                    fontWeight: 500,
                    fontStyle: 'italic',
                    lineHeight: '1.6'
                }}>
                    "{response.anchor}"
                </p>
            </motion.div>

            {/* Suggested Action */}
            {response.suggested_action && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        padding: 'var(--space-md) var(--space-lg)',
                        background: 'var(--color-bg-tertiary)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-lg)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-md)',
                    }}
                >
                    <span style={{ fontSize: '1.1em' }}>✨</span>
                    <div>
                        <p className="text-xs text-muted mb-xs" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Try this
                        </p>
                        <p className="text-sm font-medium text-primary">
                            {response.suggested_action}
                        </p>
                    </div>
                </motion.div>
            )}

            {/* Void Command */}
            <div style={{ paddingTop: 'var(--space-md)', borderTop: '1px solid rgba(0,0,0,0.04)' }}>
                <p className="text-xs text-muted" style={{ fontFamily: 'monospace', letterSpacing: '0.02em' }}>
                    → {response.void}
                </p>
            </div>
        </motion.div>
    );
}
