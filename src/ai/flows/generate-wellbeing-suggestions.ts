// src/ai/flows/generate-wellbeing-suggestions.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized well-being suggestions for astronauts
 * based on their detected emotional and physical state.
 *
 * - generateWellbeingSuggestions - A function that generates well-being suggestions.
 * - WellbeingSuggestionsInput - The input type for the generateWellbeingSuggestions function.
 * - WellbeingSuggestionsOutput - The return type for the generateWellbeingSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WellbeingSuggestionsInputSchema = z.object({
  emotionalState: z
    .string()
    .describe("The astronaut's current emotional state (e.g., stress, anxiety, happiness)."),
  physicalDiscomfort: z
    .string()
    .describe("Description of the astronaut's current physical discomfort (e.g., slouched posture, back pain)."),
});
export type WellbeingSuggestionsInput = z.infer<typeof WellbeingSuggestionsInputSchema>;

const WellbeingSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of personalized suggestions for improving well-being.'),
});
export type WellbeingSuggestionsOutput = z.infer<typeof WellbeingSuggestionsOutputSchema>;

export async function generateWellbeingSuggestions(
  input: WellbeingSuggestionsInput
): Promise<WellbeingSuggestionsOutput> {
  return generateWellbeingSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'wellbeingSuggestionsPrompt',
  input: {
    schema: WellbeingSuggestionsInputSchema,
  },
  output: {
    schema: WellbeingSuggestionsOutputSchema,
  },
  prompt: `You are an AI assistant on a space station helping astronauts maintain their psychological and physical well-being.

  Based on the astronaut's current emotional state and physical discomfort, provide a list of personalized suggestions to improve their well-being.
  These suggestions should be short, actionable, and relevant to the astronaut's situation.

  Emotional State: {{{emotionalState}}}
  Physical Discomfort: {{{physicalDiscomfort}}}

  Suggestions:`,
});

const generateWellbeingSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateWellbeingSuggestionsFlow',
    inputSchema: WellbeingSuggestionsInputSchema,
    outputSchema: WellbeingSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
