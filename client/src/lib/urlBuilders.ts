export interface VehicleInfo {
  year: number;
  make: string;
  model: string;
}

export function buildAutoZoneURL(query: string, vehicle?: VehicleInfo): string {
  const q = vehicle 
    ? encodeURIComponent(`${query} ${vehicle.year} ${vehicle.make} ${vehicle.model}`)
    : encodeURIComponent(query);
  return `https://www.autozone.com/search?q=${q}`;
}

export function buildOReillyURL(query: string, vehicle?: VehicleInfo): string {
  const q = vehicle 
    ? encodeURIComponent(`${query} ${vehicle.year} ${vehicle.make} ${vehicle.model}`)
    : encodeURIComponent(query);
  return `https://www.oreillyauto.com/search?q=${q}`;
}

export function buildWalmartURL(query: string, vehicle?: VehicleInfo): string {
  const q = vehicle 
    ? encodeURIComponent(`${query} ${vehicle.year} ${vehicle.make} ${vehicle.model}`)
    : encodeURIComponent(query);
  return `https://www.walmart.com/search?q=${q}`;
}

export function buildAmazonURL(query: string, vehicle?: VehicleInfo): string {
  const q = vehicle 
    ? encodeURIComponent(`${vehicle.year} ${vehicle.make} ${vehicle.model} ${query}`)
    : encodeURIComponent(query);
  return `https://www.amazon.com/s?k=${q}`;
}

export function buildRockAutoURL(query: string, vehicle?: VehicleInfo): string {
  if (vehicle) {
    const make = encodeURIComponent(vehicle.make.toLowerCase());
    const model = encodeURIComponent(vehicle.model.toLowerCase());
    return `https://www.rockauto.com/en/catalog/${make},${vehicle.year},${model}`;
  }
  return `https://www.rockauto.com/`;
}

export function buildNAPAURL(query: string, vehicle?: VehicleInfo): string {
  const q = vehicle 
    ? encodeURIComponent(`${query} ${vehicle.year} ${vehicle.make} ${vehicle.model}`)
    : encodeURIComponent(query);
  return `https://www.napaonline.com/en/search?q=${q}`;
}

export function buildLKQURL(query: string, vehicle?: VehicleInfo): string {
  const q = encodeURIComponent(query);
  if (vehicle) {
    return `https://www.lkqonline.com/Search?keyword=${q}&make=${encodeURIComponent(vehicle.make)}&model=${encodeURIComponent(vehicle.model)}&year=${vehicle.year}`;
  }
  return `https://www.lkqonline.com/Search?keyword=${q}`;
}

export function getStoreURL(store: string, partName: string, vehicle?: VehicleInfo): string {
  const storeLower = store.toLowerCase().replace(/[']/g, "").replace(/\s+/g, "");
  
  switch (storeLower) {
    case "autozone":
      return buildAutoZoneURL(partName, vehicle);
    case "oreilly":
      return buildOReillyURL(partName, vehicle);
    case "walmart":
      return buildWalmartURL(partName, vehicle);
    case "amazon":
      return buildAmazonURL(partName, vehicle);
    case "rockauto":
      return buildRockAutoURL(partName, vehicle);
    case "napa":
      return buildNAPAURL(partName, vehicle);
    case "lkq":
      return buildLKQURL(partName, vehicle);
    default:
      return buildAmazonURL(partName, vehicle);
  }
}
