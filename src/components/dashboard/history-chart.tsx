'use client';

import type { FC } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { WellbeingLog, Scenario } from '@/lib/types';

interface HistoryChartProps {
  data: WellbeingLog[];
}

const chartConfig = {
  value: {
    label: 'Wellbeing Score',
  },
  stress: {
    label: 'Stress',
    color: 'hsl(var(--destructive))',
  },
  fatigue: {
    label: 'Fatigue',
    color: 'hsl(var(--muted-foreground))',
  },
  happy: {
    label: 'Happy',
    color: 'hsl(var(--chart-2))',
  },
  calm: {
    label: 'Calm',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const HistoryChart: FC<HistoryChartProps> = ({ data }) => {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Wellbeing History</CardTitle>
        <CardDescription>Trends of detected emotional states over time.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="time"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent
                  formatter={(value, name, props) => (
                    <div className="flex flex-col">
                      <span className="font-semibold">{chartConfig[props.payload.state as Scenario].label}</span>
                      <span className="text-muted-foreground">{`Time: ${props.payload.time}`}</span>
                    </div>
                  )}
                />}
              />
              <Bar dataKey="value" radius={4}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={chartConfig[entry.state as Scenario].color} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex h-[200px] w-full items-center justify-center">
            <p className="text-muted-foreground">No data yet. Run a simulation to see history.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HistoryChart;
