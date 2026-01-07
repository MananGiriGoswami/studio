// @/app/actions.ts
'use server';

import { 
  suggestEnergySavingTips, 
  SuggestEnergySavingTipsInput, 
  SuggestEnergySavingTipsOutput 
} from '@/ai/flows/suggest-energy-saving-tips';
import { 
  generateBuildingSummary, 
  GenerateBuildingSummaryInput, 
  GenerateBuildingSummaryOutput 
} from '@/ai/flows/generate-building-summary';

export async function getEnergySavingTips(input: SuggestEnergySavingTipsInput): Promise<SuggestEnergySavingTipsOutput> {
  try {
    const result = await suggestEnergySavingTips(input);
    return result;
  } catch (error) {
    console.error("Error in getEnergySavingTips action:", error);
    throw new Error("Failed to get energy saving tips from AI.");
  }
}

export async function getBuildingSummary(input: GenerateBuildingSummaryInput): Promise<GenerateBuildingSummaryOutput> {
  try {
    const result = await generateBuildingSummary(input);
    return result;
  } catch (error) {
    console.error("Error in getBuildingSummary action:", error);
    throw new Error("Failed to get building summary from AI.");
  }
}
