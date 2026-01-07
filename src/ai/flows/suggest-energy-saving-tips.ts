'use server';
/**
 * @fileOverview An AI agent that suggests energy-saving tips based on a building's energy consumption patterns.
 *
 * - suggestEnergySavingTips - A function that suggests energy-saving tips.
 * - SuggestEnergySavingTipsInput - The input type for the suggestEnergySavingTips function.
 * - SuggestEnergySavingTipsOutput - The return type for the suggestEnergySavingTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestEnergySavingTipsInputSchema = z.object({
  buildingName: z.string().describe('The name of the building to analyze.'),
  electricityKwh: z.number().describe('The building \'s current electricity consumption in kWh.'),
  waterLiters: z.number().describe('The building\'s current water consumption in liters.'),
  temperatureC: z.number().describe('The current temperature in Celsius.'),
  occupancy: z.number().describe('The current occupancy of the building.'),
  season: z.string().describe('The current season.'),
});
export type SuggestEnergySavingTipsInput = z.infer<typeof SuggestEnergySavingTipsInputSchema>;

const SuggestEnergySavingTipsOutputSchema = z.object({
  tips: z.array(z.string()).describe('A list of energy-saving tips for the building.'),
  co2ReductionEstimate: z.number().describe('An estimate of the CO2 reduction potential in kg.'),
  costSavingsEstimate: z.number().describe('An estimate of the cost savings potential in Rupees.'),
});
export type SuggestEnergySavingTipsOutput = z.infer<typeof SuggestEnergySavingTipsOutputSchema>;

export async function suggestEnergySavingTips(input: SuggestEnergySavingTipsInput): Promise<SuggestEnergySavingTipsOutput> {
  return suggestEnergySavingTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEnergySavingTipsPrompt',
  input: {schema: SuggestEnergySavingTipsInputSchema},
  output: {schema: SuggestEnergySavingTipsOutputSchema},
  prompt: `You are an expert energy consultant. Based on the building's energy consumption patterns, suggest energy-saving tips, estimate CO2 reduction, and estimate cost savings. Be concise and actionable.

Building Name: {{{buildingName}}}
Electricity Consumption: {{{electricityKwh}}} kWh
Water Consumption: {{{waterLiters}}} liters
Temperature: {{{temperatureC}}} C
Occupancy: {{{occupancy}}}
Season: {{{season}}}

Respond with JSON in the following format:
{
  "tips": ["Tip 1", "Tip 2", ...],
  "co2ReductionEstimate": number,
  "costSavingsEstimate": number
}`,
});

const suggestEnergySavingTipsFlow = ai.defineFlow(
  {
    name: 'suggestEnergySavingTipsFlow',
    inputSchema: SuggestEnergySavingTipsInputSchema,
    outputSchema: SuggestEnergySavingTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
