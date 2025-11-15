// Storage layer following javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  vehicles,
  maintenanceRecords,
  type User,
  type UpsertUser,
  type Vehicle,
  type InsertVehicle,
  type MaintenanceRecord,
  type InsertMaintenanceRecord,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Vehicle operations
  getVehicles(userId: string): Promise<Vehicle[]>;
  getVehicle(id: string): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle>;
  deleteVehicle(id: string): Promise<void>;

  // Maintenance record operations
  getMaintenanceRecords(userId: string, vehicleId?: string): Promise<MaintenanceRecord[]>;
  getRecentMaintenanceRecords(userId: string, limit?: number): Promise<MaintenanceRecord[]>;
  getMaintenanceRecord(id: string): Promise<MaintenanceRecord | undefined>;
  createMaintenanceRecord(record: InsertMaintenanceRecord): Promise<MaintenanceRecord>;
  updateMaintenanceRecord(id: string, record: Partial<InsertMaintenanceRecord>): Promise<MaintenanceRecord>;
  deleteMaintenanceRecord(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Vehicle operations
  async getVehicles(userId: string): Promise<Vehicle[]> {
    return await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.userId, userId))
      .orderBy(desc(vehicles.createdAt));
  }

  async getVehicle(id: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.id, id));
    return vehicle;
  }

  async createVehicle(vehicleData: InsertVehicle): Promise<Vehicle> {
    const [vehicle] = await db
      .insert(vehicles)
      .values(vehicleData)
      .returning();
    return vehicle;
  }

  async updateVehicle(id: string, vehicleData: Partial<InsertVehicle>): Promise<Vehicle> {
    const [vehicle] = await db
      .update(vehicles)
      .set({
        ...vehicleData,
        updatedAt: new Date(),
      })
      .where(eq(vehicles.id, id))
      .returning();
    return vehicle;
  }

  async deleteVehicle(id: string): Promise<void> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  // Maintenance record operations
  async getMaintenanceRecords(userId: string, vehicleId?: string): Promise<MaintenanceRecord[]> {
    if (vehicleId) {
      return await db
        .select()
        .from(maintenanceRecords)
        .where(
          and(
            eq(maintenanceRecords.userId, userId),
            eq(maintenanceRecords.vehicleId, vehicleId)
          )
        )
        .orderBy(desc(maintenanceRecords.date));
    }
    return await db
      .select()
      .from(maintenanceRecords)
      .where(eq(maintenanceRecords.userId, userId))
      .orderBy(desc(maintenanceRecords.date));
  }

  async getRecentMaintenanceRecords(userId: string, limit: number = 5): Promise<MaintenanceRecord[]> {
    return await db
      .select()
      .from(maintenanceRecords)
      .where(eq(maintenanceRecords.userId, userId))
      .orderBy(desc(maintenanceRecords.date))
      .limit(limit);
  }

  async getMaintenanceRecord(id: string): Promise<MaintenanceRecord | undefined> {
    const [record] = await db
      .select()
      .from(maintenanceRecords)
      .where(eq(maintenanceRecords.id, id));
    return record;
  }

  async createMaintenanceRecord(recordData: InsertMaintenanceRecord): Promise<MaintenanceRecord> {
    const [record] = await db
      .insert(maintenanceRecords)
      .values(recordData)
      .returning();
    return record;
  }

  async updateMaintenanceRecord(id: string, recordData: Partial<InsertMaintenanceRecord>): Promise<MaintenanceRecord> {
    const [record] = await db
      .update(maintenanceRecords)
      .set({
        ...recordData,
        updatedAt: new Date(),
      })
      .where(eq(maintenanceRecords.id, id))
      .returning();
    return record;
  }

  async deleteMaintenanceRecord(id: string): Promise<void> {
    await db.delete(maintenanceRecords).where(eq(maintenanceRecords.id, id));
  }
}

export const storage = new DatabaseStorage();
