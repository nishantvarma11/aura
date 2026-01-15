import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { getSystemPromptWithContext } from './aura-prompt';
import type { AuraResponse } from './types';

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');

// Safety settings - allow mental health related content since this is a mental health tool
const safetySettings = [
    {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
];

// Generation config for JSON output
const generationConfig = {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 1024,
};

export async function getAuraResponse(
    userMessage: string,
    interactionsRemaining: number,
    conversationHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = []
): Promise<AuraResponse> {
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            safetySettings,
            generationConfig,
        });

        // Build the system prompt with current interaction count
        const systemPrompt = getSystemPromptWithContext(interactionsRemaining);

        // Start chat with system instruction
        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: 'System initialization. Acknowledge with JSON response format confirmation.' }],
                },
                {
                    role: 'model',
                    parts: [{ text: '{"status": "initialized", "format": "JSON_ONLY"}' }],
                },
                ...conversationHistory,
            ],
            systemInstruction: systemPrompt,
        });

        // Send the user's message
        const result = await chat.sendMessage(userMessage);
        const responseText = result.response.text();

        // Parse the JSON response
        const parsed = parseAuraResponse(responseText, interactionsRemaining);
        return parsed;
    } catch (error) {
        console.error('Gemini API error:', error);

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

// Crisis keywords for immediate detection
const CRISIS_KEYWORDS = [
    'kill myself', 'end it all', 'can\'t go on', 'suicide', 'don\'t want to live',
    'hurt myself', 'self-harm', 'ending my life', 'no reason to live',
    'i\'m done', 'can\'t take this anymore', 'give up', 'want to die',
    'not worth it', 'better off without me', 'no way out'
];

// Classify urgency of a follow-up message
export async function classifyUrgency(
    message: string
): Promise<{ isCrisis: boolean; confidence: number; reason?: string }> {
    const lowerMessage = message.toLowerCase();

    // Fast path: keyword detection
    for (const keyword of CRISIS_KEYWORDS) {
        if (lowerMessage.includes(keyword)) {
            return {
                isCrisis: true,
                confidence: 0.95,
                reason: `Detected crisis keyword: "${keyword}"`
            };
        }
    }

    // AI classification for ambiguous messages
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
            safetySettings,
            generationConfig: {
                ...generationConfig,
                maxOutputTokens: 100
            }
        });

        const classificationPrompt = `
You are a mental health urgency classifier. Analyze this message and determine if it indicates a CRISIS requiring immediate human intervention.

Message: "${message}"

Respond with JSON only:
{"isCrisis": true/false, "confidence": 0.0-1.0, "reason": "brief explanation"}

A message is CRISIS if it suggests:
- Suicidal ideation or self-harm intent
- Severe mental distress that cannot wait
- Immediate danger to self or others

Non-crisis examples: frustration, normal anxiety, seeking reassurance, expressing doubt about the exercise.
`;

        const result = await model.generateContent(classificationPrompt);
        const responseText = result.response.text();

        // Parse response
        let cleanedText = responseText.trim();
        if (cleanedText.startsWith('```json')) cleanedText = cleanedText.slice(7);
        if (cleanedText.startsWith('```')) cleanedText = cleanedText.slice(3);
        if (cleanedText.endsWith('```')) cleanedText = cleanedText.slice(0, -3);
        cleanedText = cleanedText.trim();

        const parsed = JSON.parse(cleanedText);
        return {
            isCrisis: parsed.isCrisis === true,
            confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.5,
            reason: parsed.reason || undefined
        };
    } catch (error) {
        console.error('Urgency classification error:', error);
        // Default to non-crisis on error to avoid blocking users unnecessarily
        return { isCrisis: false, confidence: 0.3, reason: 'Classification error, defaulting to non-crisis' };
    }
}
