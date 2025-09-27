/**
 * @fileOverview Type definitions for AI flows.
 */

import { z } from 'zod';

// stt-flow.ts
export const STTInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio clip, as a data URI that must include a MIME type (e.g., 'audio/webm' or 'audio/wav') and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type STTInput = z.infer<typeof STTInputSchema>;

export const STTOutputSchema = z.object({
  text: z.string().describe('The transcribed text from the audio.'),
});
export type STTOutput = z.infer<typeof STTOutputSchema>;

// support-dialog-flow.ts
export const SupportDialogInputSchema = z.object({
  userInput: z.string().describe('The latest text input from the user.'),
  history: z
    .string()
    .optional()
    .describe('The history of the conversation so far.'),
});
export type SupportDialogInput = z.infer<typeof SupportDialogInputSchema>;

export const SupportDialogOutputSchema = z.object({
  response: z.string().describe("The AI assistant's response to the user."),
});
export type SupportDialogOutput = z.infer<typeof SupportDialogOutputSchema>;
