'use server';

/**
 * @fileOverview Analyzes product performance to identify best-selling and slow-moving items.
 *
 * - analyzeProductPerformance - Analyzes product performance data.
 * - ProductPerformanceInput - The input type for analyzeProductPerformance.
 * - ProductPerformanceOutput - The return type for analyzeProductPerformance.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductPerformanceInputSchema = z.object({
  salesData: z.string().describe('Historical sales data, preferably in CSV format.'),
});

export type ProductPerformanceInput = z.infer<typeof ProductPerformanceInputSchema>;

const ProductPerformanceOutputSchema = z.object({
  bestSellingItems: z.array(z.string()).describe('List of best-selling product names.'),
  slowMovingInventory: z.array(z.string()).describe('List of slow-moving product names.'),
  insights: z.string().describe('Summary of key insights from the product performance analysis.'),
});

export type ProductPerformanceOutput = z.infer<typeof ProductPerformanceOutputSchema>;

export async function analyzeProductPerformance(
  input: ProductPerformanceInput
): Promise<ProductPerformanceOutput> {
  return analyzeProductPerformanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'productPerformanceAnalysisPrompt',
  input: {schema: ProductPerformanceInputSchema},
  output: {schema: ProductPerformanceOutputSchema},
  prompt: `You are an expert e-commerce analyst.

  Analyze the provided sales data to identify best-selling items and slow-moving inventory.

  Sales Data: {{{salesData}}}

  Output the best selling items, slow moving inventory, and key insights from the analysis.

  Best Selling Items: List of product names that are top performers.
  Slow Moving Inventory: List of product names that have low sales volume.
  Insights: A concise summary of findings and recommendations based on the data.
  `,
});

const analyzeProductPerformanceFlow = ai.defineFlow(
  {
    name: 'analyzeProductPerformanceFlow',
    inputSchema: ProductPerformanceInputSchema,
    outputSchema: ProductPerformanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
