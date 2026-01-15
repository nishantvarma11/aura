'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    getInteractionCount,
    incrementInteraction,
    getInteractionsRemaining,
    MAX_DAILY_INTERACTIONS
} from '@/lib/firebase';
import { useAuth } from './useAuth';

export function useInteractions() {
    const { user } = useAuth();
    const [interactionsUsed, setInteractionsUsed] = useState(0);
    const [loading, setLoading] = useState(true);

    const interactionsRemaining = getInteractionsRemaining(interactionsUsed);
    const canInteract = interactionsRemaining > 0;

    // Fetch current interaction count
    useEffect(() => {
        async function fetchCount() {
            if (user) {
                setLoading(true);
                const count = await getInteractionCount(user.uid);
                setInteractionsUsed(count);
                setLoading(false);
            }
        }
        fetchCount();
    }, [user]);

    // Increment interaction count
    const recordInteraction = useCallback(async (): Promise<number> => {
        if (!user) return interactionsRemaining;

        const newCount = await incrementInteraction(user.uid);
        setInteractionsUsed(newCount);
        return getInteractionsRemaining(newCount);
    }, [user, interactionsRemaining]);

    return {
        interactionsUsed,
        interactionsRemaining,
        maxInteractions: MAX_DAILY_INTERACTIONS,
        canInteract,
        loading,
        recordInteraction,
    };
}
