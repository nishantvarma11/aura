'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { signUp, signInWithGoogle } from '@/lib/firebase';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function SignupPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const validatePassword = (pass: string): string | null => {
        if (pass.length < 8) {
            return 'Password must be at least 8 characters';
        }
        if (!/[A-Z]/.test(pass)) {
            return 'Password must contain at least one uppercase letter';
        }
        if (!/[0-9]/.test(pass)) {
            return 'Password must contain at least one number';
        }
        return null;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');

        // Validate passwords match
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        // Validate password strength
        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        setLoading(true);

        try {
            await signUp(email, password);
            router.push('/onboarding');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create account';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setLoading(true);

        try {
            await signInWithGoogle();
            router.push('/');
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to sign in with Google';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center safe-area-top safe-area-bottom">
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center"
                >
                    {/* Logo */}
                    <h1 className="logo mb-sm">AURA</h1>
                    <p className="text-secondary text-center mb-2xl">
                        Create your account
                    </p>

                    {/* Signup Form */}
                    <div className="card" style={{ width: '100%' }}>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-lg">
                            <Input
                                type="email"
                                label="Email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />

                            <Input
                                type="password"
                                label="Password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />

                            <Input
                                type="password"
                                label="Confirm Password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />

                            <p className="text-xs text-muted">
                                Password must be at least 8 characters with one uppercase letter and one number.
                            </p>

                            {error && (
                                <p className="text-sm" style={{ color: 'var(--color-error)' }}>
                                    {error}
                                </p>
                            )}

                            <Button type="submit" loading={loading} fullWidth size="lg">
                                Create Account
                            </Button>
                        </form>

                        <div className="divider" />

                        <Button
                            type="button"
                            variant="secondary"
                            fullWidth
                            onClick={handleGoogleSignIn}
                            disabled={loading}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Continue with Google
                        </Button>
                    </div>

                    {/* Login Link */}
                    <p className="text-secondary text-sm mt-xl text-center">
                        Already have an account?{' '}
                        <Link href="/login" className="text-accent">
                            Sign in
                        </Link>
                    </p>
                </motion.div>

                {/* Footer Disclaimer */}
                <footer className="footer-disclaimer mt-2xl">
                    Aura is a metacognitive tool for pattern awareness,<br />
                    not a medical device or crisis service.
                </footer>
            </div>
        </main>
    );
}
