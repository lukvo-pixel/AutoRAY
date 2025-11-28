// Database schema following javascript_log_in_with_replit and javascript_database blueprints
import { sql, relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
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
  profileImage: varchar("profile_image"),
  role: varchar("role", { length: 50 }),
  phoneNumber: varchar("phone_number", { length: 20 }),
  workEmail: varchar("work_email", { length: 255 }),
  instagram: varchar("instagram", { length: 100 }),
  twitter: varchar("twitter", { length: 100 }),
  location: varchar("location", { length: 200 }),
  birthday: timestamp("birthday"),
  bio: text("bio"),
  preferredLatitude: text("preferred_latitude"),
  preferredLongitude: text("preferred_longitude"),
  preferredLocationName: varchar("preferred_location_name", { length: 200 }),
  preferredZipCode: varchar("preferred_zip_code", { length: 10 }),
  subscriptionTier: varchar("subscription_tier", { length: 20 }).default("free").notNull(),
  mechanicListingId: varchar("mechanic_listing_id").references(() => mechanics.id, { onDelete: "set null" }),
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
  workEmail: z.string().email().max(255).optional().or(z.literal("")),
  instagram: z.string().max(100).optional(),
  twitter: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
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
  vehicleType: varchar("vehicle_type", { length: 20 }).notNull(), // 'gas', 'diesel', 'electric', or 'hybrid'
  currentMileage: integer("current_mileage").notNull().default(0),
  lastServiceMileage: integer("last_service_mileage"), // Required for EvoSync AI accuracy
  lastServiceDate: timestamp("last_service_date"), // Required for EvoSync AI accuracy
  vin: varchar("vin", { length: 17 }),
  licensePlate: varchar("license_plate", { length: 20 }),
  color: varchar("color", { length: 50 }),
  nickname: varchar("nickname", { length: 100 }),
  oilType: varchar("oil_type", { length: 30 }), // Now required for non-EV vehicles
  drivingBehavior: varchar("driving_behavior", { length: 30 }), // Now required
  batteryHealthPercentage: integer("battery_health_percentage"), // For EV only
  warningLights: text("warning_lights"), // Optional: indicator lights status (e.g., "check engine, battery warning")
  drivingEnvironment: varchar("driving_environment", { length: 50 }), // Optional: 'city', 'mixed', or 'highway' - maps to 80/20, 50/50, 20/80 ratios
  climate: varchar("climate", { length: 100 }), // Optional: climate/weather conditions (e.g., "hot/humid", "cold/snowy")
  vehicleConditionNotes: text("vehicle_condition_notes"), // Optional: user notes about vehicle condition
  lastServiceType: varchar("last_service_type", { length: 50 }), // Track last service type for AI context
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
  licensePlate: true, // Remove license plate from form
}).extend({
  year: z.number().int().min(1900, "Year is required").max(new Date().getFullYear(), "Year cannot be in the future"),
  make: z.string().min(1, "Make is required for EvoSync").trim(),
  model: z.string().min(1, "Model is required for EvoSync").trim(),
  currentMileage: z.number().int().min(0, "Mileage is required for EvoSync").refine(val => val !== undefined && val !== null, "Mileage is required for EvoSync"),
  lastServiceMileage: z.number().int().min(0, "Last service mileage is required for EvoSync"),
  lastServiceDate: z.date().or(z.string()).refine(val => val !== undefined && val !== null, "Last service date is required for EvoSync"),
  vehicleType: z.enum(["gas", "diesel", "electric", "hybrid"], { errorMap: () => ({ message: "Fuel Type is required for EvoSync" }) }),
  vin: z.string().max(17).optional(), // VIN is optional for convenience only
  oilType: z.string().optional(), // Will be required conditionally for non-EV
  drivingBehavior: z.enum(["normal", "light", "aggressive"], { errorMap: () => ({ message: "Driving Behavior is required for EvoSync" }) }),
  batteryHealthPercentage: z.number().int().min(0).max(100).optional(), // For EV only
  // Optional fields for improved AI accuracy
  warningLights: z.string().max(500).optional(),
  drivingEnvironment: z.enum(["city", "mixed", "highway"]).optional(), // Maps to 80/20, 50/50, 20/80 city/highway ratios
  climate: z.string().max(100).optional(),
  vehicleConditionNotes: z.string().max(1000).optional(),
  lastServiceType: z.string().max(50).optional(),
}).refine(
  (data) => data.currentMileage >= data.lastServiceMileage,
  {
    message: "Current mileage must be greater than or equal to last service mileage",
    path: ["currentMileage"],
  }
).refine(
  (data) => data.vehicleType === "electric" || (data.oilType && data.oilType.length > 0),
  {
    message: "Oil type is required for non-electric vehicles",
    path: ["oilType"],
  }
);

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

// Update vehicle schema for partial updates
export const updateVehicleSchema = z.object({
  make: z.string().min(1).trim().optional(),
  model: z.string().min(1).trim().optional(),
  year: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  currentMileage: z.number().int().min(0).optional(),
  lastServiceMileage: z.number().int().min(0).optional(),
  lastServiceDate: z.date().or(z.string()).optional(),
  vehicleType: z.enum(["gas", "diesel", "electric", "hybrid"]).optional(),
  vin: z.string().max(17).optional(),
  color: z.string().max(50).optional(),
  nickname: z.string().max(100).optional(),
  oilType: z.string().optional(),
  drivingBehavior: z.enum(["normal", "light", "aggressive"]).optional(),
  batteryHealthPercentage: z.number().int().min(0).max(100).optional(),
  warningLights: z.string().max(500).optional(),
  drivingEnvironment: z.enum(["city", "mixed", "highway"]).optional(),
  climate: z.string().max(100).optional(),
  vehicleConditionNotes: z.string().max(1000).optional(),
  lastServiceType: z.string().max(50).optional(),
}).refine(
  (data) => {
    // Only validate if lastServiceDate is provided
    if (!data.lastServiceDate) return true;
    
    const serviceDate = typeof data.lastServiceDate === 'string' 
      ? new Date(data.lastServiceDate) 
      : data.lastServiceDate;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return serviceDate <= today;
  },
  {
    message: "Last service date cannot be in the future.",
    path: ["lastServiceDate"],
  }
).refine(
  (data) => {
    // Only validate if both fields are provided
    if (data.currentMileage === undefined || data.lastServiceMileage === undefined) return true;
    return data.currentMileage >= data.lastServiceMileage;
  },
  {
    message: "Current mileage must be greater than or equal to last service mileage.",
    path: ["currentMileage"],
  }
);

export type UpdateVehicle = z.infer<typeof updateVehicleSchema>;

// Vehicle documents table - stores metadata for uploaded vehicle documents
export const vehicleDocuments = pgTable("vehicle_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileType: varchar("file_type", { length: 50 }).notNull(), // 'jpg', 'png', 'heic', 'pdf', 'doc', 'docx'
  fileSize: integer("file_size").notNull(), // in bytes
  storagePath: varchar("storage_path", { length: 500 }).notNull(), // path in object storage
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

export const vehicleDocumentsRelations = relations(vehicleDocuments, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [vehicleDocuments.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [vehicleDocuments.userId],
    references: [users.id],
  }),
}));

export const insertVehicleDocumentSchema = createInsertSchema(vehicleDocuments).omit({
  id: true,
  userId: true,
  uploadedAt: true,
}).extend({
  fileType: z.enum(["jpg", "png", "heic", "pdf", "doc", "docx"]),
});

export type InsertVehicleDocument = z.infer<typeof insertVehicleDocumentSchema>;
export type VehicleDocument = typeof vehicleDocuments.$inferSelect;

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
  serviceType: varchar("service_type", { length: 50 }).notNull(), // 'oil change', 'tire rotation', 'brake service', 'battery service', 'transmission service', 'inspection'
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
  serviceType: z.enum(["oil change", "tire rotation", "brake service", "battery service", "transmission service", "inspection"], { errorMap: () => ({ message: "Service type is required" }) }),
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

// AI Feedback table - tracks user feedback on AI responses for continuous improvement
export const aiFeedback = pgTable("ai_feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
  isPositive: boolean("is_positive").notNull(),
  rawPrompt: text("raw_prompt"),
  aiResponse: jsonb("ai_response"),
  confidence: varchar("confidence", { length: 20 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_ai_feedback_user_id").on(table.userId),
  index("idx_ai_feedback_created_at").on(table.createdAt),
]);

export const aiFeedbackRelations = relations(aiFeedback, ({ one }) => ({
  user: one(users, {
    fields: [aiFeedback.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [aiFeedback.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertAiFeedbackSchema = createInsertSchema(aiFeedback).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertAiFeedback = z.infer<typeof insertAiFeedbackSchema>;
export type AiFeedback = typeof aiFeedback.$inferSelect;

// Predictive Maintenance Predictions table - stores individual maintenance predictions with risk analysis
export const predictiveMaintenancePredictions = pgTable("predictive_maintenance_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  componentName: varchar("component_name", { length: 200 }).notNull(),
  failureRiskPercent: integer("failure_risk_percent").notNull(), // 0-100
  severity: varchar("severity", { length: 20 }).notNull(), // 'low', 'moderate', 'critical'
  estimatedMileageRemaining: integer("estimated_mileage_remaining"),
  estimatedTimeRemaining: varchar("estimated_time_remaining", { length: 100 }),
  predictionReason: text("prediction_reason").notNull(), // Why this is predicted (model-specific)
  costEstimateCents: integer("cost_estimate_cents"), // Estimated cost in cents
  relatedComponents: text("related_components").array(), // Array of related component names
  isOemRecommended: integer("is_oem_recommended").default(0), // 1 if OEM recommends at this interval
  confidenceScore: integer("confidence_score"), // 0-100 confidence in prediction
  expiresAt: timestamp("expires_at"), // When prediction should be refreshed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_predictive_predictions_user_id").on(table.userId),
  index("idx_predictive_predictions_vehicle_id").on(table.vehicleId),
  index("idx_predictive_predictions_severity").on(table.severity),
  index("idx_predictive_predictions_expires_at").on(table.expiresAt),
]);

export const predictiveMaintenancePredictionsRelations = relations(predictiveMaintenancePredictions, ({ one }) => ({
  user: one(users, {
    fields: [predictiveMaintenancePredictions.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [predictiveMaintenancePredictions.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertPredictiveMaintenancePredictionSchema = createInsertSchema(predictiveMaintenancePredictions).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPredictiveMaintenancePrediction = z.infer<typeof insertPredictiveMaintenancePredictionSchema>;
export type PredictiveMaintenancePrediction = typeof predictiveMaintenancePredictions.$inferSelect;

// System Health Scores table - tracks health ratings for each major vehicle system
export const systemHealthScores = pgTable("system_health_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  systemName: varchar("system_name", { length: 100 }).notNull(), // 'engine', 'transmission', 'brakes', etc.
  healthScore: integer("health_score").notNull(), // 0-100 rating
  baseline: integer("baseline"), // Model-specific baseline score
  issues: jsonb("issues"), // Array of detected issues
  recommendations: text("recommendations").array(),
  lastAssessedAt: timestamp("last_assessed_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_system_health_user_id").on(table.userId),
  index("idx_system_health_vehicle_id").on(table.vehicleId),
  index("idx_system_health_system_name").on(table.systemName),
  uniqueIndex("idx_system_health_unique").on(table.vehicleId, table.systemName),
]);

export const systemHealthScoresRelations = relations(systemHealthScores, ({ one }) => ({
  user: one(users, {
    fields: [systemHealthScores.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [systemHealthScores.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertSystemHealthScoreSchema = createInsertSchema(systemHealthScores).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSystemHealthScore = z.infer<typeof insertSystemHealthScoreSchema>;
export type SystemHealthScore = typeof systemHealthScores.$inferSelect;

// Maintenance Forecasts table - stores 30k mile forecasts with timing and costs
export const maintenanceForecasts = pgTable("maintenance_forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  serviceName: varchar("service_name", { length: 200 }).notNull(),
  forecastMileage: integer("forecast_mileage").notNull(), // Predicted mileage when service needed
  timing: varchar("timing", { length: 100 }), // "3 months", "6,000 miles", etc.
  severity: varchar("severity", { length: 20 }).notNull(), // 'low', 'moderate', 'critical'
  estimatedCostCents: integer("estimated_cost_cents"),
  isOemInterval: integer("is_oem_interval").default(0), // 1 if matches OEM schedule
  forecastPeriod: varchar("forecast_period", { length: 50 }).default("30000_miles"), // "30000_miles", "12_months", etc.
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_maintenance_forecast_user_id").on(table.userId),
  index("idx_maintenance_forecast_vehicle_id").on(table.vehicleId),
  index("idx_maintenance_forecast_mileage").on(table.forecastMileage),
  index("idx_maintenance_forecast_severity").on(table.severity),
]);

export const maintenanceForecastsRelations = relations(maintenanceForecasts, ({ one }) => ({
  user: one(users, {
    fields: [maintenanceForecasts.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [maintenanceForecasts.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertMaintenanceForecastSchema = createInsertSchema(maintenanceForecasts).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertMaintenanceForecast = z.infer<typeof insertMaintenanceForecastSchema>;
export type MaintenanceForecast = typeof maintenanceForecasts.$inferSelect;

// Predictive Analytics table - stores smart analytics and insights for each vehicle
export const predictiveAnalytics = pgTable("vehicle_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  drivingBehaviorAnalysis: text("driving_behavior_analysis"),
  wearPatterns: text("wear_patterns"), // Model-specific wear patterns
  fuelEfficiencyTrends: text("fuel_efficiency_trends"),
  knownWeakPoints: text("known_weak_points").array(), // Model-specific weak points
  anomaliesDetected: jsonb("anomalies_detected"), // Array of detected anomalies
  recommendedActions: text("recommended_actions").array(),
  summaryInsight: text("summary_insight"), // One-sentence summary
  performanceFlags: jsonb("performance_flags"), // Performance-affecting issues
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_vehicle_analytics_user_id").on(table.userId),
  index("idx_vehicle_analytics_vehicle_id").on(table.vehicleId),
  uniqueIndex("idx_vehicle_analytics_unique").on(table.vehicleId),
]);

export const predictiveAnalyticsRelations = relations(predictiveAnalytics, ({ one }) => ({
  user: one(users, {
    fields: [predictiveAnalytics.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [predictiveAnalytics.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertPredictiveAnalyticsSchema = createInsertSchema(predictiveAnalytics).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPredictiveAnalytics = z.infer<typeof insertPredictiveAnalyticsSchema>;
export type PredictiveAnalytics = typeof predictiveAnalytics.$inferSelect;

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

// Maintenance categories - organized by maintenance schedule and system
// Based on comprehensive auto maintenance outline
export const MAINTENANCE_CATEGORIES = {
  routineMaintenance: {
    name: "Routine / Frequent Maintenance",
    items: [
      { name: "Engine Oil & Filter", intervalMiles: 5000, intervalMonths: 6 },
      { name: "Tire Rotation", intervalMiles: 5000, intervalMonths: 6 },
      { name: "Tire Pressure Check", intervalMiles: null, intervalMonths: 1 },
      { name: "Engine Air Filter", intervalMiles: 22500, intervalMonths: 24 },
      { name: "Cabin Air Filter", intervalMiles: 22500, intervalMonths: 24 },
      { name: "Windshield Wiper Blades", intervalMiles: null, intervalMonths: 9 },
      { name: "Wheel Alignment", intervalMiles: 15000, intervalMonths: 12 },
    ],
  },
  fluids: {
    name: "Fluids",
    items: [
      { name: "Transmission Fluid", intervalMiles: 45000, intervalMonths: 48 },
      { name: "Brake Fluid", intervalMiles: 24000, intervalMonths: 24 },
      { name: "Coolant / Antifreeze", intervalMiles: 75000, intervalMonths: 60 },
      { name: "Power Steering Fluid", intervalMiles: 50000, intervalMonths: 48 },
      { name: "Differential / Gear Oil", intervalMiles: 45000, intervalMonths: 48 },
      { name: "Transfer Case Fluid", intervalMiles: 30000, intervalMonths: 36 },
    ],
  },
  tiresBrakes: {
    name: "Tires & Brakes",
    items: [
      { name: "Brake Pads", intervalMiles: 50000, intervalMonths: 36 },
      { name: "Brake Rotors", intervalMiles: 60000, intervalMonths: 48 },
      { name: "Tires", intervalMiles: 50000, intervalMonths: 60 },
      { name: "Brake Calipers", intervalMiles: 87500, intervalMonths: 84 },
    ],
  },
  engineComponents: {
    name: "Engine Components",
    items: [
      { name: "Spark Plugs", intervalMiles: 80000, intervalMonths: 72 },
      { name: "Timing Belt", intervalMiles: 80000, intervalMonths: 72 },
      { name: "Timing Chain", intervalMiles: 120000, intervalMonths: 120 },
      { name: "Serpentine Belt", intervalMiles: 60000, intervalMonths: 60 },
      { name: "Fuel Filter", intervalMiles: 45000, intervalMonths: 48 },
      { name: "Battery", intervalMiles: null, intervalMonths: 48 },
    ],
  },
  exhaustAir: {
    name: "Exhaust & Air Systems",
    items: [
      { name: "Oxygen Sensors (O2)", intervalMiles: 75000, intervalMonths: 72 },
      { name: "PCV Valve", intervalMiles: 60000, intervalMonths: 60 },
      { name: "Catalytic Converter", intervalMiles: null, intervalMonths: null },
      { name: "Muffler & Exhaust Piping", intervalMiles: null, intervalMonths: null },
    ],
  },
  suspensionSteering: {
    name: "Suspension & Steering",
    items: [
      { name: "Shocks & Struts", intervalMiles: 75000, intervalMonths: 72 },
      { name: "Ball Joints", intervalMiles: 85000, intervalMonths: 84 },
      { name: "Control Arms / Bushings", intervalMiles: 80000, intervalMonths: 72 },
      { name: "Tie Rods", intervalMiles: 80000, intervalMonths: 72 },
      { name: "Wheel Bearings", intervalMiles: 100000, intervalMonths: 96 },
      { name: "Sway Bar Links", intervalMiles: 60000, intervalMonths: 60 },
    ],
  },
  electrical: {
    name: "Electrical",
    items: [
      { name: "Alternator", intervalMiles: 125000, intervalMonths: 120 },
      { name: "Starter", intervalMiles: 100000, intervalMonths: 96 },
      { name: "Headlights / Bulbs", intervalMiles: null, intervalMonths: null },
      { name: "Fuses", intervalMiles: null, intervalMonths: null },
    ],
  },
  acHeating: {
    name: "AC & Heating",
    items: [
      { name: "A/C Recharge", intervalMiles: null, intervalMonths: 30 },
      { name: "Cabin HVAC System Clean", intervalMiles: null, intervalMonths: 12 },
      { name: "Heater Core", intervalMiles: null, intervalMonths: null },
      { name: "AC Compressor", intervalMiles: 120000, intervalMonths: 120 },
    ],
  },
} as const;

// Legacy PART_CATEGORIES for parts finder - organized by car systems
export const PART_CATEGORIES = {
  engine: {
    name: "Engine",
    subcategories: {
      core: {
        name: "Engine Core",
        parts: ["Engine block", "Pistons", "Piston rings", "Connecting rods", "Crankshaft", "Crankshaft bearings", "Camshaft", "Camshaft bearings", "Timing chain", "Timing belt", "Timing gears", "Cylinder head", "Cylinder head gasket", "Valves", "Valve springs", "Valve guides", "Valve seals", "Rocker arms", "Lifters", "Pushrods", "Oil pan"],
      },
      lubrication: {
        name: "Lubrication",
        parts: ["Engine oil", "Oil pump", "Oil filter", "Oil cooler", "Oil pressure sensor", "Oil dipstick", "Oil cap"],
      },
      airIntake: {
        name: "Air Intake",
        parts: ["Air filter", "Air filter box", "Intake hose", "Throttle body", "Intake manifold", "Mass airflow sensor (MAF)", "Manifold absolute pressure sensor (MAP)", "Turbocharger", "Supercharger", "Intercooler"],
      },
      ignition: {
        name: "Ignition System",
        parts: ["Spark plugs", "Ignition coils", "Coil packs", "Distributor", "Ignition module", "Spark plug wires", "Glow plugs (diesel)"],
      },
    },
  },
  fuel: {
    name: "Fuel System",
    subcategories: {
      delivery: {
        name: "Fuel Delivery",
        parts: ["Fuel tank", "Fuel pump", "Fuel lines", "Fuel injectors", "Fuel rail", "Fuel pressure regulator", "Fuel filter", "Fuel cap", "Fuel door"],
      },
      metering: {
        name: "Fuel Metering",
        parts: ["Throttle body", "Carburetor", "Fuel injection system", "Fuel gauge", "Fuel level sensor"],
      },
    },
  },
  exhaust: {
    name: "Exhaust & Emissions",
    subcategories: {
      exhaust: {
        name: "Exhaust System",
        parts: ["Exhaust manifold", "Catalytic converter", "Muffler", "Resonator", "Exhaust pipes", "Exhaust tips", "Exhaust hangers", "Exhaust gaskets"],
      },
      emissions: {
        name: "Emissions Control",
        parts: ["Oxygen sensors (O2)", "EGR valve", "PCV valve", "Evaporative emissions canister", "DPF (diesel particulate filter)", "SCR system (diesel)", "DEF tank (diesel)"],
      },
    },
  },
  cooling: {
    name: "Cooling System",
    subcategories: {
      cooling: {
        name: "Cooling Components",
        parts: ["Radiator", "Radiator fan", "Fan clutch", "Coolant reservoir", "Water pump", "Thermostat", "Coolant hoses", "Heater core", "Coolant", "Radiator cap", "Coolant temperature sensor"],
      },
    },
  },
  electrical: {
    name: "Electrical System",
    subcategories: {
      power: {
        name: "Power & Charging",
        parts: ["Battery", "Alternator", "Starter motor", "Battery cables", "Battery terminals", "Voltage regulator"],
      },
      wiring: {
        name: "Wiring & Controls",
        parts: ["Fuse box", "Relays", "Wiring harness", "Ground straps", "ECU (engine control unit)", "TCM (transmission control module)", "BCM (body control module)"],
      },
      sensors: {
        name: "Sensors",
        parts: ["O2 sensor", "MAF sensor", "MAP sensor", "Crankshaft position sensor", "Camshaft position sensor", "Knock sensor", "Coolant temperature sensor", "Oil pressure sensor", "Throttle position sensor", "ABS wheel speed sensors", "Tire pressure sensors (TPMS)"],
      },
    },
  },
  transmission: {
    name: "Transmission & Drivetrain",
    subcategories: {
      transmission: {
        name: "Transmission",
        parts: ["Transmission case", "Torque converter", "Clutch", "Flywheel", "Pressure plate", "Clutch disc", "Gear sets", "Valve body", "Transmission fluid", "Transmission filter", "Shift linkage", "Clutch master cylinder", "Clutch slave cylinder"],
      },
      drivetrain: {
        name: "Drivetrain",
        parts: ["Driveshaft", "CV axles", "CV joints", "CV boots", "U-joints", "Differential", "Axle shafts", "Transfer case", "Differential fluid"],
      },
    },
  },
  braking: {
    name: "Braking System",
    subcategories: {
      brakes: {
        name: "Brake Components",
        parts: ["Brake pedal", "Brake master cylinder", "Brake booster", "Brake lines", "Brake hoses", "Brake fluid", "Brake fluid reservoir", "Brake calipers", "Brake pads", "Brake rotors", "Drum brakes", "Brake shoes", "Parking brake", "Parking brake cable"],
      },
      abs: {
        name: "ABS & Safety",
        parts: ["ABS module", "ABS sensors", "ABS pump", "Brake assist system"],
      },
    },
  },
  steering: {
    name: "Steering System",
    subcategories: {
      steering: {
        name: "Steering Components",
        parts: ["Steering wheel", "Steering column", "Steering rack", "Rack and pinion", "Tie rods", "Tie rod ends", "Power steering pump", "Power steering fluid", "Power steering reservoir", "Power steering hoses", "Electric power steering motor", "Steering shaft", "Steering coupler"],
      },
    },
  },
  suspension: {
    name: "Suspension System",
    subcategories: {
      suspension: {
        name: "Suspension Components",
        parts: ["Control arms", "Ball joints", "Sway bar", "Sway bar links", "Sway bar bushings", "Shock absorbers", "Struts", "Coil springs", "Leaf springs", "Air springs", "Bushings", "Subframe", "Strut mounts", "Spring seats"],
      },
    },
  },
  wheelsTires: {
    name: "Wheels & Tires",
    subcategories: {
      wheels: {
        name: "Wheels",
        parts: ["Rims", "Wheels", "Wheel caps", "Lug nuts", "Lug bolts", "Wheel studs", "Wheel bearings", "Hub caps", "Center caps"],
      },
      tires: {
        name: "Tires",
        parts: ["Tires", "Tire pressure sensors (TPMS)", "Valve stems", "Tire weights"],
      },
    },
  },
  hvac: {
    name: "HVAC System",
    subcategories: {
      ac: {
        name: "Air Conditioning",
        parts: ["AC compressor", "AC condenser", "AC evaporator", "AC lines", "AC hoses", "Refrigerant", "Expansion valve", "Receiver drier", "Accumulator"],
      },
      heating: {
        name: "Heating & Ventilation",
        parts: ["Heater core", "Blower motor", "Cabin air filter", "Blend door actuator", "Air ducts", "Climate control panel", "AC vents"],
      },
    },
  },
  body: {
    name: "Body & Exterior",
    subcategories: {
      panels: {
        name: "Body Panels",
        parts: ["Hood", "Front bumper", "Rear bumper", "Grille", "Fenders", "Quarter panels", "Roof", "Trunk lid", "Tailgate", "Doors", "Side skirts", "Rocker panels", "Splash shields", "Mud flaps"],
      },
      glass: {
        name: "Glass & Mirrors",
        parts: ["Windshield", "Rear windshield", "Side windows", "Sunroof", "Moonroof", "Side mirrors", "Mirror glass", "Mirror turn signal lenses", "Rearview mirror"],
      },
      trim: {
        name: "Trim & Molding",
        parts: ["Door handles", "Window trim", "Fender trim", "Body molding", "Bumper trim", "Emblems", "Badges", "Antenna", "Wipers", "Wiper arms", "Wiper blades"],
      },
    },
  },
  lighting: {
    name: "Lighting System",
    subcategories: {
      exterior: {
        name: "Exterior Lights",
        parts: ["Headlights", "LED bulbs", "HID bulbs", "Halogen bulbs", "Fog lights", "Daytime running lights (DRL)", "Turn signals", "Tail lights", "Brake lights", "Third brake light", "Reverse lights", "Marker lights", "License plate lights"],
      },
      interior: {
        name: "Interior Lights",
        parts: ["Dome light", "Map lights", "Footwell lights", "Trunk light", "Glove box light", "Door lights"],
      },
    },
  },
  interior: {
    name: "Interior",
    subcategories: {
      seating: {
        name: "Seats & Comfort",
        parts: ["Front seats", "Rear seats", "Seat belts", "Seat tracks", "Headrests", "Armrests", "Center console", "Cup holders", "Seat covers"],
      },
      dashboard: {
        name: "Dashboard & Controls",
        parts: ["Dashboard", "Instrument cluster", "Gauge cluster", "Speedometer", "Tachometer", "Fuel gauge", "Dashboard trim", "Gear shifter", "Shift knob", "Handbrake", "Parking brake switch"],
      },
      electronics: {
        name: "Infotainment & Electronics",
        parts: ["Infotainment screen", "Radio", "Speakers", "Subwoofer", "Amplifier", "Navigation unit", "Backup camera", "Navigation system"],
      },
      comfort: {
        name: "Comfort & Storage",
        parts: ["Carpet", "Floor mats", "Trunk carpet", "Cargo cover", "Glove box", "Sun visors", "Sun visor mirrors", "Headliner", "Grab handles"],
      },
    },
  },
  safety: {
    name: "Safety Systems",
    subcategories: {
      passive: {
        name: "Passive Safety",
        parts: ["Airbags", "Airbag control unit", "Seat belt tensioners", "Airbag sensors", "Crash sensors"],
      },
      active: {
        name: "Active Safety",
        parts: ["Parking sensors", "Backup camera hardware", "Blind-spot sensors", "Lane departure sensors", "Radar module", "LIDAR module", "Adaptive cruise control"],
      },
    },
  },
  fluids: {
    name: "Fluids & Filters",
    subcategories: {
      fluids: {
        name: "Vehicle Fluids",
        parts: ["Engine oil", "Coolant", "Transmission fluid", "Brake fluid", "Power steering fluid", "Windshield washer fluid", "Differential fluid", "Transfer case fluid"],
      },
      filters: {
        name: "Filters",
        parts: ["Oil filter", "Air filter", "Cabin air filter", "Fuel filter", "Transmission filter"],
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

// Clip Mod type - for storing mods/parts in clips
export interface ClipMod {
  type: string; // 'Wheels', 'Exhaust', 'Tune', 'Wrap', 'Suspension', 'Intake', etc.
  brand: string;
  name: string;
  link?: string; // Optional URL to the part
}

// User Vizos table - user-generated video content for Vizo page
export const userVizos = pgTable("user_vizos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }), // Link to vehicle (optional, can be null for non-car clips)
  mediaUrl: text("media_url").notNull(), // Object storage URL for photo or video
  mediaType: varchar("media_type", { length: 20 }).notNull(), // 'photo' or 'video'
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 200 }), // City or spot name
  tags: text("tags").array().default(sql`'{}'::text[]`), // Array of tags for recommendation engine
  clipMods: jsonb("clip_mods").default(sql`'[]'::jsonb`), // Array of {type, brand, name, link}
  musicTrack: varchar("music_track", { length: 200 }), // Music track name/title (for curated tracks or fallback)
  musicArtist: varchar("music_artist", { length: 200 }), // Music artist (for curated tracks or fallback)
  spotifyTrackId: varchar("spotify_track_id", { length: 100 }), // Spotify track ID
  spotifyTrackName: varchar("spotify_track_name", { length: 300 }), // Official Spotify track name
  spotifyArtistNames: text("spotify_artist_names").array(), // Array of artist names from Spotify
  spotifyPreviewUrl: text("spotify_preview_url"), // 30-second preview URL
  spotifyExternalUrl: text("spotify_external_url"), // Spotify deep link (spotify:track:ID)
  spotifyAlbumArt: text("spotify_album_art"), // Album artwork URL
  thumbnailUrl: text("thumbnail_url"), // Optional custom thumbnail
  viewCount: integer("view_count").default(0).notNull(),
  likeCount: integer("like_count").default(0).notNull(),
  isPublic: integer("is_public").default(1).notNull(), // 1 = public, 0 = private
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_vizos_user_id").on(table.userId),
  index("idx_user_vizos_vehicle_id").on(table.vehicleId),
  index("idx_user_vizos_created_at").on(table.createdAt),
]);

export const userVizosRelations = relations(userVizos, ({ one }) => ({
  user: one(users, {
    fields: [userVizos.userId],
    references: [users.id],
  }),
}));

export const clipModSchema = z.object({
  type: z.string().min(1).max(100),
  brand: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  link: z.string().url().optional(),
});

export type ClipModInput = z.infer<typeof clipModSchema>;

export const insertUserVizoSchema = createInsertSchema(userVizos).omit({
  id: true,
  userId: true, // Server will set this from authenticated user
  viewCount: true,
  likeCount: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  title: z.string().min(1).max(200).optional().default("Untitled Clip"),
  description: z.string().max(1000).optional(),
  location: z.string().max(200).optional(),
  tags: z.array(z.string()).default([]), // Tags for recommendation algorithm
  vehicleId: z.string().optional(),
  clipMods: z.array(clipModSchema).default([]),
  mediaType: z.enum(['photo', 'video']),
  musicTrack: z.string().max(200).optional(),
  musicArtist: z.string().max(200).optional(),
  spotifyTrackId: z.string().max(100).optional(),
  spotifyTrackName: z.string().max(300).optional(),
  spotifyArtistNames: z.array(z.string()).optional(),
  spotifyPreviewUrl: z.string().url().optional(),
  spotifyExternalUrl: z.string().url().optional(),
  spotifyAlbumArt: z.string().url().optional(),
  isPublic: z.number().int().min(0).max(1).default(1),
});

export type InsertUserVizo = z.infer<typeof insertUserVizoSchema>;
export type UserVizo = typeof userVizos.$inferSelect;

// Vizo Likes table - track which users liked which vizos
export const vizoLikes = pgTable("vizo_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vizoId: varchar("vizo_id").notNull().references(() => userVizos.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_vizo_likes_vizo_id").on(table.vizoId),
  index("idx_vizo_likes_user_id").on(table.userId),
  // Ensure one like per user per vizo
  index("idx_vizo_likes_unique").on(table.vizoId, table.userId),
]);

export const vizoLikesRelations = relations(vizoLikes, ({ one }) => ({
  vizo: one(userVizos, {
    fields: [vizoLikes.vizoId],
    references: [userVizos.id],
  }),
  user: one(users, {
    fields: [vizoLikes.userId],
    references: [users.id],
  }),
}));

export const insertVizoLikeSchema = createInsertSchema(vizoLikes).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertVizoLike = z.infer<typeof insertVizoLikeSchema>;
export type VizoLike = typeof vizoLikes.$inferSelect;

// Vizo Comments table
export const vizoComments = pgTable("vizo_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vizoId: varchar("vizo_id").notNull().references(() => userVizos.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentCommentId: varchar("parent_comment_id").references((): any => vizoComments.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_vizo_comments_vizo_id").on(table.vizoId),
  index("idx_vizo_comments_user_id").on(table.userId),
  index("idx_vizo_comments_parent_id").on(table.parentCommentId),
  index("idx_vizo_comments_created_at").on(table.createdAt),
]);

export const vizoCommentsRelations = relations(vizoComments, ({ one }) => ({
  vizo: one(userVizos, {
    fields: [vizoComments.vizoId],
    references: [userVizos.id],
  }),
  user: one(users, {
    fields: [vizoComments.userId],
    references: [users.id],
  }),
}));

export const insertVizoCommentSchema = createInsertSchema(vizoComments).omit({
  id: true,
  userId: true,
  createdAt: true,
}).extend({
  text: z.string().min(1).max(500),
});

export type InsertVizoComment = z.infer<typeof insertVizoCommentSchema>;
export type VizoComment = typeof vizoComments.$inferSelect;

// Vizo Comment Likes table
export const vizoCommentLikes = pgTable("vizo_comment_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commentId: varchar("comment_id").notNull().references(() => vizoComments.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_vizo_comment_likes_comment_id").on(table.commentId),
  index("idx_vizo_comment_likes_user_id").on(table.userId),
  uniqueIndex("idx_vizo_comment_likes_unique").on(table.commentId, table.userId),
]);

export const vizoCommentLikesRelations = relations(vizoCommentLikes, ({ one }) => ({
  comment: one(vizoComments, {
    fields: [vizoCommentLikes.commentId],
    references: [vizoComments.id],
  }),
  user: one(users, {
    fields: [vizoCommentLikes.userId],
    references: [users.id],
  }),
}));

export const insertVizoCommentLikeSchema = createInsertSchema(vizoCommentLikes).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertVizoCommentLike = z.infer<typeof insertVizoCommentLikeSchema>;
export type VizoCommentLike = typeof vizoCommentLikes.$inferSelect;

// User Follows table - social networking for Vizo
export const userFollows = pgTable("user_follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  followingId: varchar("following_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_user_follows_follower_id").on(table.followerId),
  index("idx_user_follows_following_id").on(table.followingId),
  uniqueIndex("idx_user_follows_unique").on(table.followerId, table.followingId),
]);

export const userFollowsRelations = relations(userFollows, ({ one }) => ({
  follower: one(users, {
    fields: [userFollows.followerId],
    references: [users.id],
  }),
  following: one(users, {
    fields: [userFollows.followingId],
    references: [users.id],
  }),
}));

export const insertUserFollowSchema = createInsertSchema(userFollows).omit({
  id: true,
  followerId: true,
  createdAt: true,
});

export type InsertUserFollow = z.infer<typeof insertUserFollowSchema>;
export type UserFollow = typeof userFollows.$inferSelect;

// VIZO RECOMMENDATION ENGINE TABLES

// User Interests table - tracks which tags users engage with
export const userInterests = pgTable("user_interests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tag: varchar("tag", { length: 100 }).notNull(),
  weight: integer("weight").default(0).notNull(), // Grows as users watch more of this tag
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_interests_user_id").on(table.userId),
  index("idx_user_interests_tag").on(table.tag),
  uniqueIndex("idx_user_interests_unique").on(table.userId, table.tag),
]);

export type UserInterest = typeof userInterests.$inferSelect;

// User Video Stats table - tracks interactions per video
export const userVideoStats = pgTable("user_video_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoId: varchar("video_id").notNull().references(() => userVizos.id, { onDelete: "cascade" }),
  watchTimeSeconds: integer("watch_time_seconds").default(0).notNull(),
  completed: boolean("completed").default(false).notNull(), // >= 90% watched
  liked: boolean("liked").default(false).notNull(),
  commented: boolean("commented").default(false).notNull(),
  shared: boolean("shared").default(false).notNull(),
  followedCreator: boolean("followed_creator").default(false).notNull(),
  skippedQuickly: boolean("skipped_quickly").default(false).notNull(), // < 2 seconds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_user_video_stats_user_id").on(table.userId),
  index("idx_user_video_stats_video_id").on(table.videoId),
  uniqueIndex("idx_user_video_stats_unique").on(table.userId, table.videoId),
]);

export type UserVideoStat = typeof userVideoStats.$inferSelect;

// Video Stats table - aggregated engagement metrics
export const videoStats = pgTable("video_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull().unique().references(() => userVizos.id, { onDelete: "cascade" }),
  avgWatchRatio: integer("avg_watch_ratio").default(0).notNull(), // 0-100 (percentage)
  likeCount: integer("like_count").default(0).notNull(),
  commentCount: integer("comment_count").default(0).notNull(),
  shareCount: integer("share_count").default(0).notNull(),
  followCount: integer("follow_count").default(0).notNull(),
  skipCount: integer("skip_count").default(0).notNull(),
  totalViews: integer("total_views").default(0).notNull(),
  score: integer("score").default(0).notNull(), // Calculated ranking score
  promotionStage: integer("promotion_stage").default(0).notNull(), // 0=new, 1=10 users, 2=100 users, 3=full
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_video_stats_video_id").on(table.videoId),
  index("idx_video_stats_score").on(table.score),
  index("idx_video_stats_promotion_stage").on(table.promotionStage),
]);

export type VideoStat = typeof videoStats.$inferSelect;

// Mechanics Directory table - verified auto shops for mechanic matching
export const mechanics = pgTable("mechanics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  businessName: varchar("business_name", { length: 200 }).notNull(),
  address: varchar("address", { length: 300 }).notNull(),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 50 }),
  zipcode: varchar("zipcode", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  website: text("website"),
  description: text("description"),
  photos: text("photos").array().default(sql`ARRAY[]::text[]`), // Array of photo URLs
  services: text("services").array().notNull(), // Array of service types
  specializations: text("specializations").array(), // Special expertise
  rating: varchar("rating", { length: 4 }).default("5.0"), // e.g., "4.8"
  reviewCount: integer("review_count").default(0),
  latitude: varchar("latitude", { length: 50 }),
  longitude: varchar("longitude", { length: 50 }),
  yearsInBusiness: integer("years_in_business"),
  certifications: text("certifications").array(), // ASE, etc.
  isVerified: integer("is_verified").default(0).notNull(), // 1 = verified, 0 = pending
  subscriptionTier: varchar("subscription_tier", { length: 20 }).default("free").notNull(), // free, pro, premium
  leadNotificationsEnabled: integer("lead_notifications_enabled").default(0).notNull(), // 1 = enabled for pro/premium
  messagingPriority: integer("messaging_priority").default(0).notNull(), // 0 = normal, 1 = priority (pro/premium)
  subscribedAt: timestamp("subscribed_at"),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  leadsReceived: integer("leads_received").default(0),
  totalRevenue: integer("total_revenue").default(0), // in cents
  status: varchar("status", { length: 20 }).default("active").notNull(), // "active" or "inactive"
  servicesOfferedCount: integer("services_offered_count").default(0), // Number of service categories
  views: integer("views").default(0), // Total listing views
  bookingsRequested: integer("bookings_requested").default(0), // Booking requests
  messagesReceived: integer("messages_received").default(0), // DM count
  logoUrl: varchar("logo_url", { length: 500 }), // Premium branding
  bannerUrl: varchar("banner_url", { length: 500 }), // Premium branding
  serviceCategories: text("service_categories").array().default(sql`ARRAY[]::text[]`), // Categories list
  defaultServiceDuration: integer("default_service_duration").default(60), // in minutes
  appointmentBufferTime: varchar("appointment_buffer_time", { length: 20 }).default("30"), // 15, 30, 60 minutes
  maxDailyBookings: integer("max_daily_bookings").default(10),
  sameDayBookingsEnabled: integer("same_day_bookings_enabled").default(1).notNull(),
  autoConfirmationEnabled: integer("auto_confirmation_enabled").default(0).notNull(),
  timezone: varchar("timezone", { length: 50 }).default("America/New_York"),
  notificationPreferences: jsonb("notification_preferences").default(JSON.stringify({ sms: true, email: true, push: true })),
  stripeAccountId: varchar("stripe_account_id", { length: 200 }),
  apiKey: varchar("api_key", { length: 200 }),
  invoiceAutomationEnabled: integer("invoice_automation_enabled").default(0).notNull(),
  ownerName: varchar("owner_name", { length: 200 }),
  businessEmail: varchar("business_email", { length: 200 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_mechanics_user_id").on(table.userId),
  index("idx_mechanics_location").on(table.latitude, table.longitude),
  index("idx_mechanics_rating").on(table.rating),
  index("idx_mechanics_verified").on(table.isVerified),
  index("idx_mechanics_tier").on(table.subscriptionTier),
  index("idx_mechanics_featured").on(table.subscriptionTier, table.rating),
]);

export const mechanicsRelations = relations(mechanics, ({ one }) => ({
  user: one(users, {
    fields: [mechanics.userId],
    references: [users.id],
  }),
}));

export const businessSettingsSchema = z.object({
  businessName: z.string().min(1).max(200),
  ownerName: z.string().max(200).optional(),
  phone: z.string().max(20).optional().or(z.literal("")),
  businessEmail: z.string().email().max(200).optional().or(z.literal("")),
  address: z.string().max(300).optional(),
  website: z.string().url().optional().or(z.literal("")).nullable(),
  logoUrl: z.string().max(500).optional(),
  bannerUrl: z.string().max(500).optional(),
  defaultServiceDuration: z.number().int().min(15).max(480).default(60),
  appointmentBufferTime: z.enum(["15", "30", "60"]).default("30"),
  maxDailyBookings: z.number().int().min(1).max(100).default(10),
  sameDayBookingsEnabled: z.boolean().default(true),
  autoConfirmationEnabled: z.boolean().default(false),
  timezone: z.string().default("America/New_York"),
  notificationPreferences: z.object({
    sms: z.boolean().default(true),
    email: z.boolean().default(true),
    push: z.boolean().default(true),
  }).optional(),
  stripeAccountId: z.string().max(200).optional(),
  invoiceAutomationEnabled: z.boolean().default(false),
});

export type BusinessSettings = z.infer<typeof businessSettingsSchema>;

export const insertMechanicsSchema = createInsertSchema(mechanics).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  isVerified: true,
  subscriptionTier: true,
  leadNotificationsEnabled: true,
  messagingPriority: true,
  subscribedAt: true,
  subscriptionExpiresAt: true,
  leadsReceived: true,
  totalRevenue: true,
  status: true,
}).extend({
  businessName: z.string().min(1).max(200),
  address: z.string().min(1).max(300),
  city: z.string().max(100).optional(),
  state: z.string().max(50).optional(),
  zipcode: z.string().max(20).optional(),
  phone: z.string().max(20).optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")).nullable(),
  description: z.string().max(5000).optional(),
  photos: z.array(z.string()).default([]),
  services: z.array(z.string()).min(1), // Allow multiple services
  specializations: z.array(z.string()).optional(),
  rating: z.number().min(0).max(5).default(5),
  latitude: z.string().optional().or(z.literal("")),
  longitude: z.string().optional().or(z.literal("")),
  yearsInBusiness: z.number().int().optional(),
  certifications: z.array(z.string()).optional(),
});

export const updateMechanicsSubscriptionSchema = z.object({
  subscriptionTier: z.enum(["free", "pro", "premium"]),
  leadNotificationsEnabled: z.boolean().optional(),
  messagingPriority: z.boolean().optional(),
  subscribedAt: z.date().optional(),
  subscriptionExpiresAt: z.date().optional(),
});

export type InsertMechanics = z.infer<typeof insertMechanicsSchema>;
export type Mechanics = typeof mechanics.$inferSelect;
export type UpdateMechanicsSubscription = z.infer<typeof updateMechanicsSubscriptionSchema>;

// Service Requests table - customer bookings for mechanics
export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  serviceType: varchar("service_type", { length: 200 }).notNull(),
  description: text("description"),
  requestedDate: timestamp("requested_date"),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, accepted, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_service_requests_mechanic_id").on(table.mechanicId),
  index("idx_service_requests_user_id").on(table.userId),
  index("idx_service_requests_vehicle_id").on(table.vehicleId),
  index("idx_service_requests_status").on(table.status),
]);

export const serviceRequestsRelations = relations(serviceRequests, ({ one }) => ({
  user: one(users, {
    fields: [serviceRequests.userId],
    references: [users.id],
  }),
  mechanic: one(mechanics, {
    fields: [serviceRequests.mechanicId],
    references: [mechanics.id],
  }),
  vehicle: one(vehicles, {
    fields: [serviceRequests.vehicleId],
    references: [vehicles.id],
  }),
}));

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({
  id: true,
  userId: true,
  status: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type ServiceRequest = typeof serviceRequests.$inferSelect;

// LEVEL 5: User Preference Profile - Tracks AI adaptation for personalized suggestions
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  maintenanceStyle: varchar("maintenance_style", { length: 20 }).default("balanced"), // "preventive" | "minimal" | "balanced"
  actionBiasCreateReminder: integer("action_bias_create_reminder").default(50), // 0-100
  actionBiasScheduleService: integer("action_bias_schedule_service").default(60), // 0-100
  actionBiasOrderParts: integer("action_bias_order_parts").default(30), // 0-100
  actionBiasViewHistory: integer("action_bias_view_history").default(20), // 0-100
  costSensitivity: varchar("cost_sensitivity", { length: 20 }).default("midrange"), // "budget" | "midrange" | "premium"
  communicationStyle: varchar("communication_style", { length: 20 }).default("neutral"), // "casual" | "neutral" | "detailed"
  riskTolerance: varchar("risk_tolerance", { length: 20 }).default("medium"), // "low" | "medium" | "high"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userPreferencesRelations = relations(userPreferences, ({ one }) => ({
  user: one(users, {
    fields: [userPreferences.userId],
    references: [users.id],
  }),
}));

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;

// MECHANIC BOOKING & MESSAGING TABLES

// Service Bookings table - customer service requests to mechanics
export const serviceBookings = pgTable("service_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  serviceType: varchar("service_type", { length: 100 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, accepted, in_progress, completed, cancelled
  scheduledDate: timestamp("scheduled_date"),
  estimatedCost: integer("estimated_cost"), // in cents
  actualCost: integer("actual_cost"), // in cents
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_service_bookings_customer_id").on(table.customerId),
  index("idx_service_bookings_mechanic_id").on(table.mechanicId),
  index("idx_service_bookings_status").on(table.status),
  index("idx_service_bookings_scheduled_date").on(table.scheduledDate),
]);

export const serviceBookingsRelations = relations(serviceBookings, ({ one, many }) => ({
  customer: one(users, {
    fields: [serviceBookings.customerId],
    references: [users.id],
  }),
  mechanic: one(mechanics, {
    fields: [serviceBookings.mechanicId],
    references: [mechanics.id],
  }),
  vehicle: one(vehicles, {
    fields: [serviceBookings.vehicleId],
    references: [vehicles.id],
  }),
  messages: many(mechanicMessages),
}));

export const insertServiceBookingSchema = createInsertSchema(serviceBookings).omit({
  id: true,
  customerId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertServiceBooking = z.infer<typeof insertServiceBookingSchema>;
export type ServiceBooking = typeof serviceBookings.$inferSelect;

// Mechanic Messages table - chat between mechanic and customer
export const mechanicMessages = pgTable("mechanic_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  receiverId: varchar("receiver_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  attachmentUrl: varchar("attachment_url", { length: 500 }), // URL to image/document
  attachmentType: varchar("attachment_type", { length: 20 }), // image, pdf, doc
  isRead: integer("is_read").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_mechanic_messages_booking_id").on(table.bookingId),
  index("idx_mechanic_messages_sender_id").on(table.senderId),
  index("idx_mechanic_messages_receiver_id").on(table.receiverId),
  index("idx_mechanic_messages_created_at").on(table.createdAt),
]);

export const mechanicMessagesRelations = relations(mechanicMessages, ({ one }) => ({
  booking: one(bookings, {
    fields: [mechanicMessages.bookingId],
    references: [bookings.id],
  }),
  sender: one(users, {
    fields: [mechanicMessages.senderId],
    references: [users.id],
  }),
  receiver: one(users, {
    fields: [mechanicMessages.receiverId],
    references: [users.id],
  }),
}));

export const insertMechanicMessageSchema = createInsertSchema(mechanicMessages).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

export type InsertMechanicMessage = z.infer<typeof insertMechanicMessageSchema>;
export type MechanicMessage = typeof mechanicMessages.$inferSelect;

// Work Jobs table - detailed job tracking for mechanics
export const workJobs = pgTable("work_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().unique().references(() => serviceBookings.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, accepted, in_progress, completed
  priority: varchar("priority", { length: 10 }).default("normal").notNull(), // low, normal, high, urgent
  partsNeeded: text("parts_needed").array(), // Array of part names
  estimateUrl: varchar("estimate_url", { length: 500 }), // URL to estimate document
  invoiceUrl: varchar("invoice_url", { length: 500 }), // URL to invoice document
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_work_jobs_booking_id").on(table.bookingId),
  index("idx_work_jobs_mechanic_id").on(table.mechanicId),
  index("idx_work_jobs_status").on(table.status),
  index("idx_work_jobs_priority").on(table.priority),
]);

export const workJobsRelations = relations(workJobs, ({ one }) => ({
  booking: one(serviceBookings, {
    fields: [workJobs.bookingId],
    references: [serviceBookings.id],
  }),
  mechanic: one(mechanics, {
    fields: [workJobs.mechanicId],
    references: [mechanics.id],
  }),
}));

export const insertWorkJobSchema = createInsertSchema(workJobs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export type InsertWorkJob = z.infer<typeof insertWorkJobSchema>;
export type WorkJob = typeof workJobs.$inferSelect;

// Unified Bookings table - consolidates all mechanic service bookings
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  serviceNeeded: varchar("service_needed", { length: 200 }).notNull(),
  additionalDetails: text("additional_details"),
  preferredDate: timestamp("preferred_date"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_bookings_mechanic_id").on(table.mechanicId),
  index("idx_bookings_user_id").on(table.userId),
  index("idx_bookings_vehicle_id").on(table.vehicleId),
  index("idx_bookings_status").on(table.status),
]);

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  mechanic: one(mechanics, { fields: [bookings.mechanicId], references: [mechanics.id] }),
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  vehicle: one(vehicles, { fields: [bookings.vehicleId], references: [vehicles.id] }),
  scheduledEvents: many(scheduledMaintenanceEvents),
}));

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Scheduled Maintenance Events table - calendar events linked to bookings
export const scheduledMaintenanceEvents = pgTable("scheduled_maintenance_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").references(() => mechanics.id, { onDelete: "set null" }),
  serviceTitle: varchar("service_title", { length: 200 }).notNull(),
  mechanicShopName: varchar("mechanic_shop_name", { length: 200 }),
  shopAddress: text("shop_address"),
  notes: text("notes"),
  scheduledStartTime: timestamp("scheduled_start_time").notNull(),
  scheduledEndTime: timestamp("scheduled_end_time"),
  status: varchar("status", { length: 20 }).default("tentative").notNull(), // tentative, confirmed, completed, cancelled
  reminder24hAt: timestamp("reminder_24h_at"),
  reminder2hAt: timestamp("reminder_2h_at"),
  reminder24hSent: integer("reminder_24h_sent").default(0).notNull(),
  reminder2hSent: integer("reminder_2h_sent").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_scheduled_events_booking_id").on(table.bookingId),
  index("idx_scheduled_events_user_id").on(table.userId),
  index("idx_scheduled_events_vehicle_id").on(table.vehicleId),
  index("idx_scheduled_events_status").on(table.status),
  index("idx_scheduled_events_scheduled_time").on(table.scheduledStartTime),
]);

export const scheduledMaintenanceEventsRelations = relations(scheduledMaintenanceEvents, ({ one }) => ({
  booking: one(bookings, { fields: [scheduledMaintenanceEvents.bookingId], references: [bookings.id] }),
  user: one(users, { fields: [scheduledMaintenanceEvents.userId], references: [users.id] }),
  vehicle: one(vehicles, { fields: [scheduledMaintenanceEvents.vehicleId], references: [vehicles.id] }),
  mechanic: one(mechanics, { fields: [scheduledMaintenanceEvents.mechanicId], references: [mechanics.id] }),
}));

export const insertScheduledMaintenanceEventSchema = createInsertSchema(scheduledMaintenanceEvents).omit({
  id: true,
  reminder24hSent: true,
  reminder2hSent: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertScheduledMaintenanceEvent = z.infer<typeof insertScheduledMaintenanceEventSchema>;
export type ScheduledMaintenanceEvent = typeof scheduledMaintenanceEvents.$inferSelect;

// Chat Conversations table - tracks chat threads between users and mechanics
export const chatConversations = pgTable("chat_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mechanicId: varchar("mechanic_id").notNull().references(() => mechanics.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  bookingId: varchar("booking_id").references(() => bookings.id, { onDelete: "set null" }),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_chat_conversations_mechanic_id").on(table.mechanicId),
  index("idx_chat_conversations_user_id").on(table.userId),
  index("idx_chat_conversations_last_message").on(table.lastMessageAt),
]);

export const chatConversationsRelations = relations(chatConversations, ({ one, many }) => ({
  mechanic: one(mechanics, { fields: [chatConversations.mechanicId], references: [mechanics.id] }),
  user: one(users, { fields: [chatConversations.userId], references: [users.id] }),
  booking: one(bookings, { fields: [chatConversations.bookingId], references: [bookings.id] }),
  messages: many(chatMessages),
}));

// Chat Messages table - individual messages in conversations
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isRead: integer("is_read").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_chat_messages_conversation_id").on(table.conversationId),
  index("idx_chat_messages_sender_id").on(table.senderId),
  index("idx_chat_messages_created_at").on(table.createdAt),
]);

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  conversation: one(chatConversations, { fields: [chatMessages.conversationId], references: [chatConversations.id] }),
  sender: one(users, { fields: [chatMessages.senderId], references: [users.id] }),
}));

export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  lastMessageAt: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  isRead: true,
  createdAt: true,
});

export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
