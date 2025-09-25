'use server';
import { analyzePosture, PostureAnalysisInput } from '@/ai/flows/posture-analysis';
import { analyzeEmotions, EmotionAnalysisInput } from '@/ai/flows/emotion-analysis';

export interface AnalysisInput {
  photoDataUri: string;
  // In a real app, you'd pass audio data URI as well
  // audioDataUri: string;
}

export interface AnalysisResponse {
  emotionalState: string;
  emotionalStateReasoning: string;
  posture: string;
  postureReasoning: string;
  isNegative: boolean;
  isCritical: boolean;
  actions: string[];
}

// This function simulates the "Fusion Layer" and decision logic from the flowchart.
export async function analyzeWellbeing(input: AnalysisInput): Promise<AnalysisResponse> {
  // 1. Parallel Analysis
  const [emotionResult, postureResult] = await Promise.all([
    analyzeEmotions(input as EmotionAnalysisInput),
    analyzePosture(input as PostureAnalysisInput),
  ]);

  const { emotionalState, isNegative, emotionalStateReasoning } = emotionResult;
  const { posture, isCriticalPosture, postureReasoning } = postureResult;

  // 2. Decision Logic
  let isCritical = false;
  let actions: string[] = [];

  if (isNegative) {
    // Determine if the negative state is critical.
    // For this simulation, we'll consider a critical posture as the trigger.
    if (isCriticalPosture) {
      isCritical = true;
      // Critical Event Actions
      actions = [
        'Initiating Support Dialog...',
        'Encrypting report for transmission...',
        'Transmitting report to ground control...',
        'Logging critical event to secure log...',
        'Continuing monitoring.',
      ];
    } else {
      // Non-Critical Actions
      actions = [
        'Initiating Support Dialog...',
        'Logging event for review...',
        'Recommending evidence-based action (e.g., stretching)...',
        'Continuing monitoring.',
      ];
    }
  } else {
    // Not Negative State
    actions = ['Astronaut state appears stable. Continuing monitoring.'];
  }

  return {
    emotionalState,
    emotionalStateReasoning,
    posture,
    postureReasoning,
    isNegative,
    isCritical,
    actions,
  };
}
