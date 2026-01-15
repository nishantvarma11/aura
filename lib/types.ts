// Aura Response Types based on the system prompt schemas

// Schema A - Standard Analysis Response
export interface AuraAnalysisResponse {
  mode: 'analysis';
  pattern_identified: PatternType;
  filter: string[];
  anchor: string;
  void: string;
  suggested_action?: string; // Calming/grounding technique
  interactions_remaining_today: number;
  footer: string;
}

// Schema B - Logic Saturation Response
export interface AuraLogicSaturationResponse {
  mode: 'logic_saturation';
  message: string;
  next_steps: string[];
  footer: string;
}

// Schema C - Crisis Response
export interface AuraCrisisResponse {
  mode: 'crisis';
  message: string;
  action: string;
  footer: string;
}

// Onboarding Required Response
export interface AuraOnboardingRequiredResponse {
  mode: 'onboarding_required';
  message: string;
  footer: string;
}

// Union type for all possible Aura responses
export type AuraResponse =
  | AuraAnalysisResponse
  | AuraLogicSaturationResponse
  | AuraCrisisResponse
  | AuraOnboardingRequiredResponse;

// Fixed Pattern Taxonomy
export type PatternType =
  | 'Probability Inflation Loop'
  | 'Catastrophic Bridging'
  | 'Sensory Over-Render'
  | 'Contamination Overgeneralization'
  | 'Memory Distrust Loop'
  | 'Hypervigilant Threat Scan'
  | 'Reality Distortion Loop'
  | 'Reassurance Seeking Cycle'
  | 'Control Illusion Pattern';

// User data stored in Firestore
export interface UserData {
  uid: string;
  email: string;
  createdAt: Date;
  hasConsented: boolean;
  consentedAt?: Date;
  onboardingCompleted: boolean;
}

// Interaction tracking
export interface InteractionData {
  date: string; // YYYY-MM-DD format
  count: number;
  lastInteractionAt: Date;
}

// Chat message types
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  response?: AuraResponse;
  timestamp: Date;
}

// Session state
export interface SessionState {
  isAuthenticated: boolean;
  hasConsented: boolean;
  interactionsRemainingToday: number;
  isLogicSaturated: boolean;
  isCrisisMode: boolean;
}

// Onboarding step data
export interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  content: string[];
}

// Exercise Types for Dynamic Grounding
export type ExerciseType = 'breathing' | 'counting' | 'sensory' | 'custom';

// Parse exercise type from suggested action text
export function parseExerciseType(suggestedAction: string): { type: ExerciseType; customPrompt?: string } {
  const lowerAction = suggestedAction.toLowerCase();

  // Breathing patterns
  if (lowerAction.includes('breath') || lowerAction.includes('inhale') || lowerAction.includes('exhale')) {
    return { type: 'breathing' };
  }

  // Counting patterns
  if (lowerAction.includes('count') || lowerAction.includes('backwards') || lowerAction.includes('number')) {
    return { type: 'counting' };
  }

  // Sensory grounding patterns (5-4-3-2-1 or "name X things")
  if (lowerAction.includes('see') || lowerAction.includes('hear') || lowerAction.includes('feel') ||
    lowerAction.includes('senses') || lowerAction.includes('grounding') || lowerAction.includes('5-4-3-2-1')) {
    return { type: 'sensory' };
  }

  // Default to custom with the full text as prompt
  return { type: 'custom', customPrompt: suggestedAction };
}

// Urgency classification result
export interface UrgencyClassification {
  isCrisis: boolean;
  confidence: number;
  reason?: string;
}
