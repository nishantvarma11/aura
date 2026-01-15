'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useInteractions } from '@/hooks/useInteractions';
import { getAuraResponse, isCrisisResponse, isLogicSaturationResponse, classifyUrgency } from '@/lib/gemini';
import { parseExerciseType } from '@/lib/types';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { InteractionCounter } from '@/components/InteractionCounter';
import { CrisisModal } from '@/components/CrisisModal';
import { SaturationModal } from '@/components/SaturationModal';
import { InteractiveExercise } from '@/components/InteractiveExercise';
import { Button } from '@/components/ui/Button';
import type { AuraResponse, AuraAnalysisResponse, AuraLogicSaturationResponse, Message, ExerciseType } from '@/lib/types';

export default function ChatPage() {
    const router = useRouter();
    const { user, userData, loading: authLoading, signOut } = useAuth();
    const { interactionsRemaining, maxInteractions, canInteract, recordInteraction, loading: interactionsLoading } = useInteractions();

    const [messages, setMessages] = useState<Message[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showCrisisModal, setShowCrisisModal] = useState(false);
    const [showSaturationModal, setShowSaturationModal] = useState(false);
    const [saturationResponse, setSaturationResponse] = useState<AuraLogicSaturationResponse | null>(null);
    const [showExerciseModal, setShowExerciseModal] = useState(false);
    const [lastSuggestionAt, setLastSuggestionAt] = useState<Date | null>(null);
    const [lastSuggestedAction, setLastSuggestedAction] = useState<string | null>(null);
    const [pendingMessage, setPendingMessage] = useState<string | null>(null);
    const [currentExerciseType, setCurrentExerciseType] = useState<ExerciseType>('breathing');
    const [currentExercisePrompt, setCurrentExercisePrompt] = useState<string | undefined>(undefined);
    const [conversationHistory, setConversationHistory] = useState<{ role: 'user' | 'model'; parts: { text: string }[] }[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Redirect if not authenticated or hasn't consented
    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.replace('/login');
            } else if (!userData?.hasConsented) {
                router.replace('/onboarding');
            }
        }
    }, [user, userData, authLoading, router]);

    const handleSubmit = async (userMessage: string) => {
        if (!canInteract || isProcessing) return;

        // Check for 30s blocking logic if there was a recent suggestion
        if (lastSuggestionAt) {
            const timeSinceSuggestion = Date.now() - lastSuggestionAt.getTime();
            if (timeSinceSuggestion < 30000) {
                // First, check if this is a crisis message
                setIsProcessing(true);
                try {
                    const urgency = await classifyUrgency(userMessage);

                    if (urgency.isCrisis) {
                        // Bypass exercise, show crisis modal
                        setIsProcessing(false);
                        setShowCrisisModal(true);
                        return;
                    }

                    // Not a crisis: parse exercise type from last suggestion
                    if (lastSuggestedAction) {
                        const { type, customPrompt } = parseExerciseType(lastSuggestedAction);
                        setCurrentExerciseType(type);
                        setCurrentExercisePrompt(customPrompt);
                    }

                    setPendingMessage(userMessage);
                    setShowExerciseModal(true);
                    setIsProcessing(false);
                    return;
                } catch (error) {
                    console.error('Urgency classification failed:', error);
                    // On error, default to showing exercise
                    setPendingMessage(userMessage);
                    setShowExerciseModal(true);
                    setIsProcessing(false);
                    return;
                }
            }
        }

        // Add user message to UI
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: userMessage,
            timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMsg]);
        setIsProcessing(true);

        try {
            // Record interaction before making API call
            const newRemaining = await recordInteraction();

            // Get AI response
            const response: AuraResponse = await getAuraResponse(
                userMessage,
                newRemaining,
                conversationHistory
            );

            // Update conversation history for context
            setConversationHistory((prev) => [
                ...prev,
                { role: 'user', parts: [{ text: userMessage }] },
                { role: 'model', parts: [{ text: JSON.stringify(response) }] },
            ]);

            // Handle different response modes
            if (isCrisisResponse(response)) {
                setShowCrisisModal(true);
            } else if (isLogicSaturationResponse(response)) {
                setSaturationResponse(response as AuraLogicSaturationResponse);
                setShowSaturationModal(true);
            } else {
                // Add assistant message to UI
                const assistantMsg: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: '',
                    response: response as AuraAnalysisResponse,
                    timestamp: new Date(),
                };

                // Clear blocking state unless new suggestion makes it relevant again
                setLastSuggestionAt(null);
                setLastSuggestedAction(null);

                const analysisResponse = response as AuraAnalysisResponse;
                if (analysisResponse.suggested_action) {
                    setLastSuggestionAt(new Date());
                    setLastSuggestedAction(analysisResponse.suggested_action);
                }

                setMessages((prev) => [...prev, assistantMsg]);
            }
        } catch (error) {
            console.error('Error getting response:', error);
            // Add error message
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Processing error. System interference detected.',
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCrisisAcknowledge = () => {
        setShowCrisisModal(false);
        // Clear conversation after crisis
        setMessages([]);
        setConversationHistory([]);
    };

    const handleSaturationDismiss = () => {
        setShowSaturationModal(false);
        setSaturationResponse(null);
    };

    const handleSignOut = async () => {
        await signOut();
        router.replace('/login');
    };

    // Show loading state
    if (authLoading || interactionsLoading) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-lg">
                    <h1 className="logo">AURA</h1>
                    <div className="spinner" />
                </div>
            </main>
        );
    }

    const isInputDisabled = isProcessing || !canInteract || showCrisisModal || showSaturationModal;

    return (
        <main className="min-h-screen flex flex-col safe-area-top safe-area-bottom">
            {/* Header */}
            <header
                style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    borderBottom: '1px solid var(--glass-border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--color-bg-secondary)',
                }}
            >
                <h1 className="logo" style={{ fontSize: 'var(--font-size-xl)' }}>AURA</h1>
                <div className="flex items-center gap-md">
                    <InteractionCounter remaining={interactionsRemaining} max={maxInteractions} />
                    <Button variant="ghost" size="sm" onClick={handleSignOut}>
                        Sign Out
                    </Button>
                </div>
            </header>

            {/* Messages Area */}
            <div
                style={{
                    flex: 1,
                    overflow: 'auto',
                    padding: 'var(--space-lg)',
                    position: 'relative',
                    zIndex: 0,
                }}
            >
                <div className="container" style={{ maxWidth: '720px' }}>
                    {messages.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="text-center"
                            style={{ paddingTop: '15vh' }}
                        >
                            <h2 style={{
                                marginBottom: 'var(--space-md)',
                                color: 'var(--color-text-primary)',
                                letterSpacing: '-0.02em'
                            }}>
                                Hello, let's begin
                            </h2>
                            <p className="text-secondary text-base font-light">
                                Share what's on your mind.<br />
                                I'm here to help you find perspective.
                            </p>
                        </motion.div>
                    ) : (
                        <div className="flex flex-col gap-lg">
                            {messages.map((msg) => (
                                <div key={msg.id} className="w-full">
                                    {msg.role === 'user' ? (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20, scale: 0.95 }}
                                            animate={{ opacity: 1, x: 0, scale: 1 }}
                                            style={{
                                                padding: 'var(--space-md) var(--space-xl)',
                                                background: 'linear-gradient(135deg, var(--color-accent-primary), var(--color-accent-secondary))',
                                                borderRadius: '32px 32px 4px 32px',
                                                marginBottom: 'var(--space-md)',
                                                marginLeft: 'auto',
                                                maxWidth: '85%',
                                                boxShadow: 'var(--shadow-md)',
                                                float: 'right',
                                                clear: 'both'
                                            }}
                                        >
                                            <p style={{ color: 'var(--color-text-inverse)' }}>{msg.content}</p>
                                        </motion.div>
                                    ) : msg.response ? (
                                        <div style={{ clear: 'both' }}>
                                            <ChatMessage response={msg.response as AuraAnalysisResponse} />
                                        </div>
                                    ) : (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-muted text-sm mb-lg"
                                            style={{ clear: 'both' }}
                                        >
                                            {msg.content}
                                        </motion.div>
                                    )}
                                </div>
                            ))}

                            {isProcessing && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-center gap-sm text-secondary text-sm mb-lg"
                                    style={{ clear: 'both', paddingLeft: 'var(--space-md)' }}
                                >
                                    <div className="spinner" style={{ width: '12px', height: '12px', borderColor: 'var(--color-text-secondary)' }} />
                                    <span style={{ letterSpacing: '0.05em' }}>ANALYZING PATTERN...</span>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} style={{ clear: 'both' }} />
                        </div>
                    )}
                </div>
            </div>

            {/* Input Area */}
            <div
                style={{
                    padding: 'var(--space-lg)',
                    paddingBottom: 'calc(var(--space-lg) + env(safe-area-inset-bottom))',
                    background: 'transparent', // Transparent to float
                    position: 'relative',
                    zIndex: 10
                }}
            >
                <div className="container" style={{ maxWidth: '720px' }}>
                    {!canInteract ? (
                        <div className="glass-panel rounded-full py-2 px-4 text-center">
                            <p className="text-muted text-xs">
                                Daily interaction limit reached. Resets at midnight.
                            </p>
                        </div>
                    ) : (
                        <ChatInput
                            onSubmit={handleSubmit}
                            disabled={isInputDisabled}
                            placeholder={isProcessing ? 'Processing pattern...' : "Describe what's on your mind..."}
                        />
                    )}

                    {/* Footer */}
                    <p className="text-center text-xs text-muted mt-md opacity-50">
                        Aura is a metacognitive tool for pattern awareness, not a medical device.
                    </p>
                </div>
            </div>

            {/* Modals */}
            <CrisisModal
                isOpen={showCrisisModal}
                onAcknowledge={handleCrisisAcknowledge}
            />
            <SaturationModal
                isOpen={showSaturationModal}
                response={saturationResponse}
                onDismiss={handleSaturationDismiss}
            />
            <InteractiveExercise
                isOpen={showExerciseModal}
                exerciseType={currentExerciseType}
                customPrompt={currentExercisePrompt}
                onComplete={() => {
                    setShowExerciseModal(false);
                    // User can resend manually after the grounding exercise
                }}
            />
        </main>
    );
}
