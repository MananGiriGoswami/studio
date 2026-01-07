'use client';

import { useState, useTransition, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2 } from 'lucide-react';
import { getEnergySavingTips } from '@/app/actions';
import type { UsageData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface RecommendationPanelProps {
  latestReading: UsageData | undefined;
}

export default function RecommendationPanel({ latestReading }: RecommendationPanelProps) {
  const [tips, setTips] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    // Clear tips when building changes
    setTips([]);
  }, [latestReading]);

  const handleGetTips = () => {
    if (!latestReading) {
      toast({
        title: "Analysis Error",
        description: "No data available to generate recommendations.",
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
          temperatureC: latestReading.temperature_c,
          occupancy: latestReading.occupancy,
          season: latestReading.season,
        });
        setTips(result.tips);
        toast({
          title: "Analysis Complete",
          description: `Found ${result.tips.length} new recommendations for ${latestReading.building_name}.`,
        });
      } catch (error) {
        toast({
          title: "AI Analysis Failed",
          description: "Could not get recommendations. Please try again later.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="font-headline flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-400" />
                AI Recommendation Engine
            </CardTitle>
            <CardDescription>Get actionable insights to reduce consumption.</CardDescription>
        </div>
        <Button onClick={handleGetTips} disabled={isPending || !latestReading}>
            {isPending ? <Loader2 className="animate-spin" /> : 'Analyze Now'}
        </Button>
      </CardHeader>
      <CardContent>
        {tips.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {tips.map((tip, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>Recommendation #{index + 1}</AccordionTrigger>
                <AccordionContent>{tip}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>Click "Analyze Now" to generate personalized energy-saving recommendations for the selected building.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
