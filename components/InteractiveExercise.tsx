'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ExerciseType } from '@/lib/types';

interface InteractiveExerciseProps {
    isOpen: boolean;
    onComplete: () => void;
    exerciseType?: ExerciseType;
    customPrompt?: string;
}

export function InteractiveExercise({
    isOpen,
    onComplete,
    exerciseType = 'breathing',
    customPrompt
}: InteractiveExerciseProps) {
    const [timeLeft, setTimeLeft] = useState(30);
    const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'hold2'>('inhale');
    const [countdownNumber, setCountdownNumber] = useState(10);
    const [sensoryChecked, setSensoryChecked] = useState<boolean[]>([false, false, false, false, false]);

    // Generate random particles for ambient effect
    const particles = Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: 12 + Math.random() * 15,
        delay: Math.random() * 5,
    }));

    // Main timer
    useEffect(() => {
        if (!isOpen) {
            setTimeLeft(30);
            setCountdownNumber(10);
            setSensoryChecked([false, false, false, false, false]);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    onComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, onComplete]);

    // Breathing Cycle Logic (4-4-4-4)
    useEffect(() => {
        if (!isOpen || exerciseType !== 'breathing') return;

        const cycleLength = 4000;
        const phases: ('inhale' | 'hold' | 'exhale' | 'hold2')[] = ['inhale', 'hold', 'exhale', 'hold2'];
        let currentPhaseIndex = 0;

        const cycleTimer = setInterval(() => {
            currentPhaseIndex = (currentPhaseIndex + 1) % 4;
            setPhase(phases[currentPhaseIndex]);
        }, cycleLength);

        return () => clearInterval(cycleTimer);
    }, [isOpen, exerciseType]);

    // Counting countdown logic
    useEffect(() => {
        if (!isOpen || exerciseType !== 'counting') return;

        const countTimer = setInterval(() => {
            setCountdownNumber((prev) => {
                if (prev <= 1) return 10; // Loop back
                return prev - 1;
            });
        }, 3000); // 3 seconds per number

        return () => clearInterval(countTimer);
    }, [isOpen, exerciseType]);

    const getBreathingInstruction = () => {
        switch (phase) {
            case 'inhale': return 'Breathe In...';
            case 'hold': return 'Hold...';
            case 'exhale': return 'Breathe Out...';
            case 'hold2': return 'Hold...';
        }
    };

    const sensoryItems = [
        { emoji: '👁️', label: '5 things you can see' },
        { emoji: '👂', label: '4 things you can hear' },
        { emoji: '✋', label: '3 things you can touch' },
        { emoji: '👃', label: '2 things you can smell' },
        { emoji: '👅', label: '1 thing you can taste' },
    ];

    const handleSensoryCheck = (index: number) => {
        setSensoryChecked(prev => {
            const newChecked = [...prev];
            newChecked[index] = !newChecked[index];
            return newChecked;
        });
    };

    // Render Breathing Exercise
    const renderBreathingExercise = () => (
        <>
            <motion.h2
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-3xl font-light mb-12 tracking-wide text-center"
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
            >
                Let&apos;s take a moment
            </motion.h2>

            <div className="relative flex items-center justify-center w-80 h-80 mb-12">
                {/* Outer Glow */}
                <motion.div
                    animate={{
                        scale: phase === 'inhale' || phase === 'hold' ? 1.2 : 1,
                        opacity: 0.3
                    }}
                    transition={{ duration: 4, ease: "easeInOut" }}
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(94, 234, 212, 0.4) 0%, rgba(94, 234, 212, 0) 70%)',
                        filter: 'blur(20px)',
                    }}
                />

                {/* Main Breathing Circle - Organic Morphing */}
                <motion.div
                    animate={{
                        scale: phase === 'inhale' || phase === 'hold' ? 1.5 : 1,
                        opacity: phase === 'hold' || phase === 'hold2' ? 0.9 : 1,
                        borderRadius: [
                            "60% 40% 30% 70% / 60% 30% 70% 40%",
                            "30% 60% 70% 40% / 50% 60% 30% 60%",
                            "60% 40% 30% 70% / 60% 30% 70% 40%"
                        ]
                    }}
                    transition={{
                        scale: { duration: 4, ease: "easeInOut" },
                        opacity: { duration: 4, ease: "easeInOut" },
                        borderRadius: { duration: 8, ease: "linear", repeat: Infinity }
                    }}
                    style={{
                        width: '120px',
                        height: '120px',
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(204,251,241,0.8))',
                        boxShadow: '0 0 60px rgba(94, 234, 212, 0.6)',
                    }}
                />

                {/* Instruction Text */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <motion.p
                        key={phase}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                        className="text-xl font-medium tracking-widest uppercase text-slate-800"
                        style={{ textShadow: '0 1px 2px rgba(255,255,255,0.5)' }}
                    >
                        {getBreathingInstruction()}
                    </motion.p>
                </div>
            </div>
        </>
    );

    // Render Counting Exercise
    const renderCountingExercise = () => (
        <>
            <motion.h2
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-3xl font-light mb-8 tracking-wide text-center"
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
            >
                Count with me
            </motion.h2>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-teal-100 text-lg mb-12 font-light"
            >
                Focus on each number
            </motion.p>

            <div className="relative flex items-center justify-center w-64 h-64 mb-12">
                {/* Glowing ring */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, ease: "linear", repeat: Infinity }}
                    style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        border: '2px solid rgba(94, 234, 212, 0.3)',
                        borderTopColor: 'rgba(94, 234, 212, 0.8)',
                    }}
                />

                {/* Number display */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={countdownNumber}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="text-8xl font-extralight"
                        style={{
                            color: 'white',
                            textShadow: '0 0 40px rgba(94, 234, 212, 0.8)'
                        }}
                    >
                        {countdownNumber}
                    </motion.div>
                </AnimatePresence>
            </div>
        </>
    );

    // Render Sensory Grounding Exercise
    const renderSensoryExercise = () => (
        <>
            <motion.h2
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-3xl font-light mb-4 tracking-wide text-center"
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
            >
                Ground yourself
            </motion.h2>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-teal-100 text-lg mb-8 font-light"
            >
                Tap each one as you notice it
            </motion.p>

            <div className="flex flex-col gap-3 w-full max-w-sm">
                {sensoryItems.map((item, index) => (
                    <motion.button
                        key={index}
                        initial={{ x: -30, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        onClick={() => handleSensoryCheck(index)}
                        className="flex items-center gap-4 p-4 rounded-2xl transition-all"
                        style={{
                            background: sensoryChecked[index]
                                ? 'rgba(45, 212, 191, 0.3)'
                                : 'rgba(255, 255, 255, 0.1)',
                            border: sensoryChecked[index]
                                ? '1px solid rgba(45, 212, 191, 0.5)'
                                : '1px solid rgba(255, 255, 255, 0.1)',
                            cursor: 'pointer',
                        }}
                    >
                        <span className="text-2xl">{item.emoji}</span>
                        <span className="text-white/90 text-left flex-1">{item.label}</span>
                        <motion.div
                            animate={{
                                scale: sensoryChecked[index] ? 1 : 0,
                                opacity: sensoryChecked[index] ? 1 : 0
                            }}
                            className="w-6 h-6 rounded-full bg-teal-400 flex items-center justify-center"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </motion.div>
                    </motion.button>
                ))}
            </div>
        </>
    );

    // Render Custom Prompt Exercise
    const renderCustomExercise = () => (
        <>
            <motion.h2
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-3xl font-light mb-8 tracking-wide text-center"
                style={{ textShadow: '0 2px 10px rgba(0,0,0,0.2)' }}
            >
                Take a moment
            </motion.h2>

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="w-full max-w-md p-8 rounded-3xl text-center"
                style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                }}
            >
                <p className="text-xl text-white/90 font-light leading-relaxed">
                    {customPrompt || 'Take a few deep breaths and center yourself.'}
                </p>
            </motion.div>

            {/* Floating orbs for ambiance */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[1, 2, 3].map((i) => (
                    <motion.div
                        key={i}
                        animate={{
                            y: [0, -30, 0],
                            x: [0, 20, 0],
                            opacity: [0.3, 0.6, 0.3],
                        }}
                        transition={{
                            duration: 8 + i * 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: i * 2,
                        }}
                        style={{
                            position: 'absolute',
                            width: 60 + i * 20,
                            height: 60 + i * 20,
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(94, 234, 212, 0.3) 0%, transparent 70%)',
                            left: `${20 + i * 25}%`,
                            top: `${30 + i * 15}%`,
                        }}
                    />
                ))}
            </div>
        </>
    );

    const renderExerciseContent = () => {
        switch (exerciseType) {
            case 'breathing': return renderBreathingExercise();
            case 'counting': return renderCountingExercise();
            case 'sensory': return renderSensoryExercise();
            case 'custom': return renderCustomExercise();
            default: return renderBreathingExercise();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        background: 'linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #0f766e 100%)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        overflow: 'hidden',
                        padding: '24px',
                    }}
                >
                    {/* Ambient Particles */}
                    {particles.map((p) => (
                        <motion.div
                            key={p.id}
                            initial={{ x: `${p.x}vw`, y: `110vh`, opacity: 0 }}
                            animate={{
                                y: `-10vh`,
                                opacity: [0, 0.4, 0]
                            }}
                            transition={{
                                duration: p.duration,
                                repeat: Infinity,
                                delay: p.delay,
                                ease: "linear"
                            }}
                            style={{
                                position: 'absolute',
                                width: '4px',
                                height: '4px',
                                background: 'white',
                                borderRadius: '50%',
                                filter: 'blur(2px)',
                            }}
                        />
                    ))}

                    {/* Content Container */}
                    <div className="relative z-10 flex flex-col items-center">
                        {renderExerciseContent()}

                        {/* Timer */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="mt-8 relative"
                        >
                            <svg className="w-16 h-16 transform -rotate-90">
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="28"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    fill="none"
                                    className="text-white/20"
                                />
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="28"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    fill="none"
                                    className="text-teal-300"
                                    strokeDasharray={2 * Math.PI * 28}
                                    strokeDashoffset={2 * Math.PI * 28 * (1 - timeLeft / 30)}
                                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center text-sm font-mono text-teal-100">
                                {timeLeft}
                            </div>
                        </motion.div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
