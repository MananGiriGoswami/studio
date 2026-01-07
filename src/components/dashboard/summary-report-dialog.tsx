'use client';

import { useState, useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FileText, Loader2 } from 'lucide-react';
import { getBuildingSummary } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { subDays } from 'date-fns';

interface SummaryReportDialogProps {
  buildingName: string;
}

const dateOptions = [
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
    { label: 'Last 6 Months', value: '180d' },
    { label: 'Last Year', value: '365d' },
];

export default function SummaryReportDialog({ buildingName }: SummaryReportDialogProps) {
  const [period, setPeriod] = useState<string>('30d');
  const [summary, setSummary] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const handleGenerateSummary = () => {
    if (!period) {
        toast({ title: 'Please select a period.', variant: 'destructive' });
        return;
    }
    startTransition(async () => {
        const days = parseInt(period.replace('d', ''));
        const toDate = new Date();
        const fromDate = subDays(toDate, days);

        try {
            const result = await getBuildingSummary({
                buildingName,
                from: fromDate.toISOString(),
                to: toDate.toISOString(),
            });
            setSummary(result.summary);
        } catch (error) {
            toast({
                title: 'Failed to generate summary',
                description: 'The AI service could not be reached. Please try again.',
                variant: 'destructive',
            });
        }
    });
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setSummary(null);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button suppressHydrationWarning>
          <FileText className="mr-2 h-4 w-4" />
          Generate Report
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Generate Consumption Report</DialogTitle>
          <DialogDescription>
            Select a date range to generate an AI-powered summary for {buildingName}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-[200px]" suppressHydrationWarning>
                    <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                    {dateOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Button onClick={handleGenerateSummary} disabled={isPending} className="col-start-4">
              {isPending ? <Loader2 className="animate-spin" /> : 'Generate'}
            </Button>
          </div>
          {summary && (
            <ScrollArea className="h-72 mt-4 rounded-md border p-4">
              <h3 className="font-semibold mb-2">AI Summary Report</h3>
              <div className="text-sm whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: summary.replace(/•/g, '<br/>•') }} />
            </ScrollArea>
          )}
           {!summary && isPending && (
             <div className="h-72 mt-4 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
             </div>
           )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
