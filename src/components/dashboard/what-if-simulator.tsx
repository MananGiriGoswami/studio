'use client';
import { useState, useEffect, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, IndianRupee, Leaf } from 'lucide-react';
import { getEnergySavingTips } from '@/app/actions';
import type { UsageData } from '@/lib/types';
import type { SuggestEnergySavingTipsOutput } from '@/ai/flows/suggest-energy-saving-tips';
import { useToast } from '@/hooks/use-toast';

interface WhatIfSimulatorProps {
  latestReading: UsageData | undefined;
}

export default function WhatIfSimulator({ latestReading }: WhatIfSimulatorProps) {
  const [temperature, setTemperature] = useState(latestReading?.temperature_c ?? 22);
  const [occupancy, setOccupancy] = useState(latestReading?.occupancy ?? 50);
  const [isPending, startTransition] = useTransition();
  const [simulationResult, setSimulationResult] = useState<SuggestEnergySavingTipsOutput | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (latestReading) {
      setTemperature(latestReading.temperature_c);
      setOccupancy(latestReading.occupancy);
      setSimulationResult(null);
    }
  }, [latestReading]);
  
  const handleSimulate = () => {
    if (!latestReading) {
      toast({
        title: "Simulation Error",
        description: "No data available to run simulation.",
        variant: "destructive",
      });
      return;
    }
    
    startTransition(async () => {
      try {
        const result = await getEnergySavingTips({
          buildingName: latestReading.building_name,
          electricityKwh: latestReading.electricity_kwh,
          waterLiters: latestReading.water_liters,
          temperatureC: temperature,
          occupancy: occupancy,
          season: latestReading.season,
        });
        setSimulationResult(result);
      } catch (error) {
        toast({
          title: "AI Simulation Failed",
          description: "Could not get simulation results. Please try again later.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Wand2 className="w-5 h-5 text-accent" />
          What-If Simulator
        </CardTitle>
        <CardDescription>Adjust parameters to project impact and get tips.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label htmlFor="temperature">Temperature</Label>
            <span className="font-semibold">{temperature.toFixed(1)}°C</span>
          </div>
          <Slider id="temperature" value={[temperature]} onValueChange={([v]) => setTemperature(v)} max={40} step={0.5} />
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label htmlFor="occupancy">Occupancy</Label>
            <span className="font-semibold">{occupancy} People</span>
          </div>
          <Slider id="occupancy" value={[occupancy]} onValueChange={([v]) => setOccupancy(v)} max={100} step={1} />
        </div>
        <Button onClick={handleSimulate} disabled={isPending} className="w-full" suppressHydrationWarning>
          {isPending ? <Loader2 className="animate-spin" /> : 'Simulate & Get Tips'}
        </Button>
        {simulationResult && (
          <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold">Projected Annual Savings:</h3>
              <div className="grid grid-cols-2 gap-4 text-center">
                  <Card className="bg-secondary">
                      <CardHeader className="p-4">
                          <CardTitle className="text-sm font-medium flex items-center justify-center gap-2">
                            <IndianRupee className="w-4 h-4" /> Cost Savings</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                          <p className="text-xl font-bold">₹{simulationResult.costSavingsEstimate.toLocaleString()}</p>
                      </CardContent>
                  </Card>
                   <Card className="bg-secondary">
                      <CardHeader className="p-4">
                          <CardTitle className="text-sm font-medium flex items-center justify-center gap-2">
                            <Leaf className="w-4 h-4" /> CO₂ Reduction</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0">
                          <p className="text-xl font-bold">{simulationResult.co2ReductionEstimate.toLocaleString()} kg</p>
                      </CardContent>
                  </Card>
              </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
