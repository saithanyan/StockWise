'use client';

import * as React from 'react';
import { Loader2, BarChart, ThumbsUp, ThumbsDown } from 'lucide-react';
import {
  analyzeProductPerformance as runProductPerformanceAnalysis,
  type ProductPerformanceOutput,
} from '@/ai/flows/product-performance-analysis';
import { sales } from '@/lib/data';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductPerformancePage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<ProductPerformanceOutput | null>(null);
  const { toast } = useToast();

  async function handleAnalysis() {
    setIsLoading(true);
    setResult(null);
    try {
      // Convert sales data to CSV format for the AI
      const salesCsv = [
        'sale_id,product_id,date,quantity,total',
        ...sales.map(s => `${s.id},${s.productId},${s.date},${s.quantity},${s.total}`),
      ].join('\n');

      const response = await runProductPerformanceAnalysis({ salesData: salesCsv });
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to analyze product performance. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <BarChart className="h-8 w-8 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">Product Performance Analysis</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
          <CardDescription>
            Use AI to analyze your sales data and identify best-selling items and slow-moving inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleAnalysis} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Analyze Product Performance
          </Button>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-full" />
            </CardContent>
          </Card>
           <Card>
            <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-full" />
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardHeader><Skeleton className="h-6 w-1/4" /></CardHeader>
            <CardContent><Skeleton className="h-16 w-full" /></CardContent>
          </Card>
        </div>
      ) : result && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <ThumbsUp className="h-6 w-6 text-green-500" />
              <CardTitle>Best-Selling Items</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1">
                {result.bestSellingItems.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <ThumbsDown className="h-6 w-6 text-red-500" />
              <CardTitle>Slow-Moving Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1">
                {result.slowMovingInventory.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>AI Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{result.insights}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
