'use server';
/**
 * @fileOverview A scenario planning AI agent.
 *
 * - scenarioPlanning - A function that handles the scenario planning process.
 * - ScenarioPlanningInput - The input type for the scenarioPlanning function.
 * - ScenarioPlanningOutput - The return type for the scenarioPlanning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScenarioPlanningInputSchema = z.object({
  historicalSalesData: z
    .string()
    .describe('Historical sales data for the product.'),
  demandScenario: z.string().describe('The description of the demand scenario.'),
  productName: z.string().describe('The name of the product.'),
});
export type ScenarioPlanningInput = z.infer<typeof ScenarioPlanningInputSchema>;

const ScenarioPlanningOutputSchema = z.object({
  projectedInventoryLevels: z
    .string()
    .describe('The projected inventory levels based on the demand scenario.'),
  purchasingRecommendations: z
    .string()
    .describe('Recommendations for adjusting purchasing plans.'),
});
export type ScenarioPlanningOutput = z.infer<typeof ScenarioPlanningOutputSchema>;

export async function scenarioPlanning(input: ScenarioPlanningInput): Promise<ScenarioPlanningOutput> {
  return scenarioPlanningFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scenarioPlanningPrompt',
  input: {schema: ScenarioPlanningInputSchema},
  output: {schema: ScenarioPlanningOutputSchema},
  prompt: `You are an expert supply chain planner. Based on the historical sales data and the demand scenario, provide projected inventory levels and purchasing recommendations for the product.

Product Name: {{{productName}}}
Historical Sales Data: {{{historicalSalesData}}}
Demand Scenario: {{{demandScenario}}}

Projected Inventory Levels:
Purchasing Recommendations: `,
});

const scenarioPlanningFlow = ai.defineFlow(
  {
    name: 'scenarioPlanningFlow',
    inputSchema: ScenarioPlanningInputSchema,
    outputSchema: ScenarioPlanningOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
