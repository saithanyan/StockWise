'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, BrainCircuit } from 'lucide-react';
import { scenarioPlanning as runScenarioPlanning, type ScenarioPlanningOutput } from '@/ai/flows/scenario-planning';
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
import { ScenarioChart } from './scenario-chart';


const formSchema = z.object({
  productName: z.string().min(1, 'Please select a product.'),
  demandScenario: z.string().min(10, 'Please describe the demand scenario.'),
});

type FormData = z.infer<typeof formSchema>;

const scenarioTemplates = [
    { name: "Promotional Event", description: "A 20% discount promotion for one week starting next month." },
    { name: "Seasonal Demand", description: "Increase in demand by 50% during the upcoming holiday season." },
    { name: "Competitor Stockout", description: "A major competitor is out of stock, potentially leading to a 30% increase in our sales." },
];

export default function ScenarioPlanningPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [result, setResult] = React.useState<ScenarioPlanningOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: '',
      demandScenario: '',
    },
  });

  const selectedProductName = form.watch('productName');
  
  const currentStock = React.useMemo(() => {
    if (!selectedProductName) return 0;
    const product = products.find(p => p.name === selectedProductName);
    return product?.stock ?? 0;
  }, [selectedProductName]);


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

      const response = await runScenarioPlanning({
        productName: data.productName,
        historicalSalesData,
        demandScenario: data.demandScenario,
        currentStock: selectedProduct.stock
      });

      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Failed to run scenario planning. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <BrainCircuit className="h-8 w-8 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">Scenario Planning</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Simulate a Scenario</CardTitle>
                <CardDescription>
                  Choose a product and describe a scenario to see its impact.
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
                 {selectedProductName && (
                  <p className="text-sm">Current Stock: <span className="font-semibold">{currentStock} units</span></p>
                 )}
                <FormField
                  control={form.control}
                  name="demandScenario"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Demand Scenario</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., A week-long 20% discount promotion."
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Describe a potential event or change.
                      </FormDescription>
                       <div className="flex flex-wrap gap-2 pt-2">
                        {scenarioTemplates.map(template => (
                            <Button key={template.name} type="button" variant="outline" size="sm" onClick={() => form.setValue('demandScenario', template.description, { shouldValidate: true })}>
                                {template.name}
                            </Button>
                        ))}
                       </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Run Simulation
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Simulation Results</CardTitle>
            <CardDescription>The AI-powered impact analysis will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-[250px] w-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            ) : result ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Projected Inventory Levels (Next 30 Days)</h3>
                  <ScenarioChart data={result.projectedInventoryLevels} />
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">AI Insights</h3>
                  <p className="text-sm">{result.insights}</p>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Purchasing Recommendations</h3>
                  <p className="text-sm">{result.purchasingRecommendations}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <p>Results will be displayed here once you run a simulation.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
