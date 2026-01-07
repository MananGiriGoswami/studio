'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a summary of energy and water consumption for a specific building and time period.
 *
 * It includes:
 * - `generateBuildingSummary`: An asynchronous function that takes building name, from date, and to date as input and returns a summary of energy and water consumption with insights and recommendations.
 * - `GenerateBuildingSummaryInput`: The input type for the `generateBuildingSummary` function, specifying the building name and time period.
 * - `GenerateBuildingSummaryOutput`: The output type for the `generateBuildingSummary` function, providing a textual summary of the building's consumption.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBuildingSummaryInputSchema = z.object({
  buildingName: z.string().describe('The name of the building to summarize.'),
  from: z.string().describe('The start date for the summary period (ISO format).'),
  to: z.string().describe('The end date for the summary period (ISO format).'),
});

export type GenerateBuildingSummaryInput = z.infer<typeof GenerateBuildingSummaryInputSchema>;

const GenerateBuildingSummaryOutputSchema = z.object({
  summary: z.string().describe('A detailed summary of the energy and water consumption for the specified building and time period, including insights and recommendations, formatted as a list of bullet points.'),
});

export type GenerateBuildingSummaryOutput = z.infer<typeof GenerateBuildingSummaryOutputSchema>;

export async function generateBuildingSummary(input: GenerateBuildingSummaryInput): Promise<GenerateBuildingSummaryOutput> {
  const result = await generateBuildingSummaryFlow(input);
  // The flow returns the raw output, we need to wrap it in the expected object structure.
  if (result.summary) {
    return result;
  }
  return { summary: '' };
}

const generateBuildingSummaryPrompt = ai.definePrompt({
  name: 'generateBuildingSummaryPrompt',
  input: {schema: GenerateBuildingSummaryInputSchema},
  output: {schema: GenerateBuildingSummaryOutputSchema},
  prompt: `You are an expert in analyzing building energy and water consumption data. You will receive data for a specific building and time period, and your task is to generate a comprehensive summary.

  Building Name: {{{buildingName}}}
  From: {{{from}}}
  To: {{{to}}}

  Analyze the provided data and generate a summary that includes:
  - Total electricity consumption (kWh) and water consumption (liters) during the period.
  - Daily average electricity and water consumption.
  - Peak consumption times and potential causes.
  - Recommendations for reducing energy and water consumption, including cost-saving measures and CO2 reduction strategies.

  Provide the summary in a clear and concise manner, with each key insight and recommendation as a separate bullet point (using •).
  `,
});

const generateBuildingSummaryFlow = ai.defineFlow(
  {
    name: 'generateBuildingSummaryFlow',
    inputSchema: GenerateBuildingSummaryInputSchema,
    outputSchema: GenerateBuildingSummaryOutputSchema,
  },
  async (input) => {
    const {output} = await generateBuildingSummaryPrompt(input);
    return output!;
  }
);
