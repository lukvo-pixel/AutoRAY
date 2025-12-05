import { db } from "./db";
import { vehicleSpecs } from "@shared/schema";
import { vehicleSpecsSeed } from "@shared/vehicle-specs-seed";

export async function seedVehicleSpecs() {
  try {
    // Check if data already exists
    const existing = await db.select().from(vehicleSpecs).limit(1);
    
    if (existing.length > 0) {
      console.log("Vehicle specs already seeded, skipping...");
      return;
    }
    
    console.log("Seeding vehicle specs database with 50+ vehicle models...");
    
    // Convert 0-60 times from decimal seconds to integer (e.g., 4.7 -> 47)
    const seedData = vehicleSpecsSeed.map(spec => ({
      ...spec,
      zero_to_sixty: Math.round(spec.zero_to_sixty * 10), // Store as 4.7 = 47
    }));
    
    await db.insert(vehicleSpecs).values(seedData);
    console.log(`Successfully seeded ${seedData.length} vehicle specs`);
  } catch (error) {
    console.error("Error seeding vehicle specs:", error);
    throw error;
  }
}
