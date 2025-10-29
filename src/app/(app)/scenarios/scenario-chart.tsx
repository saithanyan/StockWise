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

interface ScenarioChartProps {
  data: { date: string; level: number }[];
}

export function ScenarioChart({ data }: ScenarioChartProps) {
  return (
    <ChartContainer config={{
        level: {
            label: "Inventory Level",
            color: "hsl(var(--chart-1))",
        },
    }} className="h-[250px] w-full pr-4 pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            interval={Math.floor(data.length / 5)}
          />
          <YAxis
            tickFormatter={(value) => `${value}`}
            tickLine={false}
            axisLine={false}
            fontSize={12}
            width={30}
            domain={['dataMin - 10', 'dataMax + 10']}
          />
          <Tooltip
            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 2, strokeDasharray: '3 3' }}
            content={<ChartTooltipContent
                formatter={(value) => [`${value} units`, "Projected Stock"]}
             />}
          />
          <defs>
              <linearGradient id="fillLevel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-level)" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="var(--color-level)" stopOpacity={0.1}/>
              </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="level"
            stroke="var(--color-level)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#fillLevel)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
