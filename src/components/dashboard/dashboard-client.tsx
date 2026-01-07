'use client';

import { useState, useEffect, useMemo, Suspense, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { getUsageData, getAggregatedUsage, getLatestReading } from '@/lib/data';
import type { Building, UsageData, ComparisonData } from '@/lib/types';
import UsageChart from './usage-chart';
import ComparisonChart from './comparison-chart';
import StatsCards from './stats-cards';
import WhatIfSimulator from './what-if-simulator';
import RecommendationPanel from './recommendation-panel';
import { Skeleton } from '@/components/ui/skeleton';
import SummaryReportDialog from './summary-report-dialog';
import CsvUploadPanel from './csv-upload-panel';

interface DashboardClientProps {
  buildings: Building[];
  initialUsageData: UsageData[];
  initialComparisonData: ComparisonData[];
  initialBuildingName: string;
}

function DashboardCore({
  buildings,
  initialUsageData,
  initialComparisonData,
  initialBuildingName,
}: DashboardClientProps) {
  const searchParams = useSearchParams();
  const buildingName = searchParams.get('building') ?? initialBuildingName;

  const [usageData, setUsageData] = useState(initialUsageData);
  const [comparisonData, setComparisonData] = useState(initialComparisonData);
  const [currentBuilding, setCurrentBuilding] = useState(initialBuildingName);
  const [isPending, startTransition] = useTransition();

  const refreshData = () => {
    startTransition(() => {
      setUsageData(getUsageData(buildingName));
      setComparisonData(getAggregatedUsage());
      setCurrentBuilding(buildingName);
    });
  };

  useEffect(() => {
    if (buildingName) {
      refreshData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildingName]);

  const latestReading = useMemo(() => getLatestReading(currentBuilding), [currentBuilding, usageData]);

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold tracking-tight">
            {currentBuilding}
          </h1>
          <p className="text-muted-foreground">
            Real-time energy and water consumption analytics.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <SummaryReportDialog buildingName={currentBuilding} />
        </div>
      </div>

      <StatsCards latestReading={latestReading} />
      
      <CsvUploadPanel onUploadSuccess={refreshData} />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <UsageChart data={usageData} />
        </div>
        <div className="lg:col-span-2">
          <WhatIfSimulator latestReading={latestReading} />
        </div>
      </div>
      
      <RecommendationPanel latestReading={latestReading} />

      <ComparisonChart data={comparisonData} />
    </main>
  );
}

export default function DashboardClient(props: DashboardClientProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardCore {...props} />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-8 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
      <Skeleton className="h-48" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Skeleton className="h-96 lg:col-span-3" />
        <Skeleton className="h-96 lg:col-span-2" />
      </div>
      <Skeleton className="h-48" />
      <Skeleton className="h-80" />
    </div>
  );
}
