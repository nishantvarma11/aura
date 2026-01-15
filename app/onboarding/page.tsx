'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { updateUserConsent } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

interface OnboardingStep {
    id: number;
    title: string;
    content: React.ReactNode;
}

const steps: OnboardingStep[] = [
    {
        id: 1,
        title: 'Welcome to Aura',
        content: (
            <div className="flex flex-col gap-lg">
                <p>
                    Aura is a metacognitive filtering system designed to help you observe
                    and interrupt repetitive thought patterns.
                </p>
                <p>
                    It operates as a cognitive utility — applying logic and probability
                    constraints to mental loops that may benefit from structured observation.
                </p>
                <div className="card" style={{ background: 'var(--color-accent-muted)', border: 'none' }}>
                    <p className="text-sm" style={{ color: 'var(--color-accent-secondary)' }}>
                        This is not a replacement for professional mental health support.
                        It is a tool for pattern awareness.
                    </p>
                </div>
            </div>
        ),
    },
    {
        id: 2,
        title: 'What Aura Does',
        content: (
            <div className="flex flex-col gap-md">
                <div className="flex gap-md items-center">
                    <div className="badge">Pattern</div>
                    <p className="text-secondary">Identifies cognitive loop patterns</p>
                </div>
                <div className="flex gap-md items-center">
                    <div className="badge">Logic</div>
                    <p className="text-secondary">Applies probability constraints</p>
                </div>
                <div className="flex gap-md items-center">
                    <div className="badge">Interrupt</div>
                    <p className="text-secondary">Disrupts repetitive processing</p>
                </div>
                <div className="flex gap-md items-center">
                    <div className="badge">Suppress</div>
                    <p className="text-secondary">Inhibits compulsive action urges</p>
                </div>
                <div className="flex gap-md items-center">
                    <div className="badge">Tolerate</div>
                    <p className="text-secondary">Enforces uncertainty acceptance</p>
                </div>
            </div>
        ),
    },
    {
        id: 3,
        title: 'What Aura Does NOT Do',
        content: (
            <div className="flex flex-col gap-lg">
                <div className="flex flex-col gap-md">
                    <div className="flex gap-md items-center">
                        <span style={{ color: 'var(--color-error)' }}>✕</span>
                        <p className="text-secondary">Does not provide reassurance or comfort</p>
                    </div>
                    <div className="flex gap-md items-center">
                        <span style={{ color: 'var(--color-error)' }}>✕</span>
                        <p className="text-secondary">Does not give advice or recommendations</p>
                    </div>
                    <div className="flex gap-md items-center">
                        <span style={{ color: 'var(--color-error)' }}>✕</span>
                        <p className="text-secondary">Does not diagnose conditions</p>
                    </div>
                    <div className="flex gap-md items-center">
                        <span style={{ color: 'var(--color-error)' }}>✕</span>
                        <p className="text-secondary">Does not act as a therapist or companion</p>
                    </div>
                    <div className="flex gap-md items-center">
                        <span style={{ color: 'var(--color-error)' }}>✕</span>
                        <p className="text-secondary">Does not authorize or suggest actions</p>
                    </div>
                </div>
                <p className="text-sm text-muted">
                    Aura exists to limit processing, not to resolve it.
                </p>
            </div>
        ),
    },
    {
        id: 4,
        title: 'Important Disclaimers',
        content: (
            <div className="flex flex-col gap-lg">
                <div className="card" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                    <h4 style={{ color: 'var(--color-error)', marginBottom: 'var(--space-md)' }}>
                        Not a Medical Device
                    </h4>
                    <p className="text-sm text-secondary">
                        Aura is a software utility. It is not FDA-approved, not a medical device,
                        and does not provide healthcare services.
                    </p>
                </div>

                <div className="card" style={{ background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                    <h4 style={{ color: 'var(--color-warning)', marginBottom: 'var(--space-md)' }}>
                        Not a Crisis Service
                    </h4>
                    <p className="text-sm text-secondary">
                        If you are in crisis or experiencing thoughts of self-harm, please contact
                        emergency services or a crisis hotline immediately.
                    </p>
                </div>

                <div className="card" style={{ background: 'var(--color-bg-tertiary)' }}>
                    <h4 style={{ marginBottom: 'var(--space-md)' }}>
                        Does Not Replace Human Judgment
                    </h4>
                    <p className="text-sm text-secondary">
                        This system does not replace professional mental health support,
                        medical advice, or human connection.
                    </p>
                </div>
            </div>
        ),
    },
    {
        id: 5,
        title: 'Consent & Agreement',
        content: (
            <div className="flex flex-col gap-lg">
                <p>
                    By continuing, you acknowledge that you have read and understand
                    the following:
                </p>
                <ul style={{
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-md)',
                    paddingLeft: 0
                }}>
                    <li className="flex gap-sm items-start">
                        <span className="text-accent">•</span>
                        <span className="text-secondary text-sm">
                            Aura is a metacognitive tool, not a medical device or therapy
                        </span>
                    </li>
                    <li className="flex gap-sm items-start">
                        <span className="text-accent">•</span>
                        <span className="text-secondary text-sm">
                            It does not provide reassurance, advice, or diagnosis
                        </span>
                    </li>
                    <li className="flex gap-sm items-start">
                        <span className="text-accent">•</span>
                        <span className="text-secondary text-sm">
                            It is not a crisis service or emergency resource
                        </span>
                    </li>
                    <li className="flex gap-sm items-start">
                        <span className="text-accent">•</span>
                        <span className="text-secondary text-sm">
                            You have a maximum of 40 interactions per day
                        </span>
                    </li>
                    <li className="flex gap-sm items-start">
                        <span className="text-accent">•</span>
                        <span className="text-secondary text-sm">
                            You are responsible for seeking professional help when needed
                        </span>
                    </li>
                </ul>
            </div>
        ),
    },
];

export default function OnboardingPage() {
    const router = useRouter();
    const { user, refreshUserData } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [hasConsented, setHasConsented] = useState(false);
    const [loading, setLoading] = useState(false);

    const isLastStep = currentStep === steps.length - 1;
    const step = steps[currentStep];

    const handleNext = async () => {
        if (isLastStep) {
            if (!hasConsented) return;

            setLoading(true);
            try {
                if (user) {
                    await updateUserConsent(user.uid);
                    await refreshUserData();
                }
                router.push('/chat');
            } catch (error) {
                console.error('Error saving consent:', error);
            } finally {
                setLoading(false);
            }
        } else {
            setCurrentStep((prev) => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    return (
        <main className="min-h-screen flex flex-col safe-area-top safe-area-bottom">
            <div className="container flex flex-col" style={{ minHeight: '100vh', paddingTop: 'var(--space-2xl)', paddingBottom: 'var(--space-xl)' }}>
                {/* Progress Bar */}
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-xs)',
                    marginBottom: 'var(--space-2xl)'
                }}>
                    {steps.map((_, index) => (
                        <div
                            key={index}
                            style={{
                                flex: 1,
                                height: '4px',
                                borderRadius: 'var(--radius-full)',
                                background: index <= currentStep
                                    ? 'var(--color-accent-primary)'
                                    : 'var(--color-bg-tertiary)',
                                transition: 'background var(--transition-fast)',
                            }}
                        />
                    ))}
                </div>

                {/* Step Content */}
                <div style={{ flex: 1 }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 style={{ marginBottom: 'var(--space-xl)' }}>{step.title}</h2>
                            {step.content}

                            {/* Consent Checkbox (only on last step) */}
                            {isLastStep && (
                                <label className="checkbox-wrapper mt-xl">
                                    <input
                                        type="checkbox"
                                        checked={hasConsented}
                                        onChange={(e) => setHasConsented(e.target.checked)}
                                    />
                                    <span className="checkbox-label">
                                        I understand and accept these terms
                                    </span>
                                </label>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <div className="flex gap-md mt-2xl">
                    {currentStep > 0 && (
                        <Button variant="ghost" onClick={handleBack}>
                            Back
                        </Button>
                    )}
                    <Button
                        fullWidth
                        onClick={handleNext}
                        disabled={isLastStep && !hasConsented}
                        loading={loading}
                    >
                        {isLastStep ? 'Accept & Continue' : 'Continue'}
                    </Button>
                </div>

                {/* Step Indicator */}
                <p className="text-center text-muted text-sm mt-lg">
                    Step {currentStep + 1} of {steps.length}
                </p>
            </div>
        </main>
    );
}
