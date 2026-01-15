'use client';

import { useState, FormEvent, KeyboardEvent } from 'react';
import { motion } from 'framer-motion';

interface ChatInputProps {
    onSubmit: (message: string) => void;
    disabled: boolean;
    placeholder?: string;
}

export function ChatInput({ onSubmit, disabled, placeholder = "What's on your mind?" }: ChatInputProps) {
    const [message, setMessage] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSubmit(message.trim());
            setMessage('');
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    return (
        <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
                display: 'flex',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '24px',
                alignItems: 'center',
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(20px)',
                boxShadow: isFocused
                    ? '0 8px 32px rgba(99, 102, 241, 0.15), 0 0 0 2px var(--color-accent-primary)'
                    : '0 4px 20px rgba(0, 0, 0, 0.08)',
                border: '1px solid rgba(0, 0, 0, 0.04)',
                transition: 'all 200ms ease',
            }}
        >
            <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={placeholder}
                disabled={disabled}
                rows={1}
                style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'var(--font-family)',
                    fontSize: 'var(--font-size-base)',
                    color: 'var(--color-text-primary)',
                    minHeight: '24px',
                    maxHeight: '120px',
                    padding: '4px 0',
                    lineHeight: '1.5',
                }}
            />
            <motion.button
                type="submit"
                disabled={disabled || !message.trim()}
                whileHover={{ scale: disabled || !message.trim() ? 1 : 1.05 }}
                whileTap={{ scale: disabled || !message.trim() ? 1 : 0.95 }}
                style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: disabled || !message.trim()
                        ? 'var(--color-bg-tertiary)'
                        : 'linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary))',
                    color: disabled || !message.trim() ? 'var(--color-text-muted)' : 'white',
                    border: 'none',
                    cursor: disabled || !message.trim() ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 150ms ease',
                    flexShrink: 0,
                    boxShadow: disabled || !message.trim()
                        ? 'none'
                        : '0 4px 12px rgba(99, 102, 241, 0.3)',
                }}
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
            </motion.button>
        </motion.form>
    );
}
