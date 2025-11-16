// Database schema following javascript_log_in_with_replit and javascript_database blueprints
import { sql, relations } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phoneNumber: varchar("phone_number", { length: 20 }),
  birthday: timestamp("birthday"),
  bio: text("bio"),
  preferredLatitude: text("preferred_latitude"),
  preferredLongitude: text("preferred_longitude"),
  preferredLocationName: varchar("preferred_location_name", { length: 200 }),
  preferredZipCode: varchar("preferred_zip_code", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Update profile schema for user-editable fields
export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  phoneNumber: z.string().max(20).optional(),
  birthday: z.string().or(z.date()).optional(),
  bio: z.string().max(500).optional(),
});

export type UpdateProfile = z.infer<typeof updateProfileSchema>;

// Vehicles table
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  make: varchar("make", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  year: integer("year").notNull(),
  vehicleType: varchar("vehicle_type", { length: 20 }).notNull(), // 'gas' or 'electric'
  currentMileage: integer("current_mileage").notNull().default(0),
  vin: varchar("vin", { length: 17 }),
  licensePlate: varchar("license_plate", { length: 20 }),
  color: varchar("color", { length: 50 }),
  nickname: varchar("nickname", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const vehiclesRelations = relations(vehicles, ({ one, many }) => ({
  user: one(users, {
    fields: [vehicles.userId],
    references: [users.id],
  }),
  maintenanceRecords: many(maintenanceRecords),
}));

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  userId: true, // Server will set this from authenticated user
  createdAt: true,
  updatedAt: true,
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

// Maintenance templates table - reusable service templates
export const maintenanceTemplates = pgTable("maintenance_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  partName: varchar("part_name", { length: 200 }),
  serviceType: varchar("service_type", { length: 50 }).notNull(),
  estimatedCost: integer("estimated_cost"), // stored in cents
  notes: text("notes"),
  intervalMileage: integer("interval_mileage"), // miles between services
  intervalMonths: integer("interval_months"), // months between services
  vehicleType: varchar("vehicle_type", { length: 20 }), // 'gas', 'electric', or null for both
  priority: varchar("priority", { length: 20 }).default("medium"), // 'high', 'medium', 'low'
  isSystem: integer("is_system").default(0).notNull(), // 0 = user template, 1 = system default
  applyByMileageAndTime: varchar("apply_by_mileage_and_time", { length: 20 }).default("either"), // 'either', 'both', 'mileage_only', 'time_only'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const maintenanceTemplatesRelations = relations(maintenanceTemplates, ({ one, many }) => ({
  user: one(users, {
    fields: [maintenanceTemplates.userId],
    references: [users.id],
  }),
  maintenanceRecords: many(maintenanceRecords),
}));

export const insertMaintenanceTemplateSchema = createInsertSchema(maintenanceTemplates).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  vehicleType: z.enum(["gas", "electric"]).nullable().optional(),
  priority: z.enum(["high", "medium", "low"]).default("medium"),
  applyByMileageAndTime: z.enum(["either", "both", "mileage_only", "time_only"]).default("either"),
});

export type InsertMaintenanceTemplate = z.infer<typeof insertMaintenanceTemplateSchema>;
export type MaintenanceTemplate = typeof maintenanceTemplates.$inferSelect;

// Maintenance records table
export const maintenanceRecords = pgTable("maintenance_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  templateId: varchar("template_id").references(() => maintenanceTemplates.id, { onDelete: "set null" }),
  date: timestamp("date").notNull(),
  mileage: integer("mileage").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  partName: varchar("part_name", { length: 200 }).notNull(),
  serviceType: varchar("service_type", { length: 50 }).notNull(), // 'Inspection', 'Replacement', 'Repair', 'Cleaning', 'Adjustment'
  cost: integer("cost"), // stored in cents
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const maintenanceRecordsRelations = relations(maintenanceRecords, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [maintenanceRecords.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [maintenanceRecords.userId],
    references: [users.id],
  }),
  template: one(maintenanceTemplates, {
    fields: [maintenanceRecords.templateId],
    references: [maintenanceTemplates.id],
  }),
}));

export const insertMaintenanceRecordSchema = createInsertSchema(maintenanceRecords).omit({
  id: true,
  userId: true, // Server will set this from authenticated user
  createdAt: true,
  updatedAt: true,
}).extend({
  date: z.string().or(z.date()),
});

export type InsertMaintenanceRecord = z.infer<typeof insertMaintenanceRecordSchema>;
export type MaintenanceRecord = typeof maintenanceRecords.$inferSelect;

// Vehicle mileage logs table - tracks mileage history
export const vehicleMileageLogs = pgTable("vehicle_mileage_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mileage: integer("mileage").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const vehicleMileageLogsRelations = relations(vehicleMileageLogs, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [vehicleMileageLogs.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [vehicleMileageLogs.userId],
    references: [users.id],
  }),
}));

export const insertVehicleMileageLogSchema = createInsertSchema(vehicleMileageLogs).omit({
  id: true,
  userId: true,
  recordedAt: true,
});

export type InsertVehicleMileageLog = z.infer<typeof insertVehicleMileageLogSchema>;
export type VehicleMileageLog = typeof vehicleMileageLogs.$inferSelect;

// AI Chat messages table - stores conversation history with the AI assistant
export const aiChatMessages = pgTable("ai_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // Store function calls, tool usage, etc.
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_chat_messages_user_id").on(table.userId),
  index("idx_ai_chat_messages_created_at").on(table.createdAt),
]);

export const aiChatMessagesRelations = relations(aiChatMessages, ({ one }) => ({
  user: one(users, {
    fields: [aiChatMessages.userId],
    references: [users.id],
  }),
}));

export const insertAiChatMessageSchema = createInsertSchema(aiChatMessages).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertAiChatMessage = z.infer<typeof insertAiChatMessageSchema>;
export type AiChatMessage = typeof aiChatMessages.$inferSelect;

// AI Insights table - caches AI-generated predictions and analytics
export const aiInsights = pgTable("ai_insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  insightType: varchar("insight_type", { length: 50 }).notNull(), // 'prediction', 'anomaly', 'cost_forecast', etc.
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "cascade" }),
  data: jsonb("data").notNull(), // Stores the insight payload
  confidence: integer("confidence"), // 0-100 confidence score
  expiresAt: timestamp("expires_at"), // When this insight should be refreshed
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_insights_user_id").on(table.userId),
  index("idx_ai_insights_insight_type").on(table.insightType),
  index("idx_ai_insights_expires_at").on(table.expiresAt),
  index("idx_ai_insights_vehicle_id").on(table.vehicleId),
]);

export const aiInsightsRelations = relations(aiInsights, ({ one }) => ({
  user: one(users, {
    fields: [aiInsights.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [aiInsights.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;
export type AiInsight = typeof aiInsights.$inferSelect;

// International Parts table - stores OEM and manufacturer parts from external databases
export const internationalParts = pgTable("international_parts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partNumber: varchar("part_number", { length: 100 }).notNull(),
  manufacturerPartNumber: varchar("manufacturer_part_number", { length: 100 }),
  
  // Product Information
  name: varchar("name", { length: 300 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  subcategory: varchar("subcategory", { length: 100 }),
  
  // Manufacturer Information
  manufacturer: varchar("manufacturer", { length: 200 }).notNull(),
  manufacturerId: varchar("manufacturer_id", { length: 100 }),
  manufacturerCountry: varchar("manufacturer_country", { length: 100 }),
  
  // Fitment
  compatibleMakes: text("compatible_makes").array(), // Array of compatible vehicle makes
  compatibleModels: text("compatible_models").array(),
  compatibleYearStart: integer("compatible_year_start"),
  compatibleYearEnd: integer("compatible_year_end"),
  
  // Pricing and Availability
  price: integer("price"), // in cents
  currency: varchar("currency", { length: 10 }).default('USD'),
  availabilityStatus: varchar("availability_status", { length: 50 }),
  
  // Supplier Information  
  supplierName: varchar("supplier_name", { length: 200 }),
  supplierCountry: varchar("supplier_country", { length: 100 }),
  supplierUrl: text("supplier_url"),
  
  // Shipping
  shippingAvailable: varchar("shipping_available", { length: 50 }),
  estimatedDeliveryDays: integer("estimated_delivery_days"),
  
  // Technical Details
  specifications: jsonb("specifications"), // Stores technical specs as JSON
  imageUrl: text("image_url"),
  weight: integer("weight"), // in grams
  dimensions: jsonb("dimensions"), // {length, width, height} in mm
  
  // Metadata
  isOEM: integer("is_oem").default(0), // 1 for OEM, 0 for aftermarket
  quality: varchar("quality", { length: 50 }), // 'OEM', 'Premium', 'Standard', 'Economy'
  warranty: varchar("warranty", { length: 200 }),
  
  // Data Source
  dataSource: varchar("data_source", { length: 100 }), // 'API-Car', 'VehicleDatabases', etc.
  externalId: varchar("external_id", { length: 100 }), // ID from external API
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_international_parts_manufacturer").on(table.manufacturer),
  index("idx_international_parts_category").on(table.category),
  index("idx_international_parts_part_number").on(table.partNumber),
  index("idx_international_parts_manufacturer_country").on(table.manufacturerCountry),
]);

export const insertInternationalPartSchema = createInsertSchema(internationalParts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertInternationalPart = z.infer<typeof insertInternationalPartSchema>;
export type InternationalPart = typeof internationalParts.$inferSelect;

// International parts search query schema
export const internationalPartsSearchSchema = z.object({
  partName: z.string().min(1),
  vehicleMake: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehicleYear: z.number().optional(),
  manufacturer: z.string().optional(),
  country: z.string().optional(),
  category: z.string().optional(),
  oemOnly: z.boolean().optional(),
  maxPrice: z.number().optional(), // in cents
});

export type InternationalPartsSearch = z.infer<typeof internationalPartsSearchSchema>;

// Parts catalog - organized by categories from the provided list
export const PART_CATEGORIES = {
  exterior: {
    name: "Exterior",
    subcategories: {
      bodyPanels: {
        name: "Body & Panels",
        parts: ["Hood", "Front bumper", "Rear bumper", "Grille", "Fenders", "Quarter panels", "Roof", "Trunk lid / Tailgate", "Doors", "Side skirts", "Rocker panels"],
      },
      glassMirrors: {
        name: "Glass & Mirrors",
        parts: ["Windshield", "Rear windshield", "Side windows", "Sunroof / Moonroof", "Side mirrors", "Mirror turn signal lenses"],
      },
      lights: {
        name: "Lights",
        parts: ["Headlights", "LED / HID bulbs", "Fog lights", "Daytime running lights (DRLs)", "Turn signals", "Tail lights", "Brake lights", "Third brake light", "Reverse lights", "Marker lights", "License plate lights"],
      },
      wheelsTires: {
        name: "Wheels & Tires",
        parts: ["Tires", "Rims / Wheels", "Wheel caps", "Lug nuts", "Wheel bearings", "Brake calipers (visible through wheels)", "Brake rotors"],
      },
      frontEnd: {
        name: "Front-End / Fascia Components",
        parts: ["Front valance", "Front lip", "Air dam", "Radiator support", "Splash shields", "Mud flaps"],
      },
      rearEnd: {
        name: "Rear-End Components",
        parts: ["Rear valance", "Rear lip / diffuser", "Spoiler / Wing"],
      },
      underbody: {
        name: "Underbody & Protection",
        parts: ["Skid plate", "Underbody shield", "Fuel tank shield"],
      },
      trim: {
        name: "Trim & Molding",
        parts: ["Door handles", "Window trim", "Fender trim", "Body molding", "Bumper trim", "Emblems & badges"],
      },
      other: {
        name: "Other Exterior Parts",
        parts: ["Antenna / Shark fin antenna", "Wipers", "Wiper arms", "Wiper nozzles (washer jets)", "Fuel door", "Tow hook covers", "Side markers"],
      },
    },
  },
  interior: {
    name: "Interior",
    subcategories: {
      dashboard: {
        name: "Dashboard & Controls",
        parts: ["Dashboard", "Instrument cluster / Gauge cluster", "Speedometer", "Tachometer", "Fuel gauge", "Dashboard trim", "Steering wheel", "Steering column", "Gear shifter / Shift knob", "Handbrake / Electronic parking brake switch"],
      },
      seats: {
        name: "Seats & Comfort",
        parts: ["Front seats", "Rear seats", "Seat belts", "Seat tracks", "Headrests", "Armrests", "Center console", "Cup holders"],
      },
      doors: {
        name: "Doors & Panels",
        parts: ["Door panels", "Door handles", "Door locks", "Window switches", "Window regulators", "Tweeters/speakers in doors", "Interior lighting on doors"],
      },
      electronics: {
        name: "Controls & Electronics",
        parts: ["Infotainment screen", "Radio", "Speakers", "Subwoofer", "Amplifier", "Navigation unit", "Backup camera screen", "Climate control panel", "AC vents", "Hazard light switch", "Cruise control buttons", "Steering wheel buttons"],
      },
      lighting: {
        name: "Interior Lighting",
        parts: ["Dome light", "Map lights", "Footwell lights", "Trunk light", "Glove box light"],
      },
      flooring: {
        name: "Flooring & Storage",
        parts: ["Carpet", "Floor mats", "Trunk carpet", "Cargo cover", "Glove box", "Center console storage", "Door pocket storage"],
      },
      safety: {
        name: "Safety Systems",
        parts: ["Airbags (driver, passenger, side, curtain)", "Seat belt tensioners", "Airbag sensors"],
      },
      hvac: {
        name: "HVAC System (Inside Cabin)",
        parts: ["Cabin air filter", "Blower motor", "Heater core", "AC evaporator", "Air ducts"],
      },
      pedals: {
        name: "Pedals",
        parts: ["Gas pedal", "Brake pedal", "Clutch pedal (manual)", "Pedal pads"],
      },
      otherInterior: {
        name: "Other Interior Parts",
        parts: ["Headliner", "Sun visors", "Sun visor mirrors", "Rearview mirror", "Grab handles", "Fuse box (interior)"],
      },
    },
  },
  engine: {
    name: "Engine & Mechanical",
    subcategories: {
      engineBlock: {
        name: "Engine Block & Internals",
        parts: ["Engine block", "Pistons", "Piston rings", "Connecting rods", "Crankshaft", "Crankshaft bearings", "Camshaft", "Camshaft bearings", "Timing chain / Timing belt", "Timing gears", "Cylinder head", "Cylinder head gasket", "Valves (intake & exhaust)", "Valve springs", "Valve guides", "Valve seals", "Rocker arms", "Lifters / Tappets", "Pushrods (in pushrod engines)", "Oil pan", "Oil pump", "Water jacket (engine cooling passages)"],
      },
      fuelSystem: {
        name: "Fuel System",
        parts: ["Fuel tank", "Fuel pump", "Fuel lines", "Fuel injectors", "Fuel rail", "Carburetor (older engines)", "Fuel filter", "Throttle body", "Mass airflow sensor (MAF)", "Manifold absolute pressure sensor (MAP)", "Intake manifold"],
      },
      airIntake: {
        name: "Air Intake System",
        parts: ["Air filter", "Air filter box", "Intake hose", "Throttle body", "Intake manifold"],
      },
      coolingSystem: {
        name: "Cooling System",
        parts: ["Radiator", "Radiator fan", "Fan clutch (older vehicles)", "Coolant reservoir", "Water pump", "Thermostat", "Coolant hoses", "Heater core (inside cabin but part of cooling system)"],
      },
      lubrication: {
        name: "Lubrication System",
        parts: ["Engine oil", "Oil pump", "Oil filter", "Oil cooler", "Oil pan", "Oil pressure sensor"],
      },
      exhaust: {
        name: "Exhaust & Emissions System",
        parts: ["Exhaust manifold", "Catalytic converter", "Muffler", "Resonator", "Exhaust pipes", "Oxygen sensors (O2 sensors)", "EGR valve (exhaust gas recirculation)", "PCV valve", "DPF (diesel particulate filter, diesel engines)", "SCR system (diesel emissions)"],
      },
      ignition: {
        name: "Ignition System",
        parts: ["Spark plugs", "Ignition coils", "Coil packs", "Distributor (older cars)", "Ignition module", "Spark plug wires"],
      },
      electrical: {
        name: "Electrical System",
        parts: ["Battery", "Alternator", "Starter motor", "Fuse box", "Relays", "Wiring harness", "ECU / ECM (engine control unit)", "TCM (transmission control module)", "BCM (body control module)", "O2 sensor", "MAF sensor", "MAP sensor", "Crankshaft position sensor", "Camshaft position sensor", "Knock sensor", "Coolant temperature sensor", "Oil pressure sensor", "ABS wheel speed sensors", "Airbag sensors", "Tire pressure sensors (TPMS)"],
      },
      transmission: {
        name: "Transmission & Drivetrain",
        parts: ["Transmission case", "Torque converter (automatic)", "Clutch (manual)", "Flywheel", "Pressure plate", "Clutch disc", "Gear sets", "Valve body", "Transmission fluid lines", "Transmission filter", "Driveshaft", "CV axles", "CV joints", "U-joints", "Differential", "Axle shafts", "Transfer case (4x4/AWD)"],
      },
      braking: {
        name: "Braking System",
        parts: ["Brake pedal", "Brake master cylinder", "Brake booster", "Brake lines", "Brake fluid reservoir", "Brake calipers", "Brake pads", "Brake rotors", "Drum brakes", "Brake shoes", "ABS module", "ABS sensors"],
      },
      steering: {
        name: "Steering System",
        parts: ["Steering wheel", "Steering column", "Steering rack / Rack & pinion", "Tie rods", "Power steering pump", "Power steering fluid reservoir", "Electric power steering motor (EPS systems)"],
      },
      suspension: {
        name: "Suspension System",
        parts: ["Control arms", "Ball joints", "Sway bar", "Sway bar links", "Shock absorbers", "Struts", "Coil springs", "Leaf springs (trucks)", "Bushings", "Subframe"],
      },
      fluids: {
        name: "Fluid Systems",
        parts: ["Engine oil", "Coolant", "Transmission fluid", "Brake fluid", "Power steering fluid", "Windshield washer fluid", "Differential fluid", "Transfer case fluid"],
      },
      hvacMechanical: {
        name: "HVAC (Heating & AC)",
        parts: ["AC compressor", "AC condenser", "AC lines", "Evaporator core", "Blower motor", "Blend door actuator", "Heater core"],
      },
      bodyControl: {
        name: "Body Control & Safety Systems",
        parts: ["Body control module (BCM)", "Airbags", "Airbag control unit", "Seat belt tensioners", "Parking sensors", "Backup camera hardware", "Blind-spot sensors", "Radar module (for adaptive cruise control)", "LIDAR module (some vehicles)"],
      },
    },
  },
} as const;

// Helper function to get all parts as a flat array
export function getAllParts(): string[] {
  const parts: string[] = [];
  Object.values(PART_CATEGORIES).forEach((category) => {
    Object.values(category.subcategories).forEach((subcategory) => {
      parts.push(...subcategory.parts);
    });
  });
  return parts;
}

// Helper function to get category from part name
export function getCategoryForPart(partName: string): string {
  for (const [categoryKey, category] of Object.entries(PART_CATEGORIES)) {
    for (const subcategory of Object.values(category.subcategories)) {
      if (subcategory.parts.includes(partName)) {
        return category.name;
      }
    }
  }
  return "Other";
}

// Car Components table - 3D hologram data for interactive car visualization
export const carComponents = pgTable("car_components", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  make: varchar("make", { length: 100 }).notNull(), // Vehicle make (e.g., "Toyota")
  model: varchar("model", { length: 100 }).notNull(), // Vehicle model (e.g., "Camry")
  year: integer("year").notNull(), // Vehicle year
  componentName: varchar("component_name", { length: 200 }).notNull(), // Component name (e.g., "Engine", "Brake Pads")
  category: varchar("category", { length: 100 }).notNull(), // Category from PART_CATEGORIES
  description: text("description").notNull(), // What this component does
  position: jsonb("position").notNull(), // 3D position {x, y, z} coordinates
  scale: jsonb("scale"), // Optional scale {x, y, z} for component size
  rotation: jsonb("rotation"), // Optional rotation {x, y, z} in radians
  meshUrl: text("mesh_url"), // Optional URL to 3D model file
  color: varchar("color", { length: 50 }), // Optional color for basic shapes
  isSystem: integer("is_system").default(1).notNull(), // 1 = system default, 0 = user custom
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_car_components_make_model_year").on(table.make, table.model, table.year),
  index("idx_car_components_category").on(table.category),
]);

export const insertCarComponentSchema = createInsertSchema(carComponents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  position: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }),
  scale: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }).optional(),
  rotation: z.object({
    x: z.number(),
    y: z.number(),
    z: z.number(),
  }).optional(),
});

export type InsertCarComponent = z.infer<typeof insertCarComponentSchema>;
export type CarComponent = typeof carComponents.$inferSelect;

// Parts Finder - Listing schemas for multi-retailer comparison
export const partListingSchema = z.object({
  id: z.string(),
  retailerId: z.string(),
  retailerName: z.string(),
  retailerType: z.enum(['physical', 'online', 'hybrid']),
  priceTier: z.enum(['low', 'mid', 'competitive']),
  
  // Product details
  productName: z.string(),
  partNumber: z.string().optional(),
  sku: z.string().optional(),
  description: z.string(),
  imageUrl: z.string().optional(),
  
  // Pricing
  currentPrice: z.number(), // in cents
  originalPrice: z.number().optional(), // in cents (if on sale)
  savings: z.number().optional(), // in cents
  savingsPercent: z.number().optional(),
  
  // Availability
  inStock: z.boolean(),
  stockLevel: z.enum(['high', 'medium', 'low', 'out_of_stock']).optional(),
  shippingEta: z.string().optional(), // e.g., "2-3 days"
  pickupAvailable: z.boolean().optional(),
  
  // Ratings & Reviews
  rating: z.number().optional(), // 0-5
  reviewCount: z.number().optional(),
  
  // Fitment
  fitmentConfirmed: z.boolean().optional(),
  fitmentNotes: z.string().optional(),
  
  // Purchase link
  productUrl: z.string(),
  
  // Features
  features: z.array(z.string()).optional(),
  warranty: z.string().optional(),
});

export type PartListing = z.infer<typeof partListingSchema>;

export const partSearchQuerySchema = z.object({
  partName: z.string().min(1),
  vehicleMake: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehicleYear: z.number().optional(),
  zipCode: z.string().optional(),
});

export type PartSearchQuery = z.infer<typeof partSearchQuerySchema>;

export const partSearchResponseSchema = z.object({
  query: partSearchQuerySchema,
  listings: z.array(partListingSchema),
  summary: z.object({
    totalResults: z.number(),
    priceRange: z.object({
      min: z.number(),
      max: z.number(),
    }).optional(),
    averagePrice: z.number().optional(),
    bestPriceListing: z.string().optional(), // listing ID
    bestValueListing: z.string().optional(), // listing ID
  }),
});

export type PartSearchResponse = z.infer<typeof partSearchResponseSchema>;
