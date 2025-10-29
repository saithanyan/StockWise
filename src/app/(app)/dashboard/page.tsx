import { products, sales } from '@/lib/data';
import type { Product } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DollarSign, Package, CircleAlert, Trophy, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { SalesChart } from './sales-chart';

function getDashboardData() {
  const totalStockValue = products.reduce((acc, p) => acc + p.stock * p.price, 0);
  const lowStockItems = products.filter(p => p.stock < p.reorderThreshold);
  const outOfStockItemsCount = products.filter(p => p.stock === 0).length;
  
  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);

  const salesByDate = sales.reduce((acc, sale) => {
    const date = sale.date;
    if (!acc[date]) {
      acc[date] = 0;
    }
    acc[date] += sale.total;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(salesByDate)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const salesByProduct = sales.reduce((acc, sale) => {
    if (!acc[sale.productId]) {
      acc[sale.productId] = 0;
    }
    acc[sale.productId] += sale.quantity;
    return acc;
  }, {} as Record<string, number>);
  
  const topSellingProductId = Object.keys(salesByProduct).sort((a, b) => salesByProduct[b] - salesByProduct[a])[0];
  const topSellingProduct = products.find(p => p.id === topSellingProductId);

  return {
    totalStockValue,
    lowStockItems,
    outOfStockItemsCount,
    totalRevenue,
    chartData,
    topSellingProduct
  };
}

export default function DashboardPage() {
  const {
    totalStockValue,
    lowStockItems,
    outOfStockItemsCount,
    totalRevenue,
    chartData,
    topSellingProduct
  } = getDashboardData();

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">From last 90 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalStockValue.toLocaleString('en-US', { maximumFractionDigits: 2 })}</div>
            <p className="text-xs text-muted-foreground">Total value of current stock</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <CircleAlert className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">{outOfStockItemsCount} items are out of stock</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Selling Product</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{topSellingProduct?.name}</div>
            <p className="text-xs text-muted-foreground">By units sold</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>Sales trends over the last 90 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <SalesChart data={chartData} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Low Stock Alerts</CardTitle>
            <CardDescription>
              These items need to be reordered soon.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead className="text-center">Threshold</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockItems.slice(0, 5).map((product: Product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-center">
                       <Badge variant={product.stock === 0 ? "destructive" : "secondary"}>{product.stock}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{product.reorderThreshold}</TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link href="/products">View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
             {lowStockItems.length > 5 && (
                <div className="text-center mt-4">
                  <Button asChild variant="secondary">
                     <Link href="/products">View All</Link>
                  </Button>
                </div>
              )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    