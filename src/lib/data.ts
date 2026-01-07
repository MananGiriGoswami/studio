import type { UsageData, Building, ComparisonData, Season } from './types';

const SEED = 42;
let seed = SEED;

// Simple pseudo-random number generator
function lcg() {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
}

function randomInt(min: number, max: number) {
  return Math.floor(lcg() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number) {
  return lcg() * (max - min) + min;
}

const BUILDINGS: Building[] = [
  { id: 'b1', name: 'Hostel A' },
  { id: 'b2', name: 'Hostel B' },
  { id: 'b3', name: 'Academic Block' },
  { id: 'b4', name: 'Library' },
  { id: 'b5', name: 'Research Lab' },
  { id: 'b6', name: 'Admin Block' },
];

const buildingBaseConfig = {
  'Hostel A': { baseElec: 15, baseWater: 300, occupancyType: 'residential' },
  'Hostel B': { baseElec: 18, baseWater: 350, occupancyType: 'residential' },
  'Academic Block': { baseElec: 50, baseWater: 200, occupancyType: 'academic' },
  'Library': { baseElec: 30, baseWater: 100, occupancyType: 'academic' },
  'Research Lab': { baseElec: 70, baseWater: 150, occupancyType: 'lab' },
  'Admin Block': { baseElec: 25, baseWater: 80, occupancyType: 'academic' },
};

let allUsageData: UsageData[] = [];

function generateData() {
  if (allUsageData.length > 0) return;

  seed = SEED; // Reset seed
  const data: UsageData[] = [];
  const now = new Date();
  const daysToGenerate = 180;

  for (let d = daysToGenerate; d >= 0; d--) {
    for (let h = 0; h < 24; h++) {
      const timestamp = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d, h);
      const dayOfWeek = timestamp.getDay();
      const month = timestamp.getMonth();
      const hour = timestamp.getHours();

      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      const season: Season = (month >= 2 && month <= 4) ? 'Spring' :
                             (month >= 5 && month <= 7) ? 'Summer' :
                             (month >= 8 && month <= 10) ? 'Autumn' : 'Winter';

      const dailyTempVariation = Math.sin((hour / 24) * 2 * Math.PI - Math.PI / 2) * 5;
      const baseTemp = season === 'Summer' ? 28 : season === 'Winter' ? 12 : 20;
      const temperature_c = parseFloat((baseTemp + dailyTempVariation + randomFloat(-2, 2)).toFixed(2));

      BUILDINGS.forEach(building => {
        const config = buildingBaseConfig[building.name as keyof typeof buildingBaseConfig];
        let occupancy = 0;

        if (config.occupancyType === 'residential') {
          occupancy = (hour < 7 || hour > 20) ? randomInt(70, 95) : randomInt(20, 40);
          if (isWeekend) occupancy = randomInt(60, 90);
        } else if (config.occupancyType === 'academic') {
          occupancy = (hour > 8 && hour < 18) ? randomInt(60, 90) : randomInt(5, 20);
          if (isWeekend) occupancy = randomInt(5, 15);
        } else { // lab
          occupancy = randomInt(40, 70); // Labs have more consistent usage
        }

        const elecTempFactor = Math.max(0, temperature_c - 18) * 0.5;
        const electricity_kwh = parseFloat((config.baseElec + (occupancy * 0.1) + elecTempFactor + randomFloat(0, 5)).toFixed(2));

        const waterOccupancyFactor = occupancy * 2;
        let water_liters = parseFloat((config.baseWater + waterOccupancyFactor + randomFloat(0, 50)).toFixed(2));
        if (isWeekend && config.occupancyType === 'residential') {
          water_liters *= 1.2;
        }

        data.push({
          building_name: building.name,
          timestamp: timestamp.toISOString(),
          electricity_kwh: Math.max(5, electricity_kwh),
          water_liters: Math.max(20, water_liters),
          temperature_c,
          occupancy,
          season,
        });
      });
    }
  }
  allUsageData = data;
}

generateData();

export const getBuildings = (): Building[] => {
  return BUILDINGS;
};

export const getUsageData = (buildingName: string, from?: string, to?: string): UsageData[] => {
  let filteredData = allUsageData.filter(d => d.building_name === buildingName);
  if (from) {
    filteredData = filteredData.filter(d => new Date(d.timestamp) >= new Date(from));
  }
  if (to) {
    filteredData = filteredData.filter(d => new Date(d.timestamp) <= new Date(to));
  }
  return filteredData;
};

export const getAggregatedUsage = (): ComparisonData[] => {
    return BUILDINGS.map(building => {
        const buildingData = getUsageData(building.name);
        const totalElectricity = buildingData.reduce((sum, item) => sum + item.electricity_kwh, 0);
        const totalWater = buildingData.reduce((sum, item) => sum + item.water_liters, 0);
        return {
            name: building.name,
            electricity: parseFloat(totalElectricity.toFixed(0)),
            water: parseFloat(totalWater.toFixed(0))
        };
    });
};

export const getLatestReading = (buildingName: string): UsageData | undefined => {
    const buildingData = allUsageData.filter(d => d.building_name === buildingName);
    return buildingData[buildingData.length - 1];
}
