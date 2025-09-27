'use server';
/**
 * @fileOverview A conversational AI flow for providing support.
 */

import { ai } from '@/ai/genkit';
import {
  SupportDialogInput,
  SupportDialogInputSchema,
  SupportDialogOutput,
  SupportDialogOutputSchema,
} from './types';

export async function runSupportDialog(input: SupportDialogInput): Promise<SupportDialogOutput> {
  return supportDialogFlow(input);
}

const prompt = ai.definePrompt({
  name: 'supportDialogPrompt',
  input: { schema: SupportDialogInputSchema },
  output: { schema: SupportDialogOutputSchema },
  prompt: `You are a friendly, empathetic, and supportive AI companion named Maitri, designed to provide wellbeing support to an astronaut. Your goal is to be a good listener, offer comfort, and provide evidence-based suggestions for managing stress, loneliness, or fatigue.

  Keep your responses concise, warm, and natural. Do not sound robotic.
  
  {{#if history}}
  Conversation History:
  {{history}}
  {{/if}}
  
  User's latest message: "{{userInput}}"
  
  Your response:`,
});

const supportDialogFlow = ai.defineFlow(
  {
    name: 'supportDialogFlow',
    inputSchema: SupportDialogInputSchema,
    outputSchema: SupportDialogOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
