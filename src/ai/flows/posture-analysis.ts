'use server';

/**
 * @fileOverview Analyzes posture from a photo.
 */

import { ai } from '@/ai/genkit';
import {
  PostureAnalysisInput,
  PostureAnalysisInputSchema,
  PostureAnalysisOutput,
  PostureAnalysisOutputSchema,
} from './types';

export async function analyzePosture(input: PostureAnalysisInput): Promise<PostureAnalysisOutput> {
  return postureAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'postureAnalysisPrompt',
  input: { schema: PostureAnalysisInputSchema },
  output: { schema: PostureAnalysisOutputSchema },
  prompt: `You are an expert in ergonomic and physical state analysis.
  
  Analyze the provided photo to determine the person's posture. Describe it concisely.
  Provide a one-sentence reasoning for your analysis based on physical cues.
  
  Also, determine if the posture is "critical". A critical posture would suggest severe distress, potential injury, or a state requiring immediate attention (e.g., collapsed, holding head in pain, etc.). A non-critical but poor posture might be "slumped" or "tense", but not immediately alarming.

  Photo: {{media url=photoDataUri}}`,
});

const postureAnalysisFlow = ai.defineFlow(
  {
    name: 'postureAnalysisFlow',
    inputSchema: PostureAnalysisInputSchema,
    outputSchema: PostureAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
