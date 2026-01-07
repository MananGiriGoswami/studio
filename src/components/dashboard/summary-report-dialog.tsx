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
import { Calendar as CalendarIcon, FileText, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { addDays, format } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { getBuildingSummary } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface SummaryReportDialogProps {
  buildingName: string;
}

export default function SummaryReportDialog({ buildingName }: SummaryReportDialogProps) {
  const [date, setDate] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });
  const [summary, setSummary] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerateSummary = () => {
    if (!date?.from || !date?.to) {
        toast({ title: 'Please select a date range.', variant: 'destructive' });
        return;
    }
    startTransition(async () => {
        try {
            const result = await getBuildingSummary({
                buildingName,
                from: date.from!.toISOString(),
                to: date.to!.toISOString(),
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

  return (
    <Dialog onOpenChange={() => setSummary(null)}>
      <DialogTrigger asChild>
        <Button>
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
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "LLL dd, y")} -{" "}
                        {format(date.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(date.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            <Button onClick={handleGenerateSummary} disabled={isPending} className="col-start-4">
              {isPending ? <Loader2 className="animate-spin" /> : 'Generate'}
            </Button>
          </div>
          {summary && (
            <ScrollArea className="h-72 mt-4 rounded-md border p-4">
              <h3 className="font-semibold mb-2">AI Summary Report</h3>
              <p className="text-sm whitespace-pre-wrap">{summary}</p>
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
