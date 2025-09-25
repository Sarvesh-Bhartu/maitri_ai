/**
 * @fileOverview Type definitions for AI flows.
 */

import { z } from 'zod';

// dialog-flow.ts
export const DialogOutputSchema = z.object({
  dialog: z
    .string()
    .describe(
      'A short, friendly prompt to ask the user how they are feeling. Keep it to one sentence.'
    ),
});
export type DialogOutput = z.infer<typeof DialogOutputSchema>;

// emotion-analysis.ts
export const EmotionAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type EmotionAnalysisInput = z.infer<typeof EmotionAnalysisInputSchema>;

export const EmotionAnalysisOutputSchema = z.object({
  emotionalState: z
    .string()
    .describe(
      'A concise description of the detected primary emotion (e.g., "Stressed", "Happy", "Fatigued", "Calm").'
    ),
  emotionalStateReasoning: z
    .string()
    .describe(
      'A brief, one-sentence explanation for why the emotional state was detected, based on facial cues.'
    ),
  isNegative: z
    .boolean()
    .describe(
      'Whether the detected emotional state is considered negative (e.g., stress, sadness, anger, fatigue).'
    ),
});
export type EmotionAnalysisOutput = z.infer<typeof EmotionAnalysisOutputSchema>;

// posture-analysis.ts
export const PostureAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PostureAnalysisInput = z.infer<typeof PostureAnalysisInputSchema>;

export const PostureAnalysisOutputSchema = z.object({
  posture: z
    .string()
    .describe(
      'A concise description of the detected posture (e.g., "Slumped", "Upright and relaxed", "Tense shoulders").'
    ),
  postureReasoning: z
    .string()
    .describe(
      'A brief, one-sentence explanation for why the posture was detected, based on physical cues.'
    ),
  isCriticalPosture: z
    .boolean()
    .describe(
      'Whether the detected posture indicates a critical physical state (e.g., signs of injury, extreme fatigue, or distress).'
    ),
});
export type PostureAnalysisOutput = z.infer<typeof PostureAnalysisOutputSchema>;

// report-flow.ts
export const ReportInputSchema = z.object({
  emotionalState: z.string(),
  emotionalStateReasoning: z.string(),
  posture: z.string(),
  postureReasoning: z.string(),
  isCritical: z.boolean(),
  isNegative: z.boolean(),
  recommendedActions: z.array(z.string()),
});
export type ReportInput = z.infer<typeof ReportInputSchema>;

export const ReportOutputSchema = z.object({
  report: z
    .string()
    .describe(
      'A formal, detailed report in plain text format, suitable for official mission logs. Use sections and clear language.'
    ),
});
export type ReportOutput = z.infer<typeof ReportOutputSchema>;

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
