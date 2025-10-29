'use server';

/**
 * @fileOverview Predicts product demand using historical sales data and external trends.
 *
 * - forecastDemand - Predicts product demand based on historical sales data and external trends.
 * - ForecastDemandInput - The input type for the forecastDemand function.
 * - ForecastDemandOutput - The return type for the forecastDemand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ForecastDemandInputSchema = z.object({
  productName: z.string().describe('The name of the product to forecast demand for.'),
  historicalSalesData: z.string().describe('Historical sales data for the product, in JSON format.'),
  externalTrends: z.string().optional().describe('Optional: External trends that may affect demand, in JSON format.'),
});
export type ForecastDemandInput = z.infer<typeof ForecastDemandInputSchema>;

const ForecastDemandOutputSchema = z.object({
  predictedDemand: z.number().describe('The predicted demand for the product.'),
  explanation: z.string().describe('An explanation of the factors influencing the predicted demand.'),
});
export type ForecastDemandOutput = z.infer<typeof ForecastDemandOutputSchema>;

export async function forecastDemand(input: ForecastDemandInput): Promise<ForecastDemandOutput> {
  return forecastDemandFlow(input);
}

const forecastDemandPrompt = ai.definePrompt({
  name: 'forecastDemandPrompt',
  input: {schema: ForecastDemandInputSchema},
  output: {schema: ForecastDemandOutputSchema},
  prompt: `You are an expert in demand forecasting. Based on the historical sales data and external trends provided, predict the demand for the product.

Product Name: {{{productName}}}

Historical Sales Data: {{{historicalSalesData}}}

External Trends (Optional): {{{externalTrends}}}

Consider seasonality, market trends, and any other relevant factors in your prediction.

Provide a predicted demand and an explanation of the factors influencing the prediction.

Predicted Demand:
Explanation: `,
});

const forecastDemandFlow = ai.defineFlow(
  {
    name: 'forecastDemandFlow',
    inputSchema: ForecastDemandInputSchema,
    outputSchema: ForecastDemandOutputSchema,
  },
  async input => {
    const {output} = await forecastDemandPrompt(input);
    return output!;
  }
);
