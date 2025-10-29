'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, SlidersHorizontal } from 'lucide-react';
import { inventoryOptimization as runInventoryOptimization, type InventoryOptimizationOutput } from '@/ai/flows/inventory-optimization';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const formSchema = z.object({
  productId: z.string().min(1, 'Please select a product.'),
  leadTime: z.coerce.number().min(1, 'Lead time must be at least 1 day.'),
  holdingCost: z.coerce.number().min(0.01, 'Holding cost must be positive.'),
  stockoutCost: z.coerce.number().min(0.01, 'Stockout cost must be positive.'),
});

type FormData = z.infer<typeof formSchema>;

export default function InventoryOptimizationPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<InventoryOptimizationOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productId: '',
      leadTime: 14,
      holdingCost: 2.50,
      stockoutCost: 50,
    },
  });

  const selectedProductId = form.watch('productId');

  const { demandForecast, currentStockLevel } = React.useMemo(() => {
    if (!selectedProductId) return { demandForecast: 0, currentStockLevel: 0 };
    const product = products.find(p => p.id === selectedProductId);
    const productSales = sales.filter(s => s.productId === selectedProductId);
    const totalSold = productSales.reduce((acc, s) => acc + s.quantity, 0);
    const uniqueDays = new Set(productSales.map(s => s.date)).size;
    const avgDailyDemand = uniqueDays > 0 ? totalSold / uniqueDays : 0;

    return {
      demandForecast: Math.round(avgDailyDemand * 30), // Monthly forecast
      currentStockLevel: product?.stock ?? 0,
    };
  }, [selectedProductId]);


  async function onSubmit(data: FormData) {
    setIsLoading(true);
    setResult(null);

    try {
      const response = await runInventoryOptimization({
        ...data,
        demandForecast,
        currentStockLevel,
      });
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to run optimization. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <SlidersHorizontal className="h-8 w-8 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">Inventory Optimization</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Get Recommendations</CardTitle>
                <CardDescription>
                  Fill in the details to receive AI-powered inventory recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <FormField
                  control={form.control}
                  name="productId"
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
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 {selectedProductId && (
                   <div className="grid grid-cols-2 gap-4 text-sm">
                      <p>Monthly Demand: <span className="font-semibold">{demandForecast} units</span></p>
                      <p>Current Stock: <span className="font-semibold">{currentStockLevel} units</span></p>
                   </div>
                 )}
                <FormField
                  control={form.control}
                  name="leadTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lead Time (days)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 14" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="holdingCost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Holding Cost (per unit/year)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 2.50" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="stockoutCost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stockout Cost (per unit)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 50.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading || !selectedProductId}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Optimize
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Optimization Results</CardTitle>
            <CardDescription>AI-powered recommendations will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
             {isLoading ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
                <Skeleton className="h-4 w-1/3 mt-6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : result ? (
              <div className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Optimal Stock Level</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xl font-bold">{Math.round(result.optimalStockLevel)} units</p>
                      </CardContent>
                    </Card>
                     <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Reorder Point</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xl font-bold">{Math.round(result.reorderPoint)} units</p>
                      </CardContent>
                    </Card>
                     <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Safety Stock</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xl font-bold">{Math.round(result.safetyStock)} units</p>
                      </CardContent>
                    </Card>
                     <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Order Quantity</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xl font-bold">{Math.round(result.orderQuantity)} units</p>
                      </CardContent>
                    </Card>
                 </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Reasoning</h3>
                  <p className="text-sm">{result.recommendationReasoning}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p>Results will be displayed here once you run an optimization.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
