'use client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Zap, Droplets, Thermometer, Users } from 'lucide-react';
import type { UsageData } from '@/lib/types';

interface StatsCardsProps {
  latestReading: UsageData | undefined;
}

export default function StatsCards({ latestReading }: StatsCardsProps) {
  const stats = [
    {
      title: 'Electricity',
      value: latestReading?.electricity_kwh.toFixed(2) ?? 'N/A',
      unit: 'kWh',
      icon: Zap,
      color: 'text-yellow-500',
    },
    {
      title: 'Water',
      value: latestReading?.water_liters.toFixed(0) ?? 'N/A',
      unit: 'Liters',
      icon: Droplets,
      color: 'text-blue-500',
    },
    {
      title: 'Temperature',
      value: latestReading?.temperature_c.toFixed(1) ?? 'N/A',
      unit: '°C',
      icon: Thermometer,
      color: 'text-red-500',
    },
    {
      title: 'Occupancy',
      value: latestReading?.occupancy ?? 'N/A',
      unit: 'People',
      icon: Users,
      color: 'text-green-500',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-5 w-5 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.unit}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
