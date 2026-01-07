import { getBuildings, getUsageData, getAggregatedUsage } from '@/lib/data';
import { Sidebar, SidebarInset } from '@/components/ui/sidebar';
import DashboardClient from '@/components/dashboard/dashboard-client';
import SidebarNav from '@/components/layout/sidebar-nav';

export default async function Home() {
  const buildings = getBuildings();
  const defaultBuilding = buildings[0].name;
  const initialUsageData = getUsageData(defaultBuilding);
  const initialComparisonData = getAggregatedUsage();

  return (
    <>
      <Sidebar>
        <SidebarNav buildings={buildings} defaultBuilding={defaultBuilding} />
      </Sidebar>
      <SidebarInset>
        <DashboardClient
          buildings={buildings}
          initialUsageData={initialUsageData}
          initialComparisonData={initialComparisonData}
          initialBuildingName={defaultBuilding}
        />
      </SidebarInset>
    </>
  );
}
