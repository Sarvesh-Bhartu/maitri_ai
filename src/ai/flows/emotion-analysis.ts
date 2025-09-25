'use server';

/**
 * @fileOverview Analyzes emotional state from a photo.
 */

import { ai } from '@/ai/genkit';
import {
  EmotionAnalysisInput,
  EmotionAnalysisInputSchema,
  EmotionAnalysisOutput,
  EmotionAnalysisOutputSchema,
} from './types';

export async function analyzeEmotions(input: EmotionAnalysisInput): Promise<EmotionAnalysisOutput> {
  return emotionAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'emotionAnalysisPrompt',
  input: { schema: EmotionAnalysisInputSchema },
  output: { schema: EmotionAnalysisOutputSchema },
  prompt: `You are an expert in analyzing human emotions from facial expressions.
  
  Analyze the provided photo to determine the person's primary emotional state.
  The state should be a single, descriptive word like "Stressed", "Happy", "Fatigued", or "Calm".
  Provide a one-sentence reasoning for your analysis based on facial cues.
  
  Also, determine if this state is considered negative. For example, stress, fatigue, sadness, and anger are negative states. Happiness, calmness, and contentment are not.

  Photo: {{media url=photoDataUri}}`,
});

const emotionAnalysisFlow = ai.defineFlow(
  {
    name: 'emotionAnalysisFlow',
    inputSchema: EmotionAnalysisInputSchema,
    outputSchema: EmotionAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
