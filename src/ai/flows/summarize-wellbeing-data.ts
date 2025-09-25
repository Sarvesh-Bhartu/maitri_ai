'use server';

/**
 * @fileOverview Summarizes astronaut wellbeing data for ground control.
 *
 * - summarizeWellbeingData - A function that summarizes wellbeing data.
 * - SummarizeWellbeingDataInput - The input type for the summarizeWellbeingData function.
 * - SummarizeWellbeingDataOutput - The return type for the summarizeWellbeingData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWellbeingDataInputSchema = z.object({
  audioAnalysis: z.string().describe('Analysis of audio input, including emotional state detected from voice tone and speech patterns.'),
  videoAnalysis: z.string().describe('Analysis of video input, including facial expressions, posture, and gestures.'),
  physicalDiscomfortDetected: z.string().describe('Description of any physical discomfort detected from video analysis.'),
  emotionalStateDetected: z.string().describe('Description of the overall emotional state detected.'),
});
export type SummarizeWellbeingDataInput = z.infer<typeof SummarizeWellbeingDataInputSchema>;

const SummarizeWellbeingDataOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the astronaut wellbeing data, including emotional and physical state.'),
});
export type SummarizeWellbeingDataOutput = z.infer<typeof SummarizeWellbeingDataOutputSchema>;

export async function summarizeWellbeingData(input: SummarizeWellbeingDataInput): Promise<SummarizeWellbeingDataOutput> {
  return summarizeWellbeingDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWellbeingDataPrompt',
  input: {schema: SummarizeWellbeingDataInputSchema},
  output: {schema: SummarizeWellbeingDataOutputSchema},
  prompt: `You are an AI assistant summarizing wellbeing data for ground control.

  Provide a concise summary of the astronaut's wellbeing based on the following data:

  Emotional State Detected: {{{emotionalStateDetected}}}
  Physical Discomfort Detected: {{{physicalDiscomfortDetected}}}
  Audio Analysis: {{{audioAnalysis}}}
  Video Analysis: {{{videoAnalysis}}}

  Summary:`,
});

const summarizeWellbeingDataFlow = ai.defineFlow(
  {
    name: 'summarizeWellbeingDataFlow',
    inputSchema: SummarizeWellbeingDataInputSchema,
    outputSchema: SummarizeWellbeingDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
