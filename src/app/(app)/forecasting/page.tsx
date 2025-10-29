'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, TrendingUp } from 'lucide-react';
import { forecastDemand as runForecastDemand, type ForecastDemandOutput } from '@/ai/flows/demand-forecasting';
import { products, sales } from '@/lib/data';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  productName: z.string().min(1, 'Please select a product.'),
  externalTrends: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function DemandForecastingPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<ForecastDemandOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: '',
      externalTrends: '',
    },
  });

  async function onSubmit(data: FormData) {
    setIsLoading(true);
    setResult(null);
    try {
      const selectedProduct = products.find(p => p.name === data.productName);
      if (!selectedProduct) {
        throw new Error('Product not found.');
      }
      
      const historicalSalesData = JSON.stringify(
        sales.filter(s => s.productId === selectedProduct.id)
      );

      const response = await runForecastDemand({
        productName: data.productName,
        historicalSalesData,
        externalTrends: data.externalTrends,
      });

      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to forecast demand. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <TrendingUp className="h-8 w-8 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">Demand Forecasting</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Forecast Demand</CardTitle>
                <CardDescription>
                  Select a product and add optional trends to predict future demand.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <FormField
                  control={form.control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.name}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="externalTrends"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>External Trends (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Upcoming marketing campaign, competitor actions, new market trends."
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide any external factors that might influence demand.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Forecast Demand
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Forecasting Results</CardTitle>
            <CardDescription>The AI-powered demand prediction will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Predicted Demand</h3>
                  <p className="text-2xl font-bold text-primary">{Math.round(result.predictedDemand)} units</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Explanation</h3>
                  <p className="text-sm">{result.explanation}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p>Results will be displayed here once you run a forecast.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
