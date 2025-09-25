'use server';
/**
 * @fileOverview Generates a short dialog prompt for the AI assistant.
 */

import { ai } from '@/ai/genkit';
import { DialogOutput, DialogOutputSchema } from './types';

export async function generateDialog(): Promise<DialogOutput> {
  return dialogFlow();
}

const prompt = ai.definePrompt({
  name: 'dialogPrompt',
  output: { schema: DialogOutputSchema },
  prompt: `You are a friendly AI assistant in a spacesuit. Generate a single, short, friendly sentence to ask the astronaut how they are currently feeling.
  
  Vary your prompts to sound natural and not repetitive.
  
  Example prompts:
  - "How are you feeling right now?"
  - "Can you tell me a little about your current state?"
  - "I'm here to listen, how are things going?"
  - "Checking in on you. How's everything?"
  - "Just wanted to see how you're doing."
  - "Let's do a quick check-in. How are you?"
  `,
});

const dialogFlow = ai.defineFlow(
  {
    name: 'dialogFlow',
    outputSchema: DialogOutputSchema,
  },
  async () => {
    const { output } = await prompt();
    return output!;
  }
);
