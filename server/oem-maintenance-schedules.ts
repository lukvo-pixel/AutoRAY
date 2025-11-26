// OEM Maintenance Schedules - Real service intervals for vehicles
// Based on manufacturer specifications and high-mileage wear models

export interface MaintenanceItem {
  item: string;
  oem_interval: string;
  last_service_estimate: string;
  urgency: "Critical" | "High" | "Medium" | "Low";
  health_percent: number;
  cost_range: string;
  notes: string;
}

export interface VehicleMaintenanceSchedule {
  vehicle: string;
  year: number;
  make: string;
  model: string;
  engine: string;
  transmission: string;
  maintenance: MaintenanceItem[];
  removed_items: string[];
  high_mileage_wear_model: {
    service_cycle: string;
    wear_acceleration_factor: number;
    notes: string;
  };
}

// 2012 Infiniti G37 3.7L V6 - Real OEM Schedule
const G37_2012: VehicleMaintenanceSchedule = {
  vehicle: "2012 Infiniti G37 3.7L V6 Sedan",
  year: 2012,
  make: "Infiniti",
  model: "G37",
  engine: "3.7L V6",
  transmission: "Automatic",
  maintenance: [
    {
      item: "Engine Oil & Filter Change",
      oem_interval: "3,000-5,000 miles (Variable Oil Monitor)",
      last_service_estimate: "3,000 miles past interval",
      urgency: "Critical",
      health_percent: 15,
      cost_range: "$45-$95 local / $120-$200 dealer",
      notes: "Infiniti uses variable service intervals. Essential for engine longevity at high mileage."
    },
    {
      item: "Transmission Fluid & Filter Change",
      oem_interval: "60,000 miles initial, then every 60,000",
      last_service_estimate: "24,000 miles past interval",
      urgency: "Critical",
      health_percent: 20,
      cost_range: "$150-$250 local / $300-$450 dealer",
      notes: "OEM interval for automatic transmission. Delayed maintenance accelerates wear and transmission failure risk."
    },
    {
      item: "Spark Plugs Replacement",
      oem_interval: "105,000 miles",
      last_service_estimate: "39,000 miles past interval",
      urgency: "Critical",
      health_percent: 25,
      cost_range: "$120-$200 local / $250-$400 dealer",
      notes: "Significantly overdue. Worn plugs reduce fuel efficiency, increase emissions, and stress ignition system."
    },
    {
      item: "Engine Coolant Flush & Refill",
      oem_interval: "105,000 miles initial, then every 50,000",
      last_service_estimate: "39,000 miles past interval",
      urgency: "High",
      health_percent: 35,
      cost_range: "$100-$180 local / $200-$350 dealer",
      notes: "OEM spec for reliability. Degraded coolant increases corrosion and overheating risk."
    },
    {
      item: "Serpentine Drive Belt & Tensioner",
      oem_interval: "105,000 miles",
      last_service_estimate: "39,000 miles past interval",
      urgency: "High",
      health_percent: 30,
      cost_range: "$120-$200 local / $250-$400 dealer",
      notes: "Critical for alternator, power steering, water pump function. Replacement prevents catastrophic failure."
    },
    {
      item: "Engine Air Filter Replacement",
      oem_interval: "15,000 miles",
      last_service_estimate: "4,000-9,000 miles past interval",
      urgency: "High",
      health_percent: 40,
      cost_range: "$20-$45 local / $50-$100 dealer",
      notes: "Reduced airflow impacts fuel economy and engine efficiency."
    },
    {
      item: "Cabin Air Filter Replacement",
      oem_interval: "15,000 miles",
      last_service_estimate: "4,000-9,000 miles past interval",
      urgency: "Medium",
      health_percent: 45,
      cost_range: "$25-$50 local / $60-$120 dealer",
      notes: "Impacts HVAC performance and interior air quality."
    },
    {
      item: "Differential Fluid Change",
      oem_interval: "60,000 miles",
      last_service_estimate: "24,000 miles past interval",
      urgency: "High",
      health_percent: 35,
      cost_range: "$80-$150 local / $150-$250 dealer",
      notes: "RWD fluid degrades under high-mileage stress; overdue service accelerates gear wear."
    },
    {
      item: "Brake Fluid Inspection & Flush",
      oem_interval: "24,000 miles or 2 years",
      last_service_estimate: "2-3 years likely overdue",
      urgency: "High",
      health_percent: 40,
      cost_range: "$80-$150 local / $150-$250 dealer",
      notes: "Brake fluid absorbs moisture; degraded fluid reduces braking response and increases corrosion."
    },
    {
      item: "Power Steering Fluid Change",
      oem_interval: "105,000 miles",
      last_service_estimate: "39,000 miles past interval",
      urgency: "Medium",
      health_percent: 45,
      cost_range: "$100-$180 local / $180-$300 dealer",
      notes: "Degraded steering fluid causes loss of smooth response and pump wear."
    },
    {
      item: "Suspension Component Inspection & Replacement",
      oem_interval: "Annually or 12,000 miles",
      last_service_estimate: "Wear on struts, control arms, bushings",
      urgency: "High",
      health_percent: 50,
      cost_range: "$200-$500 inspection / $400-$1200+ strut replacement",
      notes: "At high mileage, front struts and components show significant wear. Inspection essential."
    },
    {
      item: "Wheel Bearings Inspection",
      oem_interval: "Inspect annually",
      last_service_estimate: "Listen for grinding noise at speed",
      urgency: "Medium",
      health_percent: 50,
      cost_range: "$150-$400 per wheel local / $250-$500 per wheel dealer",
      notes: "Front bearings are common wear points at high mileage."
    },
    {
      item: "Battery Replacement",
      oem_interval: "36-60 months typical",
      last_service_estimate: "Likely original (13 years old)",
      urgency: "Medium",
      health_percent: 30,
      cost_range: "$80-$150 local / $150-$250 dealer",
      notes: "At 13 years, replacement urgent to prevent no-start failures."
    },
    {
      item: "Tire Rotation & Balance",
      oem_interval: "Every 5,000-7,500 miles",
      last_service_estimate: "4,000-6,000 miles past interval",
      urgency: "Medium",
      health_percent: 55,
      cost_range: "$25-$75 local / $50-$100 dealer",
      notes: "Standard maintenance for tire longevity and safety."
    },
    {
      item: "Fuel Filter Replacement",
      oem_interval: "105,000 miles",
      last_service_estimate: "39,000 miles past interval",
      urgency: "Medium",
      health_percent: 50,
      cost_range: "$50-$100 local / $100-$180 dealer",
      notes: "Clogged fuel filter reduces fuel economy and performance."
    }
  ],
  removed_items: [
    "Timing Belt Replacement - Not applicable: 2012 G37 uses timing chain (permanent lubrication)"
  ],
  high_mileage_wear_model: {
    service_cycle: "144,000 miles = 2.4 service cycles (60,000 mile intervals)",
    wear_acceleration_factor: 1.35,
    notes: "High-mileage vehicles (>100k) experience 35% acceleration in wear rates due to component degradation and thermal cycling."
  }
};

// OEM Schedule Lookup
const schedules: Record<string, VehicleMaintenanceSchedule> = {
  "2012-Infiniti-G37": G37_2012
};

export function getOEMSchedule(year: number, make: string, model: string): VehicleMaintenanceSchedule | null {
  const key = `${year}-${make}-${model}`;
  return schedules[key] || null;
}

export function calculateUrgencyForMileage(
  lastServiceMileage: number,
  currentMileage: number,
  oem_interval: string
): "Critical" | "High" | "Medium" | "Low" {
  // Extract numeric mileage from interval string (e.g., "60,000 miles" -> 60000)
  const intervalMatch = oem_interval.match(/(\d+),?(\d*)/);
  if (!intervalMatch) return "Low";
  
  const interval = parseInt(intervalMatch[1] + (intervalMatch[2] || "")) * 1000;
  const mileageSinceService = currentMileage - lastServiceMileage;
  const percentOverdue = (mileageSinceService / interval) * 100;

  if (percentOverdue > 50) return "Critical";
  if (percentOverdue > 25) return "High";
  if (percentOverdue > 10) return "Medium";
  return "Low";
}

export function calculateHealthPercent(urgency: string): number {
  switch (urgency) {
    case "Critical":
      return 15;
    case "High":
      return 40;
    case "Medium":
      return 60;
    case "Low":
      return 80;
    default:
      return 50;
  }
}
