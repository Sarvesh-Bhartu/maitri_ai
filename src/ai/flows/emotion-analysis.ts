'use server';

/**
 * @fileOverview Analyzes emotional state from a photo.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EmotionAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EmotionAnalysisInput = z.infer<typeof EmotionAnalysisInputSchema>;

const EmotionAnalysisOutputSchema = z.object({
  emotionalState: z.string().describe('A concise description of the detected primary emotion (e.g., "Stressed", "Happy", "Fatigued", "Calm").'),
  emotionalStateReasoning: z.string().describe('A brief, one-sentence explanation for why the emotional state was detected, based on facial cues.'),
  isNegative: z.boolean().describe('Whether the detected emotional state is considered negative (e.g., stress, sadness, anger, fatigue).'),
});
export type EmotionAnalysisOutput = z.infer<typeof EmotionAnalysisOutputSchema>;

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
