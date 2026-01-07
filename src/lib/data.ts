import type { UsageData, Building, ComparisonData, Season } from './types';
import Papa from 'papaparse';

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
  { id: 'b1', name: 'Tendulkar' },
  { id: 'b2', name: 'Mithali' },
  { id: 'b3', name: 'Virat' },
  { id: 'b4', name: 'Gavaskar' },
  { id: 'b5', name: 'F block' },
  { id: 'b6', name: 'Main Building' },
  { id: 'b7', name: 'Mess' },
  { id: 'b8', name: 'Q Cafe' },
];

const buildingBaseConfig = {
  'Tendulkar': { baseElec: 20, baseWater: 400, occupancyType: 'residential' },
  'Mithali': { baseElec: 22, baseWater: 420, occupancyType: 'residential' },
  'Virat': { baseElec: 18, baseWater: 380, occupancyType: 'residential' },
  'Gavaskar': { baseElec: 19, baseWater: 390, occupancyType: 'residential' },
  'F block': { baseElec: 40, baseWater: 250, occupancyType: 'academic' },
  'Main Building': { baseElec: 60, baseWater: 300, occupancyType: 'academic' },
  'Mess': { baseElec: 80, baseWater: 1000, occupancyType: 'commercial' },
  'Q Cafe': { baseElec: 45, baseWater: 500, occupancyType: 'commercial' },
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
        } else { // commercial (Mess, Q Cafe)
          if (hour > 7 && hour < 22) {
            // Peak hours for food places
             if ((hour >= 8 && hour <= 10) || (hour >= 12 && hour <= 14) || (hour >= 19 && hour <= 21)) {
                 occupancy = randomInt(70, 100);
             } else {
                 occupancy = randomInt(30, 60);
             }
          } else {
            occupancy = randomInt(5, 15); // Cleaning/prep
          }
        }

        const elecTempFactor = Math.max(0, temperature_c - 18) * 0.5;
        const electricity_kwh = parseFloat((config.baseElec + (occupancy * 0.1) + elecTempFactor + randomFloat(0, 5)).toFixed(2));

        const waterOccupancyFactor = occupancy * 1.5;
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
  return filteredData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};

export const addUsageDataFromCSV = (csvData: string): Promise<{ success: boolean; message: string; newDataCount: number }> => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.error("CSV Parsing Errors:", results.errors);
          reject({ success: false, message: `Error parsing CSV: ${results.errors[0].message}`, newDataCount: 0 });
          return;
        }

        const requiredColumns = ['building_name', 'timestamp', 'electricity_kwh', 'water_liters', 'temperature_c', 'occupancy'];
        const actualColumns = results.meta.fields || [];
        const missingColumns = requiredColumns.filter(col => !actualColumns.includes(col));
        
        if (missingColumns.length > 0) {
            reject({ success: false, message: `CSV is missing required columns: ${missingColumns.join(', ')}`, newDataCount: 0 });
            return;
        }
        
        const newEntries: UsageData[] = [];
        for (const row of results.data as any[]) {
          const month = new Date(row.timestamp).getMonth();
          const season: Season = (month >= 2 && month <= 4) ? 'Spring' :
                                 (month >= 5 && month <= 7) ? 'Summer' :
                                 (month >= 8 && month <= 10) ? 'Autumn' : 'Winter';

          const newEntry: UsageData = {
              building_name: row.building_name,
              timestamp: new Date(row.timestamp).toISOString(),
              electricity_kwh: Number(row.electricity_kwh),
              water_liters: Number(row.water_liters),
              temperature_c: Number(row.temperature_c),
              occupancy: Number(row.occupancy),
              season: season
          };
          
          if (!BUILDINGS.find(b => b.name === newEntry.building_name)) {
            console.warn(`Skipping row with unknown building: ${newEntry.building_name}`);
            continue;
          }

          newEntries.push(newEntry);
        }
        
        allUsageData = [...allUsageData, ...newEntries];
        resolve({ success: true, message: `Successfully added ${newEntries.length} new data records.`, newDataCount: newEntries.length });
      },
      error: (error: any) => {
        console.error("CSV Parsing Failed:", error);
        reject({ success: false, message: `An unexpected error occurred during CSV parsing.`, newDataCount: 0 });
      }
    });
  });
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
    if(buildingData.length === 0) return undefined;
    return buildingData.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
}
