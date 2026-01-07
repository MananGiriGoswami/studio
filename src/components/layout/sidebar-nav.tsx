'use client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import type { Building } from '@/lib/types';
import { Logo } from '@/components/icons';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface SidebarNavProps {
  buildings: Building[];
  defaultBuilding: string;
}

export default function SidebarNav({ buildings, defaultBuilding }: SidebarNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentBuilding = searchParams.get('building') ?? defaultBuilding;

  const handleBuildingChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('building', value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="w-8 h-8" />
          <h1 className="text-xl font-headline font-semibold">EcoCampus</h1>
        </div>
      </SidebarHeader>
      <SidebarGroup>
        <SidebarGroupContent>
          <p className="text-sm text-muted-foreground mb-2">Select a Building</p>
          <Select onValueChange={handleBuildingChange} value={currentBuilding}>
            <SelectTrigger
              className="w-full"
              aria-label="Select building"
              suppressHydrationWarning
            >
              <SelectValue placeholder="Select a building" />
            </SelectTrigger>
            <SelectContent>
              {buildings.map((building) => (
                <SelectItem key={building.id} value={building.name}>
                  {building.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
}
