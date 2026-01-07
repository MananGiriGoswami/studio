export interface UsageData {
  building_name: string;
  timestamp: string;
  electricity_kwh: number;
  water_liters: number;
  temperature_c: number;
  occupancy: number;
  season: 'Winter' | 'Spring' | 'Summer' | 'Autumn';
}

export type Building = {
  id: string;
  name: string;
};

export type ChartDataPoint = {
  time: string;
  electricity: number;
  water: number;
};

export type ComparisonData = {
  name: string;
  electricity: number;
  water: number;
};

export type Season = 'Winter' | 'Spring' | 'Summer' | 'Autumn';
