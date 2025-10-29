// src/ai/flows/inventory-optimization.ts
'use server';
/**
 * @fileOverview A flow to provide recommendations on optimal stock levels for each product.
 *
 * - inventoryOptimization - A function that handles the inventory optimization process.
 * - InventoryOptimizationInput - The input type for the inventoryOptimization function.
 * - InventoryOptimizationOutput - The return type for the inventoryOptimization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InventoryOptimizationInputSchema = z.object({
  productId: z.string().describe('The ID of the product to optimize.'),
  demandForecast: z.number().describe('The forecasted demand for the product.'),
  currentStockLevel: z.number().describe('The current stock level of the product.'),
  leadTime: z.number().describe('The lead time in days to receive a new shipment of the product.'),
  holdingCost: z.number().describe('The cost of holding one unit of the product in inventory for a year.'),
  stockoutCost: z.number().describe('The cost of running out of stock for one unit of the product.'),
});
export type InventoryOptimizationInput = z.infer<typeof InventoryOptimizationInputSchema>;

const InventoryOptimizationOutputSchema = z.object({
  optimalStockLevel: z.number().describe('The recommended optimal stock level for the product.'),
  reorderPoint: z.number().describe('The recommended reorder point for the product.'),
  orderQuantity: z.number().describe('The recommended order quantity for the product.'),
  safetyStock: z.number().describe('The calculated safety stock for the product.'),
  recommendationReasoning: z.string().describe('The AI reasoning behind the stock level recommendation'),
});
export type InventoryOptimizationOutput = z.infer<typeof InventoryOptimizationOutputSchema>;

export async function inventoryOptimization(input: InventoryOptimizationInput): Promise<InventoryOptimizationOutput> {
  return inventoryOptimizationFlow(input);
}

const inventoryOptimizationPrompt = ai.definePrompt({
  name: 'inventoryOptimizationPrompt',
  input: {schema: InventoryOptimizationInputSchema},
  output: {schema: InventoryOptimizationOutputSchema},
  prompt: `You are an expert inventory management consultant. Based on the following information, provide recommendations on optimal stock levels, reorder points, and order quantities for the product.

Product ID: {{{productId}}}
Demand Forecast: {{{demandForecast}}}
Current Stock Level: {{{currentStockLevel}}}
Lead Time (days): {{{leadTime}}}
Holding Cost: {{{holdingCost}}}
Stockout Cost: {{{stockoutCost}}}

Consider the trade-offs between holding costs and stockout costs. Aim to minimize total inventory costs while ensuring high service levels.
Explain the reasoning behind your recommendations.

Format your response as a JSON object with the following keys:
- optimalStockLevel: The recommended optimal stock level for the product.
- reorderPoint: The recommended reorder point for the product.
- orderQuantity: The recommended order quantity for the product.
- safetyStock: The calculated safety stock for the product.
- recommendationReasoning: A brief explanation of the reasoning behind the recommendations.
`,
});

const inventoryOptimizationFlow = ai.defineFlow(
  {
    name: 'inventoryOptimizationFlow',
    inputSchema: InventoryOptimizationInputSchema,
    outputSchema: InventoryOptimizationOutputSchema,
  },
  async input => {
    const {output} = await inventoryOptimizationPrompt(input);
    return output!;
  }
);
