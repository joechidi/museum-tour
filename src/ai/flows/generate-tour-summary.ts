'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating concise and engaging summaries of tours using AI.
 *
 * - generateTourSummary - A function that takes tour content as input and returns a summarized version.
 * - GenerateTourSummaryInput - The input type for the generateTourSummary function.
 * - GenerateTourSummaryOutput - The return type for the generateTourSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTourSummaryInputSchema = z.object({
  tourContent: z
    .string()
    .describe('The full content of the tour to be summarized.'),
});
export type GenerateTourSummaryInput = z.infer<typeof GenerateTourSummaryInputSchema>;

const GenerateTourSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise and engaging summary of the tour.'),
});
export type GenerateTourSummaryOutput = z.infer<typeof GenerateTourSummaryOutputSchema>;

export async function generateTourSummary(input: GenerateTourSummaryInput): Promise<GenerateTourSummaryOutput> {
  return generateTourSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTourSummaryPrompt',
  input: {schema: GenerateTourSummaryInputSchema},
  output: {schema: GenerateTourSummaryOutputSchema},
  prompt: `You are an expert tour guide, skilled at creating engaging and concise summaries of tours.

  Please provide a summary of the following tour content:

  {{tourContent}}
  `,
});

const generateTourSummaryFlow = ai.defineFlow(
  {
    name: 'generateTourSummaryFlow',
    inputSchema: GenerateTourSummaryInputSchema,
    outputSchema: GenerateTourSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
