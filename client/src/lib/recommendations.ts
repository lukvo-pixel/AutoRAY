import type { Vehicle, MaintenanceRecord } from "@shared/schema";

export interface PartRecommendation {
  partName: string;
  reason: string;
  urgency: "low" | "medium" | "high";
  searchQuery: string;
  redirectUrl: string;
}

/**
 * Generates AI-powered part recommendations based on vehicle health data
 * Uses rule-based logic considering mileage, age, and maintenance history
 */
export function generatePartRecommendations(
  vehicle: Vehicle,
  maintenanceRecords: MaintenanceRecord[]
): PartRecommendation[] {
  const recommendations: PartRecommendation[] = [];
  const currentYear = new Date().getFullYear();
  const vehicleAge = currentYear - vehicle.year;
  const currentMileage = vehicle.currentMileage || 0;

  // Helper function to check if a part has been serviced recently
  const hasRecentService = (partName: string, monthsThreshold: number = 12): boolean => {
    const thresholdDate = new Date();
    thresholdDate.setMonth(thresholdDate.getMonth() - monthsThreshold);

    return maintenanceRecords.some(
      (record) =>
        (record.partName?.toLowerCase().includes(partName.toLowerCase()) ||
          record.category?.toLowerCase().includes(partName.toLowerCase())) &&
        new Date(record.date) > thresholdDate
    );
  };

  // Rule 1: High mileage + no air filter record → recommend air filter
  if (currentMileage > 90000 && !hasRecentService("air filter", 12)) {
    recommendations.push({
      partName: "Air Filter",
      reason: "Your vehicle has reached 90,000+ miles. An air filter replacement improves fuel efficiency and engine performance.",
      urgency: "medium",
      searchQuery: "air filter",
      redirectUrl: "/marketplace?search=air%20filter",
    });
  }

  // Rule 2: Engine health low → recommend spark plugs
  if (currentMileage > 80000 && !hasRecentService("spark plugs", 24)) {
    recommendations.push({
      partName: "Spark Plugs",
      reason: "At 80,000+ miles, spark plugs typically need replacement for optimal engine performance and fuel economy.",
      urgency: "medium",
      searchQuery: "spark plugs",
      redirectUrl: "/marketplace?search=spark%20plugs",
    });
  }

  // Rule 3: Oil overdue (based on last service) → recommend synthetic oil
  if (currentMileage > 50000 && !hasRecentService("oil", 6)) {
    recommendations.push({
      partName: "Synthetic Oil",
      reason: "It's been more than 6 months since your last oil change. Fresh synthetic oil extends engine life and improves performance.",
      urgency: "high",
      searchQuery: "synthetic oil",
      redirectUrl: "/marketplace?search=synthetic%20oil",
    });
  }

  // Rule 4: Higher mileage + no brake service record → recommend brake pads
  if (currentMileage > 70000 && !hasRecentService("brake", 24)) {
    recommendations.push({
      partName: "Brake Pads",
      reason: "Brake pads wear down over time. At 70,000+ miles, they should be inspected and likely replaced for your safety.",
      urgency: "high",
      searchQuery: "brake pads",
      redirectUrl: "/marketplace?search=brake%20pads",
    });
  }

  // Rule 5: Coolant flush overdue (age-based: > 5 years) → recommend coolant
  if (vehicleAge > 5 && !hasRecentService("coolant", 36)) {
    recommendations.push({
      partName: "Coolant Flush Kit",
      reason: "Your vehicle is over 5 years old. A coolant flush prevents overheating and corrosion of the cooling system.",
      urgency: "low",
      searchQuery: "coolant",
      redirectUrl: "/marketplace?search=coolant",
    });
  }

  // Rule 6: Tire rotation overdue → recommend tire rotation
  if (currentMileage > 60000 && !hasRecentService("tire", 6)) {
    recommendations.push({
      partName: "Tire Rotation",
      reason: "Regular tire rotation extends tire life and improves vehicle handling. You're due for a rotation.",
      urgency: "medium",
      searchQuery: "tire rotation",
      redirectUrl: "/marketplace?search=tire%20rotation",
    });
  }

  // Rule 7: Battery age > 5 years → recommend battery
  if (vehicleAge > 5 && !hasRecentService("battery", 48)) {
    recommendations.push({
      partName: "Car Battery",
      reason: "Car batteries typically last 3-5 years. At your vehicle's age, a fresh battery ensures reliable starts.",
      urgency: "low",
      searchQuery: "car battery",
      redirectUrl: "/marketplace?search=car%20battery",
    });
  }

  // Sort by urgency (high first) and return top 3
  return recommendations
    .sort((a, b) => {
      const urgencyOrder = { high: 0, medium: 1, low: 2 };
      return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
    })
    .slice(0, 3);
}
