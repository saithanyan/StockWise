'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';

interface SalesChartProps {
  data: { date: string; total: number }[];
}

export function SalesChart({ data }: SalesChartProps) {
  return (
    <ChartContainer config={{
        total: {
            label: "Sales",
            color: "hsl(var(--chart-1))",
        },
    }} className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            tickLine={false}
            axisLine={false}
            fontSize={12}
          />
          <YAxis
            tickFormatter={(value) => `$${value / 1000}k`}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            width={40}
          />
          <Tooltip
            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2, strokeDasharray: '3 3' }}
            content={<ChartTooltipContent
                formatter={(value, name) => (
                    <div className="flex flex-col">
                        <span className="font-semibold text-foreground">
                            {`$${Number(value).toLocaleString()}`}
                        </span>
                        <span className="text-sm text-muted-foreground">{name}</span>
                    </div>
                )}
             />}
          />
          <defs>
              <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-total)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--color-total)" stopOpacity={0.1}/>
              </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="total"
            stroke="var(--color-total)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#fillTotal)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
