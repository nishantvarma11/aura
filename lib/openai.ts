import OpenAI from 'openai';
import { getSystemPromptWithContext } from './aura-prompt';
import type { AuraResponse } from './types';

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY || '',
    dangerouslyAllowBrowser: true, // Required for client-side usage
});

export async function getAuraResponse(
    userMessage: string,
    interactionsRemaining: number,
    conversationHistory: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<AuraResponse> {
    try {
        // Build the system prompt with current interaction count
        const systemPrompt = getSystemPromptWithContext(interactionsRemaining);

        // Build messages array
        const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
            { role: 'system', content: systemPrompt },
            ...conversationHistory.map(msg => ({
                role: msg.role as 'user' | 'assistant',
                content: msg.content
            })),
            { role: 'user', content: userMessage }
        ];

        // Call OpenAI API
        const response = await openai.chat.completions.create({
            model: 'gpt-4o', // Smartest available model
            messages,
            temperature: 0.7,
            max_tokens: 1024,
            response_format: { type: 'json_object' },
        });

        const responseText = response.choices[0]?.message?.content || '';

        // Parse the JSON response
        const parsed = parseAuraResponse(responseText, interactionsRemaining);
        return parsed;
    } catch (error) {
        console.error('OpenAI API error:', error);

        // Return a fallback response on error
        return {
            mode: 'analysis',
            pattern_identified: 'Reality Distortion Loop',
            filter: [
                'System processing encountered interference.',
                'This system evaluates probability structures, not truth.',
            ],
            anchor: 'Maybe this matters. Maybe it doesn\'t. Certainty is unavailable.',
            void: 'Wait.',
            interactions_remaining_today: interactionsRemaining,
            footer: 'Aura is a metacognitive tool for pattern awareness, not a medical device or crisis service.',
        };
    }
}

function parseAuraResponse(responseText: string, interactionsRemaining: number): AuraResponse {
    try {
        // Clean up the response - remove markdown code blocks if present
        let cleanedText = responseText.trim();
        if (cleanedText.startsWith('```json')) {
            cleanedText = cleanedText.slice(7);
        }
        if (cleanedText.startsWith('```')) {
            cleanedText = cleanedText.slice(3);
        }
        if (cleanedText.endsWith('```')) {
            cleanedText = cleanedText.slice(0, -3);
        }
        cleanedText = cleanedText.trim();

        const parsed = JSON.parse(cleanedText);

        // Validate the mode field
        if (!parsed.mode) {
            throw new Error('Missing mode field');
        }

        // Ensure interactions_remaining_today is set correctly for analysis mode
        if (parsed.mode === 'analysis') {
            parsed.interactions_remaining_today = interactionsRemaining;
        }

        // Ensure footer is present
        if (!parsed.footer) {
            parsed.footer = 'Aura is a metacognitive tool for pattern awareness, not a medical device or crisis service.';
        }

        return parsed as AuraResponse;
    } catch (parseError) {
        console.error('Failed to parse Aura response:', parseError);
        console.error('Raw response:', responseText);

        // Return a valid fallback structure
        return {
            mode: 'analysis',
            pattern_identified: 'Reality Distortion Loop',
            filter: [
                'Processing pattern detected but structure unclear.',
                'This system evaluates probability structures, not truth.',
            ],
            anchor: 'Maybe this matters. Maybe it doesn\'t. Certainty is unavailable.',
            void: 'Observe the loop.',
            interactions_remaining_today: interactionsRemaining,
            footer: 'Aura is a metacognitive tool for pattern awareness, not a medical device or crisis service.',
        };
    }
}

// Check if response indicates crisis mode
export function isCrisisResponse(response: AuraResponse): boolean {
    return response.mode === 'crisis';
}

// Check if response indicates logic saturation
export function isLogicSaturationResponse(response: AuraResponse): boolean {
    return response.mode === 'logic_saturation';
}
