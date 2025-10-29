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
  currentStock: z.number().describe('The current stock level of the product.'),
});
export type ScenarioPlanningInput = z.infer<typeof ScenarioPlanningInputSchema>;

const ScenarioPlanningOutputSchema = z.object({
  projectedInventoryLevels: z
    .array(z.object({
        date: z.string().describe("The date for the projection (e.g., 'YYYY-MM-DD')."),
        level: z.number().describe("The projected inventory level for that date."),
    }))
    .describe('An array of projected inventory levels for the next 30 days.'),
  purchasingRecommendations: z
    .string()
    .describe('Recommendations for adjusting purchasing plans.'),
  insights: z.string().describe('A summary of the key insights from the simulation.')
});
export type ScenarioPlanningOutput = z.infer<typeof ScenarioPlanningOutputSchema>;

export async function scenarioPlanning(input: ScenarioPlanningInput): Promise<ScenarioPlanningOutput> {
  return scenarioPlanningFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scenarioPlanningPrompt',
  input: {schema: ScenarioPlanningInputSchema},
  output: {schema: ScenarioPlanningOutputSchema},
  prompt: `You are an expert supply chain planner. Based on the historical sales data, current stock, and the demand scenario, provide projected inventory levels for the next 30 days and purchasing recommendations for the product.

Product Name: {{{productName}}}
Current Stock: {{{currentStock}}} units
Historical Sales Data: {{{historicalSalesData}}}
Demand Scenario: {{{demandScenario}}}

- projectedInventoryLevels: Provide a day-by-day projection for the next 30 days starting from today.
- purchasingRecommendations: Based on the projection, what purchasing adjustments should be made?
- insights: Summarize the potential impact of the scenario.`,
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
