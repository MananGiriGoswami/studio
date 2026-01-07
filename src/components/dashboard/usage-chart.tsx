'use client';

import { useMemo } from 'react';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { UsageData, ChartDataPoint } from '@/lib/types';
import { format } from 'date-fns';

interface UsageChartProps {
  data: UsageData[];
}

export default function UsageChart({ data }: UsageChartProps) {
  const chartData = useMemo(() => {
    // Show last 24 hours of data
    const last24hData = data.slice(-24);
    return last24hData.map(item => ({
      time: format(new Date(item.timestamp), 'HH:mm'),
      electricity: item.electricity_kwh,
      water: item.water_liters,
    }));
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Hourly Usage (Last 24 Hours)</CardTitle>
        <CardDescription>Electricity (kWh) and Water (Liters)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="time" 
                stroke="hsl(var(--foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="left"
                stroke="hsl(var(--chart-1))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                label={{ value: 'Electricity (kWh)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--chart-1))' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="hsl(var(--chart-2))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                label={{ value: 'Water (Liters)', angle: 90, position: 'insideRight', fill: 'hsl(var(--chart-2))' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  borderColor: 'hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="electricity" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} name="Electricity" />
              <Line yAxisId="right" type="monotone" dataKey="water" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} name="Water"/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
