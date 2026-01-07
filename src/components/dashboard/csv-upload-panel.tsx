'use client';

import { useState, useTransition, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Loader2, FileCheck2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addUsageDataFromCSV } from '@/lib/data';

interface CsvUploadPanelProps {
  onUploadSuccess: () => void;
}

export default function CsvUploadPanel({ onUploadSuccess }: CsvUploadPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'text/csv') {
        setFile(selectedFile);
      } else {
        toast({
          title: 'Invalid File Type',
          description: 'Please select a CSV file.',
          variant: 'destructive',
        });
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const handleUpload = () => {
    if (!file) {
      toast({
        title: 'No File Selected',
        description: 'Please select a CSV file to upload.',
        variant: 'destructive',
      });
      return;
    }

    startTransition(async () => {
      try {
        const fileContent = await file.text();
        const result = await addUsageDataFromCSV(fileContent);
        
        toast({
          title: 'Upload Successful',
          description: result.message,
          action: <div className="p-1"><FileCheck2 className="text-green-500"/></div>
        });
        
        onUploadSuccess(); // Refresh dashboard data

      } catch (error: any) {
        toast({
          title: 'Upload Failed',
          description: error.message || 'An unknown error occurred during upload.',
          variant: 'destructive',
          action: <div className="p-1"><AlertCircle className="text-white"/></div>
        });
      } finally {
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Upload New Meter Data</CardTitle>
        <CardDescription>Upload a CSV file with new consumption readings. The file must have columns: building_name, timestamp, electricity_kwh, water_liters, temperature_c, occupancy.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="grid w-full max-w-sm items-center gap-1.5 flex-1">
            <Label htmlFor="csv-upload">CSV File</Label>
            <Input 
              id="csv-upload" 
              type="file" 
              accept=".csv"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="file:text-primary file:font-semibold"
            />
          </div>
          <Button onClick={handleUpload} disabled={isPending || !file} className="w-full sm:w-auto mt-4 sm:mt-0 self-end">
            {isPending ? <Loader2 className="animate-spin" /> : <Upload />}
            Upload & Process
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
