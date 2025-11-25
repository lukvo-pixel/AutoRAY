// Service Requests table for booking mechanics
import { varchar, pgTable, text, timestamp, integer, index } from "drizzle-orm/pg-core";
import { sql, relations } from "drizzle-orm";
import { users, vehicles, mechanics } from "./schema";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  vehicleId: varchar("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
  mechanicId: varchar("mechanic_id").references(() => mechanics.id, { onDelete: "set null" }),
  serviceType: text("service_type").notNull(), // e.g., "Oil Change", "Brake Service"
  description: text("description"),
  requestedDate: timestamp("requested_date"),
  status: varchar("status", { length: 20 }).default("pending"), // pending, accepted, completed, cancelled
  estimatedCost: integer("estimated_cost"), // in cents
  actualCost: integer("actual_cost"), // in cents
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_service_requests_owner_id").on(table.ownerId),
  index("idx_service_requests_mechanic_id").on(table.mechanicId),
  index("idx_service_requests_vehicle_id").on(table.vehicleId),
  index("idx_service_requests_status").on(table.status),
]);

export const serviceRequestsRelations = relations(serviceRequests, ({ one }) => ({
  owner: one(users, {
    fields: [serviceRequests.ownerId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [serviceRequests.vehicleId],
    references: [vehicles.id],
  }),
  mechanic: one(mechanics, {
    fields: [serviceRequests.mechanicId],
    references: [mechanics.id],
  }),
}));

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({
  id: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  actualCost: true,
  status: true,
}).extend({
  serviceType: z.string().min(1),
  description: z.string().optional(),
  requestedDate: z.string().or(z.date()).optional(),
  estimatedCost: z.number().int().positive().optional(),
});

export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
