'use server';

/**
 * @fileOverview Analyzes posture from a photo.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PostureAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PostureAnalysisInput = z.infer<typeof PostureAnalysisInputSchema>;

const PostureAnalysisOutputSchema = z.object({
  posture: z.string().describe('A concise description of the detected posture (e.g., "Slumped", "Upright and relaxed", "Tense shoulders").'),
  postureReasoning: z.string().describe('A brief, one-sentence explanation for why the posture was detected, based on physical cues.'),
  isCriticalPosture: z.boolean().describe('Whether the detected posture indicates a critical physical state (e.g., signs of injury, extreme fatigue, or distress).'),
});
export type PostureAnalysisOutput = z.infer<typeof PostureAnalysisOutputSchema>;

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
