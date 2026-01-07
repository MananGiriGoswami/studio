'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { ComparisonData } from '@/lib/types';

interface ComparisonChartProps {
  data: ComparisonData[];
}

export default function ComparisonChart({ data }: ComparisonChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Building Usage Comparison</CardTitle>
        <CardDescription>Total consumption over the last 180 days</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="name"
                stroke="hsl(var(--foreground))"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-2))" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="electricity" fill="hsl(var(--chart-1))" name="Electricity (kWh)" />
              <Bar yAxisId="right" dataKey="water" fill="hsl(var(--chart-2))" name="Water (Liters)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
