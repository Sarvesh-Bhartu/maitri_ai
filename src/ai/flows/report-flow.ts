'use server';
/**
 * @fileOverview Generates a detailed wellbeing report.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ReportInputSchema = z.object({
  emotionalState: z.string(),
  emotionalStateReasoning: z.string(),
  posture: z.string(),
  postureReasoning: z.string(),
  isCritical: z.boolean(),
  isNegative: z.boolean(),
  recommendedActions: z.array(z.string()),
});
export type ReportInput = z.infer<typeof ReportInputSchema>;

const ReportOutputSchema = z.object({
  report: z.string().describe('A formal, detailed report in plain text format, suitable for official mission logs. Use sections and clear language.'),
});
export type ReportOutput = z.infer<typeof ReportOutputSchema>;

export async function generateReport(input: ReportInput): Promise<ReportOutput> {
  return reportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reportPrompt',
  input: { schema: ReportInputSchema },
  output: { schema: ReportOutputSchema },
  prompt: `You are a mission controller AI responsible for generating formal wellbeing reports for astronauts.
  
  Generate a detailed, structured report based on the following data. The report should be clear, concise, and professional, suitable for review by the mission monitoring department. Use Markdown-style headers for sections.

  ## Wellbeing Analysis Report

  **Date:** ${new Date().toUTCString()}
  **Status:** {{#if isCritical}}CRITICAL{{else}}{{#if isNegative}}NEEDS ATTENTION{{else}}NOMINAL{{/if}}{{/if}}

  ### 1. Emotional State Analysis
  - **Detected Emotion:** {{emotionalState}}
  - **Basis for Analysis:** {{emotionalStateReasoning}}

  ### 2. Posture and Physical Analysis
  - **Detected Posture:** {{posture}}
  - **Basis for Analysis:** {{postureReasoning}}

  ### 3. Overall Assessment
  - This section should contain a one or two sentence summary of the overall situation. Synthesize the findings above.

  ### 4. Recommended Actions
  {{#each recommendedActions}}
  - {{this}}
  {{/each}}
  `,
});


const reportFlow = ai.defineFlow(
  {
    name: 'reportFlow',
    inputSchema: ReportInputSchema,
    outputSchema: ReportOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
