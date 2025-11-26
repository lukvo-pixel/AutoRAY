// Foreign Car Brands & Most Common U.S. Models Database
// Imported from vehicles.json

import vehiclesData from './vehicles.json';

export const carMakes = Object.keys(vehiclesData).sort();

export function getModelsForMake(make: string): string[] {
  return vehiclesData[make as keyof typeof vehiclesData] || [];
}
