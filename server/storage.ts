// Storage layer following javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  vehicles,
  maintenanceRecords,
  vehicleMileageLogs,
  maintenanceTemplates,
  aiChatMessages,
  aiInsights,
  carComponents,
  userVizos,
  vizoLikes,
  vizoComments,
  vizoCommentLikes,
  userFollows,
  predictiveMaintenancePredictions,
  systemHealthScores,
  maintenanceForecasts,
  predictiveAnalytics,
  mechanics,
  vehicleDocuments,
  aiFeedback,
  userPreferences,
  serviceBookings,
  mechanicMessages,
  workJobs,
  bookings,
  type User,
  type UpsertUser,
  type Vehicle,
  type InsertVehicle,
  type MaintenanceRecord,
  type InsertMaintenanceRecord,
  type VehicleMileageLog,
  type InsertVehicleMileageLog,
  type MaintenanceTemplate,
  type InsertMaintenanceTemplate,
  type AiChatMessage,
  type InsertAiChatMessage,
  type AiInsight,
  type InsertAiInsight,
  type CarComponent,
  type InsertCarComponent,
  type UserVizo,
  type InsertUserVizo,
  type VizoLike,
  type InsertVizoLike,
  type VizoComment,
  type InsertVizoComment,
  type VizoCommentLike,
  type InsertVizoCommentLike,
  type UserFollow,
  type InsertUserFollow,
  type PredictiveMaintenancePrediction,
  type InsertPredictiveMaintenancePrediction,
  type SystemHealthScore,
  type InsertSystemHealthScore,
  type MaintenanceForecast,
  type InsertMaintenanceForecast,
  type PredictiveAnalytics,
  type InsertPredictiveAnalytics,
  type Mechanics,
  type InsertMechanics,
  type VehicleDocument,
  type InsertVehicleDocument,
  type AiFeedback,
  type InsertAiFeedback,
  type UserPreferences,
  type InsertUserPreferences,
  type ServiceBooking,
  type InsertServiceBooking,
  type MechanicMessage,
  type InsertMechanicMessage,
  type WorkJob,
  type InsertWorkJob,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql as drizzleSql, sql, count, gte, not, asc } from "drizzle-orm";
import { getTableColumns } from "drizzle-orm";

// Type for UserVizo with aggregated comment count and user info from API
export type UserVizoWithCounts = UserVizo & { 
  commentCount: number;
  userName: string;
  userProfileImage: string | null;
};

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<UpsertUser>): Promise<User>;
  updateUserLocation(userId: string, location: {
    latitude?: string;
    longitude?: string;
    locationName?: string;
    zipCode?: string;
  }): Promise<User>;

  // Vehicle operations
  getVehicles(userId: string): Promise<Vehicle[]>;
  getVehicle(id: string): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle>;
  deleteVehicle(id: string): Promise<void>;
  getAllUniqueMakesModels(): Promise<Array<{ make: string; model: string; years: number[]; count: number }>>;
  getVehiclesByMakeModel(make: string, model?: string): Promise<Vehicle[]>;

  // Vehicle document operations
  getVehicleDocuments(vehicleId: string): Promise<VehicleDocument[]>;
  createVehicleDocument(doc: InsertVehicleDocument & { userId: string }): Promise<VehicleDocument>;
  deleteVehicleDocument(id: string): Promise<void>;

  // Maintenance record operations
  getMaintenanceRecords(userId: string, vehicleId?: string): Promise<MaintenanceRecord[]>;
  getRecentMaintenanceRecords(userId: string, limit?: number): Promise<MaintenanceRecord[]>;
  getMaintenanceRecord(id: string): Promise<MaintenanceRecord | undefined>;
  createMaintenanceRecord(record: InsertMaintenanceRecord): Promise<MaintenanceRecord>;
  updateMaintenanceRecord(id: string, record: Partial<InsertMaintenanceRecord>): Promise<MaintenanceRecord>;
  deleteMaintenanceRecord(id: string): Promise<void>;

  // Vehicle mileage log operations
  getMileageLogs(vehicleId: string, userId: string): Promise<VehicleMileageLog[]>;
  createMileageLog(vehicleId: string, mileage: number, userId: string): Promise<VehicleMileageLog>;
  updateVehicleMileage(vehicleId: string, mileage: number, userId: string): Promise<Vehicle>;

  // Maintenance template operations
  getMaintenanceTemplates(userId: string): Promise<MaintenanceTemplate[]>;
  getMaintenanceTemplate(id: string): Promise<MaintenanceTemplate | undefined>;
  createMaintenanceTemplate(template: InsertMaintenanceTemplate & { userId: string }): Promise<MaintenanceTemplate>;
  updateMaintenanceTemplate(id: string, template: Partial<InsertMaintenanceTemplate>): Promise<MaintenanceTemplate>;
  deleteMaintenanceTemplate(id: string): Promise<void>;

  // AI chat message operations
  getAiChatMessages(userId: string, limit?: number): Promise<AiChatMessage[]>;
  createAiChatMessage(message: InsertAiChatMessage, userId: string): Promise<AiChatMessage>;
  clearAiChatHistory(userId: string): Promise<void>;
  
  // AI feedback operations
  createAiFeedback(feedback: InsertAiFeedback & { userId: string }): Promise<AiFeedback>;
  getAiFeedback(userId: string): Promise<AiFeedback[]>;

  // AI insight operations
  getAiInsights(userId: string, insightType?: string): Promise<AiInsight[]>;
  getVehicleMileageLogs(vehicleId: string): Promise<VehicleMileageLog[]>;
  createAiInsight(insight: InsertAiInsight, userId: string): Promise<AiInsight>;
  deleteExpiredInsights(): Promise<void>;

  // Car component operations
  getCarComponents(make: string, model: string, year: number): Promise<CarComponent[]>;
  getAllSystemCarComponents(): Promise<CarComponent[]>;
  createCarComponent(component: InsertCarComponent): Promise<CarComponent>;

  // User vizos operations
  getUserVizos(): Promise<UserVizoWithCounts[]>;
  getUserVizosByUserId(userId: string): Promise<UserVizoWithCounts[]>;
  getUserVizo(id: string): Promise<UserVizo | undefined>;
  createUserVizo(vizo: InsertUserVizo & { userId: string }): Promise<UserVizo>;
  deleteUserVizo(id: string): Promise<void>;
  
  // Vizo likes operations
  toggleVizoLike(vizoId: string, userId: string): Promise<{ liked: boolean; likeCount: number }>;
  getUserVizoLikes(userId: string): Promise<string[]>; // Returns array of vizo IDs
  incrementVizoViewCount(vizoId: string): Promise<void>;
  
  // Vizo comments operations
  getVizoComments(vizoId: string): Promise<Array<VizoComment & { userName: string; userAvatar: string | null; likeCount: number; replies?: Array<VizoComment & { userName: string; userAvatar: string | null; likeCount: number }> }>>;
  createVizoComment(comment: InsertVizoComment & { userId: string; parentCommentId?: string }): Promise<VizoComment>;
  deleteVizoComment(id: string): Promise<void>;
  
  // Vizo comment likes operations
  toggleCommentLike(commentId: string, userId: string): Promise<{ liked: boolean; likeCount: number }>;
  getUserCommentLikes(userId: string, vizoId: string): Promise<string[]>; // Returns array of comment IDs
  
  // User follows operations
  followUser(followerId: string, followingId: string): Promise<UserFollow>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  getFollowing(userId: string): Promise<Array<User & { followedAt: Date }>>;
  getFollowers(userId: string): Promise<Array<User & { followedAt: Date }>>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowCounts(userId: string): Promise<{ followersCount: number; followingCount: number }>;

  // Predictive maintenance predictions operations
  getPredictiveMaintenancePredictions(vehicleId: string): Promise<PredictiveMaintenancePrediction[]>;
  createPredictiveMaintenancePrediction(prediction: InsertPredictiveMaintenancePrediction, userId: string): Promise<PredictiveMaintenancePrediction>;
  updatePredictiveMaintenancePredictions(vehicleId: string, predictions: Array<InsertPredictiveMaintenancePrediction>, userId: string): Promise<PredictiveMaintenancePrediction[]>;
  deleteExpiredPredictions(): Promise<void>;

  // System health scores operations
  getSystemHealthScores(vehicleId: string): Promise<SystemHealthScore[]>;
  upsertSystemHealthScore(score: InsertSystemHealthScore, userId: string): Promise<SystemHealthScore>;
  updateSystemHealthScores(vehicleId: string, scores: Array<InsertSystemHealthScore>, userId: string): Promise<SystemHealthScore[]>;

  // Maintenance forecasts operations
  getMaintenanceForecasts(vehicleId: string): Promise<MaintenanceForecast[]>;
  createMaintenanceForecast(forecast: InsertMaintenanceForecast, userId: string): Promise<MaintenanceForecast>;
  updateMaintenanceForecasts(vehicleId: string, forecasts: Array<InsertMaintenanceForecast>, userId: string): Promise<MaintenanceForecast[]>;

  // Predictive analytics operations
  getPredictiveAnalytics(vehicleId: string): Promise<PredictiveAnalytics | undefined>;
  upsertPredictiveAnalytics(analytics: InsertPredictiveAnalytics, userId: string): Promise<PredictiveAnalytics>;

  // Mechanics operations
  getMechanics(): Promise<Mechanics[]>;
  getMechanic(id: string): Promise<Mechanics | undefined>;
  getServiceMechanic(id: string): Promise<Mechanics | undefined>;
  getMechanicsByLocation(latitude: string, longitude: string, radiusMiles?: number): Promise<Mechanics[]>;
  getMechanicsByServices(services: string[]): Promise<Mechanics[]>;
  createMechanic(mechanic: InsertMechanics & { userId: string }): Promise<Mechanics>;
  updateMechanic(id: string, mechanic: Partial<Mechanics>): Promise<Mechanics>;
  deleteMechanic(id: string): Promise<void>;
  getMechanicsByUserId(userId: string): Promise<Mechanics[]>;
  getFeaturedMechanics(limit?: number): Promise<Mechanics[]>;
  updateMechanicSubscription(id: string, subscription: any): Promise<Mechanics>;
  getMechanicsRevenue(startDate?: Date, endDate?: Date): Promise<Array<{ tier: string; count: number; revenue: number }>>;

  // LEVEL 5: User preference operations
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  createUserPreferences(userId: string): Promise<UserPreferences>;
  updateUserPreferences(userId: string, action: string): Promise<UserPreferences>;

  // Vizo recommendation engine operations
  trackVideoWatch(userId: string, videoId: string, watchData: any): Promise<void>;
  getOrCreateVideoStats(videoId: string): Promise<any>;
  updateVideoStats(videoId: string, stats: any): Promise<void>;
  getUserInterests(userId: string): Promise<any[]>;
  updateUserInterest(userId: string, tag: string, weight: number): Promise<void>;
  getFeedVideos(userId: string, limit?: number): Promise<any[]>;

  // Scheduled maintenance events operations
  createScheduledEventForBooking(data: {
    bookingId: string;
    userId: string;
    vehicleId: string;
    mechanicId: string;
    serviceTitle: string;
    mechanicShopName?: string;
    shopAddress?: string;
    notes?: string;
    scheduledStartTime: Date;
    scheduledEndTime?: Date;
    status?: string;
  }): Promise<any>;
  getScheduledEventsByUser(userId: string): Promise<any[]>;
  getScheduledEventsByVehicle(vehicleId: string): Promise<any[]>;
  getScheduledEventByBookingId(bookingId: string): Promise<any | null>;
  updateScheduledEventStatus(eventId: string, status: string): Promise<any>;
  updateScheduledEventTiming(eventId: string, startTime: Date, endTime?: Date): Promise<any>;
  deleteScheduledEventByBooking(bookingId: string): Promise<void>;
  getUpcomingScheduledEvents(userId: string): Promise<any[]>;

  // Chat operations
  getOrCreateConversation(userId: string, mechanicId: string, bookingId?: string): Promise<any>;
  getConversationsByUser(userId: string, type: "mechanic"): Promise<any[]>;
  getConversationMessages(conversationId: string): Promise<any[]>;
  sendMessage(conversationId: string, senderId: string, content: string): Promise<any>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  getUnreadCount(userId: string, type: "mechanic"): Promise<number>;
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
        target: users.email,
        set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          profileImage: userData.profileImage,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserLocation(userId: string, location: {
    latitude?: string;
    longitude?: string;
    locationName?: string;
    zipCode?: string;
  }): Promise<User> {
    // Atomic coordinate updates: if either lat or lon is missing, clear BOTH
    // This prevents partial coordinate updates that would break mechanics search
    const hasLat = location.latitude !== undefined;
    const hasLon = location.longitude !== undefined;
    
    // Build update object conditionally
    const updateData: {
      preferredLatitude?: string | null;
      preferredLongitude?: string | null;
      preferredLocationName?: string;
      preferredZipCode?: string;
      updatedAt: Date;
    } = {
      updatedAt: new Date(),
    };
    
    // Handle coordinates atomically
    if (hasLat && hasLon) {
      // Both present - update both
      updateData.preferredLatitude = location.latitude!;
      updateData.preferredLongitude = location.longitude!;
    } else if (hasLat || hasLon) {
      // Only one present - clear both (atomic update)
      updateData.preferredLatitude = null;
      updateData.preferredLongitude = null;
    }
    // If neither present, don't include coordinates in update (leave unchanged)
    
    // Update other fields if provided
    if (location.locationName !== undefined) {
      updateData.preferredLocationName = location.locationName;
    }
    if (location.zipCode !== undefined) {
      updateData.preferredZipCode = location.zipCode;
    }
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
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
      .values([vehicleData])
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

  // Vehicle document operations
  async getVehicleDocuments(vehicleId: string): Promise<VehicleDocument[]> {
    return await db
      .select()
      .from(vehicleDocuments)
      .where(eq(vehicleDocuments.vehicleId, vehicleId))
      .orderBy(desc(vehicleDocuments.uploadedAt));
  }

  async createVehicleDocument(doc: InsertVehicleDocument & { userId: string }): Promise<VehicleDocument> {
    const [document] = await db
      .insert(vehicleDocuments)
      .values(doc)
      .returning();
    return document;
  }

  async deleteVehicleDocument(id: string): Promise<void> {
    await db.delete(vehicleDocuments).where(eq(vehicleDocuments.id, id));
  }

  async getAllUniqueMakesModels(): Promise<Array<{ make: string; model: string; years: number[]; count: number }>> {
    const allVehicles = await db.select().from(vehicles);
    
    const makeModelMap = new Map<string, { years: Set<number>; users: Set<string> }>();
    
    allVehicles.forEach(vehicle => {
      const key = `${vehicle.make}|${vehicle.model}`;
      if (!makeModelMap.has(key)) {
        makeModelMap.set(key, { years: new Set(), users: new Set() });
      }
      const entry = makeModelMap.get(key)!;
      entry.years.add(vehicle.year);
      entry.users.add(vehicle.userId);
    });
    
    return Array.from(makeModelMap.entries()).map(([key, data]) => {
      const [make, model] = key.split('|');
      return {
        make,
        model,
        years: Array.from(data.years).sort((a, b) => a - b),
        count: data.users.size,
      };
    }).sort((a, b) => b.count - a.count);
  }

  async getVehiclesByMakeModel(make: string, model?: string): Promise<Vehicle[]> {
    if (model) {
      return await db
        .select()
        .from(vehicles)
        .where(
          and(
            eq(vehicles.make, make),
            eq(vehicles.model, model)
          )
        )
        .orderBy(desc(vehicles.year));
    }
    return await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.make, make))
      .orderBy(desc(vehicles.year));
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
      .values([recordData])
      .returning();
    return record;
  }

  async updateMaintenanceRecord(id: string, recordData: Partial<InsertMaintenanceRecord>): Promise<MaintenanceRecord> {
    // Convert string dates to Date objects
    const updateData: any = {
      ...recordData,
      updatedAt: new Date(),
    };
    
    if (updateData.date && typeof updateData.date === 'string') {
      updateData.date = new Date(updateData.date);
    }
    
    const [record] = await db
      .update(maintenanceRecords)
      .set(updateData)
      .where(eq(maintenanceRecords.id, id))
      .returning();
    return record;
  }

  async deleteMaintenanceRecord(id: string): Promise<void> {
    await db.delete(maintenanceRecords).where(eq(maintenanceRecords.id, id));
  }

  // Vehicle mileage log operations
  async getMileageLogs(vehicleId: string, userId: string): Promise<VehicleMileageLog[]> {
    return await db
      .select()
      .from(vehicleMileageLogs)
      .where(
        and(
          eq(vehicleMileageLogs.vehicleId, vehicleId),
          eq(vehicleMileageLogs.userId, userId)
        )
      )
      .orderBy(desc(vehicleMileageLogs.recordedAt));
  }

  async createMileageLog(vehicleId: string, mileage: number, userId: string): Promise<VehicleMileageLog> {
    const [log] = await db
      .insert(vehicleMileageLogs)
      .values({
        vehicleId,
        mileage,
        userId,
      })
      .returning();
    return log;
  }

  async updateVehicleMileage(vehicleId: string, mileage: number, userId: string): Promise<Vehicle> {
    // Verify vehicle ownership before updating
    const existingVehicle = await this.getVehicle(vehicleId);
    if (!existingVehicle || existingVehicle.userId !== userId) {
      throw new Error("Vehicle not found or access denied");
    }

    // Log the mileage update first
    await this.createMileageLog(vehicleId, mileage, userId);

    // Update the vehicle's current mileage
    const updateData: Partial<typeof vehicles.$inferInsert> = {
      currentMileage: mileage,
    };

    const [vehicle] = await db
      .update(vehicles)
      .set(updateData)
      .where(and(eq(vehicles.id, vehicleId), eq(vehicles.userId, userId)))
      .returning();

    return vehicle;
  }

  // Maintenance template operations
  async getMaintenanceTemplates(userId: string): Promise<MaintenanceTemplate[]> {
    return await db
      .select()
      .from(maintenanceTemplates)
      .where(
        or(
          eq(maintenanceTemplates.userId, userId),
          eq(maintenanceTemplates.isSystem, 1)
        )
      )
      .orderBy(desc(maintenanceTemplates.createdAt));
  }

  async getMaintenanceTemplate(id: string): Promise<MaintenanceTemplate | undefined> {
    const [template] = await db
      .select()
      .from(maintenanceTemplates)
      .where(eq(maintenanceTemplates.id, id));
    return template;
  }

  async createMaintenanceTemplate(templateData: InsertMaintenanceTemplate & { userId: string }): Promise<MaintenanceTemplate> {
    const [template] = await db
      .insert(maintenanceTemplates)
      .values(templateData)
      .returning();
    return template;
  }

  async updateMaintenanceTemplate(id: string, templateData: Partial<InsertMaintenanceTemplate>): Promise<MaintenanceTemplate> {
    const [template] = await db
      .update(maintenanceTemplates)
      .set({ ...templateData, updatedAt: new Date() })
      .where(eq(maintenanceTemplates.id, id))
      .returning();
    return template;
  }

  async deleteMaintenanceTemplate(id: string): Promise<void> {
    await db.delete(maintenanceTemplates).where(eq(maintenanceTemplates.id, id));
  }

  // AI chat message operations
  async getAiChatMessages(userId: string, limit: number = 50): Promise<AiChatMessage[]> {
    const messages = await db
      .select()
      .from(aiChatMessages)
      .where(eq(aiChatMessages.userId, userId))
      .orderBy(desc(aiChatMessages.createdAt))
      .limit(limit);
    return messages.reverse(); // Return in chronological order
  }

  async createAiChatMessage(messageData: InsertAiChatMessage, userId: string): Promise<AiChatMessage> {
    const [message] = await db
      .insert(aiChatMessages)
      .values({
        ...messageData,
        userId,
      })
      .returning();
    return message;
  }

  async clearAiChatHistory(userId: string): Promise<void> {
    await db
      .delete(aiChatMessages)
      .where(eq(aiChatMessages.userId, userId));
  }

  // AI insight operations
  async getAiInsights(userId: string, insightType?: string): Promise<AiInsight[]> {
    const conditions = insightType
      ? and(
          eq(aiInsights.userId, userId),
          eq(aiInsights.insightType, insightType)
        )
      : eq(aiInsights.userId, userId);

    return await db
      .select()
      .from(aiInsights)
      .where(conditions)
      .orderBy(desc(aiInsights.createdAt));
  }

  async getVehicleMileageLogs(vehicleId: string): Promise<VehicleMileageLog[]> {
    return await db
      .select()
      .from(vehicleMileageLogs)
      .where(eq(vehicleMileageLogs.vehicleId, vehicleId))
      .orderBy(desc(vehicleMileageLogs.recordedAt));
  }

  async createAiInsight(insightData: InsertAiInsight, userId: string): Promise<AiInsight> {
    const [insight] = await db
      .insert(aiInsights)
      .values({
        ...insightData,
        userId,
      })
      .returning();
    return insight;
  }

  async deleteExpiredInsights(): Promise<void> {
    const now = new Date();
    await db
      .delete(aiInsights)
      .where(and(
        eq(aiInsights.expiresAt, now), // This should be a comparison, not equality
      ));
  }

  // Car component operations
  async getCarComponents(make: string, model: string, year: number): Promise<CarComponent[]> {
    return await db
      .select()
      .from(carComponents)
      .where(
        and(
          eq(carComponents.make, make),
          eq(carComponents.model, model),
          eq(carComponents.year, year)
        )
      );
  }

  async getAllSystemCarComponents(): Promise<CarComponent[]> {
    return await db
      .select()
      .from(carComponents);
  }

  async createCarComponent(componentData: InsertCarComponent): Promise<CarComponent> {
    const [component] = await db
      .insert(carComponents)
      .values(componentData)
      .returning();
    return component;
  }

  // User vizos operations
  async getUserVizos(): Promise<UserVizoWithCounts[]> {
    const results = await db
      .select({
        ...getTableColumns(userVizos),
        commentCount: sql<number>`CAST(COUNT(DISTINCT ${vizoComments.id}) AS INTEGER)`,
        userName: sql<string>`COALESCE(${users.firstName} || ' ' || ${users.lastName}, ${users.email}, 'User')`,
        userProfileImage: users.profileImage,
        // Vehicle data for car-centric clips
        vehicleYear: vehicles.year,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        vehicleType: vehicles.vehicleType,
        currentMileage: vehicles.currentMileage,
      })
      .from(userVizos)
      .leftJoin(vizoComments, eq(userVizos.id, vizoComments.vizoId))
      .leftJoin(users, eq(userVizos.userId, users.id))
      .leftJoin(vehicles, eq(userVizos.vehicleId, vehicles.id))
      .where(eq(userVizos.isPublic, 1))
      .groupBy(userVizos.id, users.firstName, users.lastName, users.email, users.profileImage, vehicles.id)
      .orderBy(desc(userVizos.createdAt));
    
    return results as UserVizoWithCounts[];
  }

  async getUserVizosByUserId(userId: string): Promise<UserVizoWithCounts[]> {
    const results = await db
      .select({
        ...getTableColumns(userVizos),
        commentCount: sql<number>`CAST(COUNT(DISTINCT ${vizoComments.id}) AS INTEGER)`,
        userName: sql<string>`COALESCE(${users.firstName} || ' ' || ${users.lastName}, ${users.email}, 'User')`,
        userProfileImage: users.profileImage,
        // Vehicle data for car-centric clips
        vehicleYear: vehicles.year,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        vehicleType: vehicles.vehicleType,
        currentMileage: vehicles.currentMileage,
      })
      .from(userVizos)
      .leftJoin(vizoComments, eq(userVizos.id, vizoComments.vizoId))
      .leftJoin(users, eq(userVizos.userId, users.id))
      .leftJoin(vehicles, eq(userVizos.vehicleId, vehicles.id))
      .where(eq(userVizos.userId, userId))
      .groupBy(userVizos.id, users.firstName, users.lastName, users.email, users.profileImage, vehicles.id)
      .orderBy(desc(userVizos.createdAt));
    
    return results as UserVizoWithCounts[];
  }

  async getUserVizo(id: string): Promise<UserVizo | undefined> {
    const [vizo] = await db
      .select()
      .from(userVizos)
      .where(eq(userVizos.id, id));
    return vizo;
  }

  async createUserVizo(vizoData: InsertUserVizo & { userId: string }): Promise<UserVizo> {
    const [vizo] = await db
      .insert(userVizos)
      .values(vizoData)
      .returning();
    return vizo;
  }

  async deleteUserVizo(id: string): Promise<void> {
    await db.delete(userVizos).where(eq(userVizos.id, id));
  }

  // Vizo likes operations
  async toggleVizoLike(vizoId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    // Check if user already liked this vizo
    const [existingLike] = await db
      .select()
      .from(vizoLikes)
      .where(and(eq(vizoLikes.vizoId, vizoId), eq(vizoLikes.userId, userId)));

    if (existingLike) {
      // Unlike: remove the like
      await db.delete(vizoLikes).where(eq(vizoLikes.id, existingLike.id));
      
      // Decrement like count
      await db
        .update(userVizos)
        .set({ likeCount: drizzleSql`${userVizos.likeCount} - 1` })
        .where(eq(userVizos.id, vizoId));
      
      const [vizo] = await db.select().from(userVizos).where(eq(userVizos.id, vizoId));
      return { liked: false, likeCount: vizo?.likeCount || 0 };
    } else {
      // Like: add the like
      await db.insert(vizoLikes).values({ vizoId, userId });
      
      // Increment like count
      await db
        .update(userVizos)
        .set({ likeCount: drizzleSql`${userVizos.likeCount} + 1` })
        .where(eq(userVizos.id, vizoId));
      
      const [vizo] = await db.select().from(userVizos).where(eq(userVizos.id, vizoId));
      return { liked: true, likeCount: vizo?.likeCount || 0 };
    }
  }

  async getUserVizoLikes(userId: string): Promise<string[]> {
    const likes = await db
      .select({ vizoId: vizoLikes.vizoId })
      .from(vizoLikes)
      .where(eq(vizoLikes.userId, userId));
    return likes.map(like => like.vizoId);
  }

  async incrementVizoViewCount(vizoId: string): Promise<void> {
    await db
      .update(userVizos)
      .set({ viewCount: drizzleSql`${userVizos.viewCount} + 1` })
      .where(eq(userVizos.id, vizoId));
  }

  // Vizo comments operations
  async getVizoComments(vizoId: string): Promise<Array<VizoComment & { userName: string; userAvatar: string | null; likeCount: number; replies?: Array<VizoComment & { userName: string; userAvatar: string | null; likeCount: number }> }>> {
    const comments = await db
      .select({
        id: vizoComments.id,
        vizoId: vizoComments.vizoId,
        userId: vizoComments.userId,
        parentCommentId: vizoComments.parentCommentId,
        text: vizoComments.text,
        createdAt: vizoComments.createdAt,
        firstName: users.firstName,
        lastName: users.lastName,
        userAvatar: users.profileImage,
        likeCount: count(vizoCommentLikes.id).as('likeCount'),
      })
      .from(vizoComments)
      .leftJoin(users, eq(vizoComments.userId, users.id))
      .leftJoin(vizoCommentLikes, eq(vizoComments.id, vizoCommentLikes.commentId))
      .where(eq(vizoComments.vizoId, vizoId))
      .groupBy(vizoComments.id, vizoComments.vizoId, vizoComments.userId, vizoComments.parentCommentId, vizoComments.text, vizoComments.createdAt, users.firstName, users.lastName, users.profileImage)
      .orderBy(desc(vizoComments.createdAt));
    
    // Map comments to proper structure
    const mappedComments = comments.map(c => ({
      id: c.id,
      vizoId: c.vizoId,
      userId: c.userId,
      parentCommentId: c.parentCommentId,
      text: c.text,
      createdAt: c.createdAt,
      userName: c.firstName && c.lastName ? `${c.firstName} ${c.lastName}` : c.firstName || 'Anonymous',
      userAvatar: c.userAvatar || null,
      likeCount: Number(c.likeCount) || 0,
    }));

    // Organize comments into threaded structure
    const parentComments = mappedComments.filter(c => !c.parentCommentId);
    const replyComments = mappedComments.filter(c => c.parentCommentId);
    
    // Attach replies to their parent comments - always include replies array (empty if no replies)
    return parentComments.map(parent => ({
      ...parent,
      replies: replyComments
        .filter(reply => reply.parentCommentId === parent.id)
        .sort((a, b) => (a.createdAt && b.createdAt) ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() : 0) // Sort replies oldest first - filter().sort() always returns array
    }));
  }

  async createVizoComment(commentData: InsertVizoComment & { userId: string; parentCommentId?: string }): Promise<VizoComment> {
    const [comment] = await db
      .insert(vizoComments)
      .values(commentData)
      .returning();
    return comment;
  }

  async deleteVizoComment(id: string): Promise<void> {
    await db.delete(vizoComments).where(eq(vizoComments.id, id));
  }

  // Vizo comment likes operations
  async toggleCommentLike(commentId: string, userId: string): Promise<{ liked: boolean; likeCount: number }> {
    // Check if already liked
    const [existingLike] = await db
      .select()
      .from(vizoCommentLikes)
      .where(and(
        eq(vizoCommentLikes.commentId, commentId),
        eq(vizoCommentLikes.userId, userId)
      ));

    if (existingLike) {
      // Unlike - remove the like
      await db
        .delete(vizoCommentLikes)
        .where(and(
          eq(vizoCommentLikes.commentId, commentId),
          eq(vizoCommentLikes.userId, userId)
        ));
      
      // Get updated like count
      const [likeCountResult] = await db
        .select({ count: count() })
        .from(vizoCommentLikes)
        .where(eq(vizoCommentLikes.commentId, commentId));
      
      return { liked: false, likeCount: Number(likeCountResult?.count) || 0 };
    } else {
      // Like - add a new like
      await db.insert(vizoCommentLikes).values({ commentId, userId });
      
      // Get updated like count
      const [likeCountResult] = await db
        .select({ count: count() })
        .from(vizoCommentLikes)
        .where(eq(vizoCommentLikes.commentId, commentId));
      
      return { liked: true, likeCount: Number(likeCountResult?.count) || 0 };
    }
  }

  async getUserCommentLikes(userId: string, vizoId: string): Promise<string[]> {
    const likes = await db
      .select({ commentId: vizoCommentLikes.commentId })
      .from(vizoCommentLikes)
      .innerJoin(vizoComments, eq(vizoCommentLikes.commentId, vizoComments.id))
      .where(and(
        eq(vizoCommentLikes.userId, userId),
        eq(vizoComments.vizoId, vizoId)
      ));
    return likes.map(like => like.commentId);
  }

  // User follows operations
  async followUser(followerId: string, followingId: string): Promise<UserFollow> {
    // Check if already following
    const [existing] = await db
      .select()
      .from(userFollows)
      .where(and(
        eq(userFollows.followerId, followerId),
        eq(userFollows.followingId, followingId)
      ));
    
    if (existing) {
      return existing;
    }
    
    // Create new follow relationship
    const [follow] = await db
      .insert(userFollows)
      .values({ followerId, followingId })
      .returning();
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(userFollows)
      .where(and(
        eq(userFollows.followerId, followerId),
        eq(userFollows.followingId, followingId)
      ));
  }

  async getFollowing(userId: string): Promise<Array<User & { followedAt: Date }>> {
    const following = await db
      .select({
        ...getTableColumns(users),
        followedAt: userFollows.createdAt,
      })
      .from(userFollows)
      .innerJoin(users, eq(userFollows.followingId, users.id))
      .where(eq(userFollows.followerId, userId))
      .orderBy(desc(userFollows.createdAt));
    
    return following.map(f => ({
      ...f,
      followedAt: f.followedAt || new Date(),
    }));
  }

  async getFollowers(userId: string): Promise<Array<User & { followedAt: Date }>> {
    const followers = await db
      .select({
        ...getTableColumns(users),
        followedAt: userFollows.createdAt,
      })
      .from(userFollows)
      .innerJoin(users, eq(userFollows.followerId, users.id))
      .where(eq(userFollows.followingId, userId))
      .orderBy(desc(userFollows.createdAt));
    
    return followers.map(f => ({
      ...f,
      followedAt: f.followedAt || new Date(),
    }));
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db
      .select()
      .from(userFollows)
      .where(and(
        eq(userFollows.followerId, followerId),
        eq(userFollows.followingId, followingId)
      ));
    return !!follow;
  }

  async getFollowCounts(userId: string): Promise<{ followersCount: number; followingCount: number }> {
    const [followersResult] = await db
      .select({ count: count() })
      .from(userFollows)
      .where(eq(userFollows.followingId, userId));
    
    const [followingResult] = await db
      .select({ count: count() })
      .from(userFollows)
      .where(eq(userFollows.followerId, userId));
    
    return {
      followersCount: followersResult?.count || 0,
      followingCount: followingResult?.count || 0,
    };
  }

  // Predictive maintenance predictions operations
  async getPredictiveMaintenancePredictions(vehicleId: string): Promise<PredictiveMaintenancePrediction[]> {
    const predictions = await db
      .select()
      .from(predictiveMaintenancePredictions)
      .where(eq(predictiveMaintenancePredictions.vehicleId, vehicleId))
      .orderBy(desc(predictiveMaintenancePredictions.failureRiskPercent));
    return predictions;
  }

  async createPredictiveMaintenancePrediction(prediction: InsertPredictiveMaintenancePrediction, userId: string): Promise<PredictiveMaintenancePrediction> {
    const [newPrediction] = await db
      .insert(predictiveMaintenancePredictions)
      .values({ ...prediction, userId })
      .returning();
    return newPrediction;
  }

  async updatePredictiveMaintenancePredictions(vehicleId: string, predictions: Array<InsertPredictiveMaintenancePrediction>, userId: string): Promise<PredictiveMaintenancePrediction[]> {
    await db.delete(predictiveMaintenancePredictions).where(eq(predictiveMaintenancePredictions.vehicleId, vehicleId));
    
    if (predictions.length === 0) {
      return [];
    }
    
    const newPredictions = await db
      .insert(predictiveMaintenancePredictions)
      .values(predictions.map(p => ({ ...p, userId })))
      .returning();
    return newPredictions;
  }

  async deleteExpiredPredictions(): Promise<void> {
    await db
      .delete(predictiveMaintenancePredictions)
      .where(drizzleSql`${predictiveMaintenancePredictions.expiresAt} < NOW()`);
  }

  // System health scores operations
  async getSystemHealthScores(vehicleId: string): Promise<SystemHealthScore[]> {
    const scores = await db
      .select()
      .from(systemHealthScores)
      .where(eq(systemHealthScores.vehicleId, vehicleId))
      .orderBy(systemHealthScores.systemName);
    return scores;
  }

  async upsertSystemHealthScore(score: InsertSystemHealthScore, userId: string): Promise<SystemHealthScore> {
    const [upsertedScore] = await db
      .insert(systemHealthScores)
      .values({ ...score, userId })
      .onConflictDoUpdate({
        target: [systemHealthScores.vehicleId, systemHealthScores.systemName],
        set: {
          healthScore: score.healthScore,
          baseline: score.baseline,
          issues: score.issues,
          recommendations: score.recommendations,
          lastAssessedAt: new Date(),
          expiresAt: score.expiresAt,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedScore;
  }

  async updateSystemHealthScores(vehicleId: string, scores: Array<InsertSystemHealthScore>, userId: string): Promise<SystemHealthScore[]> {
    const updatedScores: SystemHealthScore[] = [];
    for (const score of scores) {
      const updated = await this.upsertSystemHealthScore(score, userId);
      updatedScores.push(updated);
    }
    return updatedScores;
  }

  // Maintenance forecasts operations
  async getMaintenanceForecasts(vehicleId: string): Promise<MaintenanceForecast[]> {
    const forecasts = await db
      .select()
      .from(maintenanceForecasts)
      .where(eq(maintenanceForecasts.vehicleId, vehicleId))
      .orderBy(maintenanceForecasts.forecastMileage);
    return forecasts;
  }

  async createMaintenanceForecast(forecast: InsertMaintenanceForecast, userId: string): Promise<MaintenanceForecast> {
    const [newForecast] = await db
      .insert(maintenanceForecasts)
      .values({ ...forecast, userId })
      .returning();
    return newForecast;
  }

  async updateMaintenanceForecasts(vehicleId: string, forecasts: Array<InsertMaintenanceForecast>, userId: string): Promise<MaintenanceForecast[]> {
    await db.delete(maintenanceForecasts).where(eq(maintenanceForecasts.vehicleId, vehicleId));
    
    if (forecasts.length === 0) {
      return [];
    }
    
    const newForecasts = await db
      .insert(maintenanceForecasts)
      .values(forecasts.map(f => ({ ...f, userId })))
      .returning();
    return newForecasts;
  }

  // Predictive analytics operations
  async getPredictiveAnalytics(vehicleId: string): Promise<PredictiveAnalytics | undefined> {
    const [analytics] = await db
      .select()
      .from(predictiveAnalytics)
      .where(eq(predictiveAnalytics.vehicleId, vehicleId));
    return analytics;
  }

  async upsertPredictiveAnalytics(analytics: InsertPredictiveAnalytics, userId: string): Promise<PredictiveAnalytics> {
    const [upsertedAnalytics] = await db
      .insert(predictiveAnalytics)
      .values({ ...analytics, userId })
      .onConflictDoUpdate({
        target: predictiveAnalytics.vehicleId,
        set: {
          drivingBehaviorAnalysis: analytics.drivingBehaviorAnalysis,
          wearPatterns: analytics.wearPatterns,
          fuelEfficiencyTrends: analytics.fuelEfficiencyTrends,
          knownWeakPoints: analytics.knownWeakPoints,
          anomaliesDetected: analytics.anomaliesDetected,
          recommendedActions: analytics.recommendedActions,
          summaryInsight: analytics.summaryInsight,
          performanceFlags: analytics.performanceFlags,
          expiresAt: analytics.expiresAt,
          updatedAt: new Date(),
        },
      })
      .returning();
    return upsertedAnalytics;
  }

  // Mechanics operations
  async getMechanics(): Promise<Mechanics[]> {
    return await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.status, "active"))
      .orderBy(
        // Sort by: premium > pro > free, then by rating
        sql`CASE WHEN subscription_tier = 'premium' THEN 0 
                WHEN subscription_tier = 'pro' THEN 1 
                ELSE 2 END`,
        desc(mechanics.rating),
        desc(mechanics.views)
      );
  }

  async getMechanic(id: string): Promise<Mechanics | undefined> {
    const [mechanic] = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.id, id));
    return mechanic;
  }

  async getMechanicByUserId(userId: string): Promise<Mechanics | undefined> {
    const [mechanic] = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.userId, userId));
    return mechanic;
  }

  async getMechanicsByLocation(latitude: string, longitude: string, radiusMiles: number = 25): Promise<Mechanics[]> {
    // Simplified distance calculation: return mechanics within radius
    // In production, use PostGIS for accurate distance queries
    const allMechanics = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.status, "active"));
    
    return allMechanics.filter(m => {
      if (!m.latitude || !m.longitude) return false;
      const lat1 = parseFloat(latitude);
      const lon1 = parseFloat(longitude);
      const lat2 = parseFloat(m.latitude);
      const lon2 = parseFloat(m.longitude);
      
      const R = 3959; // Earth's radius in miles
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      const distance = R * c;
      return distance <= radiusMiles;
    }).sort((a, b) => parseFloat(b.rating || "0") - parseFloat(a.rating || "0"));
  }

  async getMechanicsByServices(services: string[]): Promise<Mechanics[]> {
    const allMechanics = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.status, "active"));
    
    return allMechanics.filter(m =>
      m.services.some(s => services.some(req => s.toLowerCase().includes(req.toLowerCase())))
    ).sort((a, b) => parseFloat(b.rating || "0") - parseFloat(a.rating || "0"));
  }

  async createMechanic(mechanicData: InsertMechanics & { userId: string }): Promise<Mechanics> {
    const [mechanic] = await db
      .insert(mechanics)
      .values(mechanicData as any)
      .returning();
    return mechanic;
  }

  async updateMechanic(id: string, mechanicData: Partial<Mechanics>): Promise<Mechanics> {
    const [mechanic] = await db
      .update(mechanics)
      .set({
        ...mechanicData,
        updatedAt: new Date(),
      })
      .where(eq(mechanics.id, id))
      .returning();
    return mechanic;
  }

  async deleteMechanic(id: string): Promise<void> {
    await db.delete(mechanics).where(eq(mechanics.id, id));
  }

  async getMechanicsByUserId(userId: string): Promise<Mechanics[]> {
    return await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.userId, userId))
      .orderBy(desc(mechanics.createdAt));
  }

  async getFeaturedMechanics(limit: number = 10): Promise<Mechanics[]> {
    return await db
      .select()
      .from(mechanics)
      .where(and(
        eq(mechanics.isVerified, 1),
        or(
          eq(mechanics.subscriptionTier, "pro"),
          eq(mechanics.subscriptionTier, "premium")
        )
      ))
      .orderBy(desc(mechanics.rating))
      .limit(limit);
  }

  async getServiceMechanic(id: string): Promise<Mechanics | undefined> {
    const [mechanic] = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.id, id));
    return mechanic;
  }

  async updateMechanicSubscription(id: string, subscription: any): Promise<Mechanics> {
    const updateData: any = {
      subscriptionTier: subscription.subscriptionTier,
      updatedAt: new Date(),
    };
    
    if (subscription.subscriptionTier === "pro" || subscription.subscriptionTier === "premium") {
      updateData.leadNotificationsEnabled = 1;
      updateData.messagingPriority = 1;
      updateData.subscribedAt = new Date();
      updateData.subscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    } else if (subscription.subscriptionTier === "free") {
      updateData.leadNotificationsEnabled = 0;
      updateData.messagingPriority = 0;
      updateData.subscriptionExpiresAt = null;
    }

    const [mechanic] = await db
      .update(mechanics)
      .set(updateData)
      .where(eq(mechanics.id, id))
      .returning();
    return mechanic;
  }

  async getMechanicsRevenue(startDate?: Date, endDate?: Date): Promise<Array<{ tier: string; count: number; revenue: number }>> {
    const allMechanics = await db.select().from(mechanics);
    
    const revenue: Record<string, { count: number; revenue: number }> = {
      free: { count: 0, revenue: 0 },
      pro: { count: 0, revenue: 0 },
      premium: { count: 0, revenue: 0 },
    };
    
    allMechanics.forEach(m => {
      if (revenue[m.subscriptionTier]) {
        revenue[m.subscriptionTier].count += 1;
        revenue[m.subscriptionTier].revenue += (m.totalRevenue || 0);
      }
    });
    
    return Object.entries(revenue).map(([tier, data]) => ({
      tier,
      ...data,
    }));
  }

  // AI Feedback operations
  async createAiFeedback(feedback: InsertAiFeedback & { userId: string }): Promise<AiFeedback> {
    const [record] = await db
      .insert(aiFeedback)
      .values(feedback)
      .returning();
    return record;
  }

  async getAiFeedback(userId: string): Promise<AiFeedback[]> {
    return await db
      .select()
      .from(aiFeedback)
      .where(eq(aiFeedback.userId, userId))
      .orderBy(desc(aiFeedback.createdAt));
  }

  // LEVEL 5: User preference operations
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const [prefs] = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId));
    return prefs;
  }

  async createUserPreferences(userId: string): Promise<UserPreferences> {
    const [prefs] = await db
      .insert(userPreferences)
      .values({
        userId,
        maintenanceStyle: "balanced",
        actionBiasCreateReminder: 50,
        actionBiasScheduleService: 60,
        actionBiasOrderParts: 30,
        actionBiasViewHistory: 20,
        costSensitivity: "midrange",
        communicationStyle: "neutral",
        riskTolerance: "medium",
      })
      .returning();
    return prefs;
  }

  async updateUserPreferences(userId: string, updates: Partial<UserPreferences>): Promise<UserPreferences> {
    const [prefs] = await db
      .update(userPreferences)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(userPreferences.userId, userId))
      .returning();
    return prefs;
  }

  // Vizo recommendation engine operations
  async trackVideoWatch(userId: string, videoId: string, watchData: any): Promise<void> {
    const { userVideoStats, videoStats } = await import("@shared/schema");
    
    // Upsert user video stats
    await db
      .insert(userVideoStats)
      .values({
        userId,
        videoId,
        ...watchData,
      })
      .onConflictDoUpdate({
        target: [userVideoStats.userId, userVideoStats.videoId],
        set: watchData,
      });
  }

  async getOrCreateVideoStats(videoId: string): Promise<any> {
    const { videoStats } = await import("@shared/schema");
    const [stats] = await db.select().from(videoStats).where(eq(videoStats.videoId, videoId));
    
    if (stats) return stats;
    
    const [newStats] = await db
      .insert(videoStats)
      .values({
        videoId,
        avgWatchRatio: 0,
        likeCount: 0,
        commentCount: 0,
        shareCount: 0,
        followCount: 0,
        skipCount: 0,
        totalViews: 0,
        score: 0,
        promotionStage: 0,
      })
      .returning();
    
    return newStats;
  }

  async updateVideoStats(videoId: string, stats: any): Promise<void> {
    const { videoStats } = await import("@shared/schema");
    
    await db
      .update(videoStats)
      .set({
        ...stats,
        updatedAt: new Date(),
      })
      .where(eq(videoStats.videoId, videoId));
  }

  async getUserInterests(userId: string): Promise<any[]> {
    const { userInterests } = await import("@shared/schema");
    return await db
      .select()
      .from(userInterests)
      .where(eq(userInterests.userId, userId))
      .orderBy(desc(userInterests.weight));
  }

  async updateUserInterest(userId: string, tag: string, weight: number): Promise<void> {
    const { userInterests } = await import("@shared/schema");
    
    await db
      .insert(userInterests)
      .values({
        userId,
        tag,
        weight: Math.round(weight),
      })
      .onConflictDoUpdate({
        target: [userInterests.userId, userInterests.tag],
        set: { weight: Math.round(weight), updatedAt: new Date() },
      });
  }

  async getFeedVideos(userId: string, limit: number = 30): Promise<any[]> {
    const { userVizos, videoStats } = await import("@shared/schema");
    
    // Get public videos with stats
    const videos = await db
      .select({
        vizo: userVizos,
        stats: videoStats,
      })
      .from(userVizos)
      .leftJoin(videoStats, eq(userVizos.id, videoStats.videoId))
      .where(eq(userVizos.isPublic, 1))
      .limit(limit)
      .orderBy(desc(videoStats.score));
    
    return videos.map(v => ({
      ...v.vizo,
      stats: v.stats,
    }));
  }

  async createServiceRequest(data: any): Promise<any> {
    const { serviceRequests } = await import("@shared/schema");
    const [serviceRequest] = await db
      .insert(serviceRequests)
      .values({
        userId: data.userId,
        mechanicId: data.mechanicId,
        vehicleId: data.vehicleId,
        serviceType: data.serviceType,
        description: data.description || "",
        requestedDate: data.requestedDate,
        status: "pending",
      })
      .returning();
    return serviceRequest;
  }

  async getServiceRequestsByMechanic(mechanicId: string): Promise<any[]> {
    const { serviceRequests } = await import("@shared/schema");
    const requests = await db
      .select()
      .from(serviceRequests)
      .where(eq(serviceRequests.mechanicId, mechanicId))
      .orderBy(desc(serviceRequests.createdAt));
    
    // Enrich with user and vehicle data
    const enriched = await Promise.all(
      requests.map(async (req: any) => ({
        ...req,
        user: await this.getUser(req.userId),
        vehicle: await this.getVehicle(req.vehicleId),
      }))
    );
    return enriched;
  }

  async updateServiceRequest(id: string, data: any): Promise<any> {
    const { serviceRequests } = await import("@shared/schema");
    const [updated] = await db
      .update(serviceRequests)
      .set({
        status: data.status,
        updatedAt: new Date(),
      })
      .where(eq(serviceRequests.id, id))
      .returning();
    return updated;
  }

  async createBooking(data: any): Promise<any> {
    const { bookings } = await import("@shared/schema");
    const [booking] = await db
      .insert(bookings)
      .values({
        userId: data.userId,
        mechanicId: data.mechanicId,
        vehicleId: data.vehicleId,
        serviceNeeded: data.serviceNeeded,
        additionalDetails: data.additionalDetails || "",
        preferredDate: data.preferredDate,
        status: "pending",
      })
      .returning();
    return booking;
  }

  // Unified booking query with SQL JOINs - returns complete booking data
  // Always includes mechanic, user, and vehicle data to prevent "Mechanic not found" errors
  async getBookingsByMechanic(mechanicId: string): Promise<any[]> {
    const { bookings, mechanics, users, vehicles } = await import("@shared/schema");
    
    const results = await db
      .select({
        booking: bookings,
        mechanic: mechanics,
        user: users,
        vehicle: vehicles,
      })
      .from(bookings)
      .leftJoin(mechanics, eq(bookings.mechanicId, mechanics.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
      .where(eq(bookings.mechanicId, mechanicId))
      .orderBy(desc(bookings.createdAt));
    
    // Transform to flattened structure for frontend compatibility
    return results.map((row) => ({
      id: row.booking.id,
      mechanicId: row.booking.mechanicId,
      userId: row.booking.userId,
      vehicleId: row.booking.vehicleId,
      serviceType: row.booking.serviceNeeded,
      serviceNeeded: row.booking.serviceNeeded,
      description: row.booking.additionalDetails,
      additionalDetails: row.booking.additionalDetails,
      requestedDate: row.booking.preferredDate,
      preferredDate: row.booking.preferredDate,
      status: row.booking.status,
      createdAt: row.booking.createdAt,
      updatedAt: row.booking.updatedAt,
      // Always include mechanic data (prevents "Mechanic not found")
      mechanic: row.mechanic ? {
        id: row.mechanic.id,
        businessName: row.mechanic.businessName,
        address: row.mechanic.address,
        phone: row.mechanic.phone,
        rating: row.mechanic.rating,
        services: row.mechanic.services,
      } : null,
      // Include user data
      user: row.user ? {
        id: row.user.id,
        firstName: row.user.firstName,
        lastName: row.user.lastName,
        email: row.user.email,
        profileImage: row.user.profileImage,
      } : null,
      // Include vehicle data
      vehicle: row.vehicle ? {
        id: row.vehicle.id,
        make: row.vehicle.make,
        model: row.vehicle.model,
        year: row.vehicle.year,
        vehicleType: row.vehicle.vehicleType,
        currentMileage: row.vehicle.currentMileage,
      } : null,
    }));
  }

  // Alias for unified bookings - same implementation
  async getUnifiedBookingsByMechanic(mechanicId: string): Promise<any[]> {
    return this.getBookingsByMechanic(mechanicId);
  }
  
  // Get a single booking by ID
  async getBookingById(bookingId: string): Promise<any | null> {
    const { bookings } = await import("@shared/schema");
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, bookingId));
    return booking || null;
  }
  
  // Update booking status
  async updateBookingStatus(bookingId: string, status: string): Promise<any> {
    const { bookings } = await import("@shared/schema");
    const [updated] = await db
      .update(bookings)
      .set({ 
        status,
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, bookingId))
      .returning();
    return updated;
  }

  // Get messages for a mechanic by their mechanic ID
  async getMechanicMessages(mechanicId: string): Promise<any[]> {
    const { mechanicMessages, mechanics, users, bookings, vehicles } = await import("@shared/schema");
    
    // Get messages with proper joins through bookings to mechanic data
    const messages = await db
      .select({
        msg: mechanicMessages,
        booking: bookings,
        mechanic: mechanics,
        customer: users,
        vehicle: vehicles,
      })
      .from(mechanicMessages)
      .leftJoin(bookings, eq(mechanicMessages.bookingId, bookings.id))
      .leftJoin(mechanics, eq(bookings.mechanicId, mechanics.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .leftJoin(vehicles, eq(bookings.vehicleId, vehicles.id))
      .where(eq(bookings.mechanicId, mechanicId))
      .orderBy(desc(mechanicMessages.createdAt));
    
    return messages.map(row => ({
      id: row.msg.id,
      bookingId: row.msg.bookingId,
      senderId: row.msg.senderId,
      receiverId: row.msg.receiverId,
      content: row.msg.content,
      attachmentUrl: row.msg.attachmentUrl,
      attachmentType: row.msg.attachmentType,
      isRead: row.msg.isRead,
      createdAt: row.msg.createdAt,
      mechanic: row.mechanic ? {
        id: row.mechanic.id,
        businessName: row.mechanic.businessName,
        logoUrl: row.mechanic.logoUrl,
        phone: row.mechanic.phone,
      } : null,
      customer: row.customer ? {
        id: row.customer.id,
        firstName: row.customer.firstName,
        lastName: row.customer.lastName,
        profileImage: row.customer.profileImage,
      } : null,
      vehicle: row.vehicle ? {
        id: row.vehicle.id,
        make: row.vehicle.make,
        model: row.vehicle.model,
        year: row.vehicle.year,
        nickname: row.vehicle.nickname,
      } : null,
    }));
  }

  // Chat System - Get or create conversation between user and mechanic
  async getOrCreateConversation(userId: string, mechanicId: string, bookingId?: string): Promise<any> {
    const { chatConversations, mechanics, users } = await import("@shared/schema");
    
    // Check if conversation already exists
    const existing = await db
      .select()
      .from(chatConversations)
      .where(and(
        eq(chatConversations.userId, userId),
        eq(chatConversations.mechanicId, mechanicId)
      ))
      .limit(1);
    
    if (existing.length > 0) {
      return existing[0];
    }
    
    // Create new conversation
    const [conversation] = await db
      .insert(chatConversations)
      .values({
        userId,
        mechanicId,
        bookingId: bookingId || null,
      })
      .returning();
    
    return conversation;
  }

  // Get all conversations for a user
  async getUserConversations(userId: string): Promise<any[]> {
    const { chatConversations, chatMessages, mechanics, users } = await import("@shared/schema");
    
    const conversations = await db
      .select({
        conversation: chatConversations,
        mechanic: mechanics,
      })
      .from(chatConversations)
      .leftJoin(mechanics, eq(chatConversations.mechanicId, mechanics.id))
      .where(eq(chatConversations.userId, userId))
      .orderBy(desc(chatConversations.lastMessageAt));
    
    // Get unread count for each conversation
    const result = await Promise.all(conversations.map(async (row) => {
      const unreadCount = await db
        .select({ count: count() })
        .from(chatMessages)
        .where(and(
          eq(chatMessages.conversationId, row.conversation.id),
          eq(chatMessages.isRead, 0),
          sql`${chatMessages.senderId} != ${userId}`
        ));
      
      return {
        ...row.conversation,
        mechanic: row.mechanic,
        unreadCount: unreadCount[0]?.count || 0,
      };
    }));
    
    return result;
  }

  // Get all conversations for a mechanic
  async getMechanicConversations(mechanicId: string): Promise<any[]> {
    const { chatConversations, chatMessages, mechanics, users } = await import("@shared/schema");
    
    // First get the mechanic's userId
    const [mechanic] = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.id, mechanicId));
    
    if (!mechanic) return [];
    
    const conversations = await db
      .select({
        conversation: chatConversations,
        user: users,
      })
      .from(chatConversations)
      .leftJoin(users, eq(chatConversations.userId, users.id))
      .where(eq(chatConversations.mechanicId, mechanicId))
      .orderBy(desc(chatConversations.lastMessageAt));
    
    // Get unread count for each conversation
    const result = await Promise.all(conversations.map(async (row) => {
      const unreadCount = await db
        .select({ count: count() })
        .from(chatMessages)
        .where(and(
          eq(chatMessages.conversationId, row.conversation.id),
          eq(chatMessages.isRead, 0),
          sql`${chatMessages.senderId} != ${mechanic.userId}`
        ));
      
      return {
        ...row.conversation,
        user: row.user ? {
          id: row.user.id,
          firstName: row.user.firstName,
          lastName: row.user.lastName,
          profileImage: row.user.profileImage,
        } : null,
        unreadCount: unreadCount[0]?.count || 0,
      };
    }));
    
    return result;
  }

  // Get messages for a conversation
  async getConversationMessages(conversationId: string): Promise<any[]> {
    const { chatMessages, users } = await import("@shared/schema");
    
    const messages = await db
      .select({
        message: chatMessages,
        sender: users,
      })
      .from(chatMessages)
      .leftJoin(users, eq(chatMessages.senderId, users.id))
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(chatMessages.createdAt);
    
    return messages.map(row => ({
      ...row.message,
      sender: row.sender ? {
        id: row.sender.id,
        firstName: row.sender.firstName,
        lastName: row.sender.lastName,
        profileImage: row.sender.profileImage,
      } : null,
    }));
  }

  // Send a chat message
  async sendChatMessage(conversationId: string, senderId: string, content: string): Promise<any> {
    const { chatMessages, chatConversations } = await import("@shared/schema");
    
    // Insert the message
    const [message] = await db
      .insert(chatMessages)
      .values({
        conversationId,
        senderId,
        content,
      })
      .returning();
    
    // Update conversation's lastMessageAt
    await db
      .update(chatConversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(chatConversations.id, conversationId));
    
    return message;
  }

  // Mark messages as read
  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    const { chatMessages } = await import("@shared/schema");
    
    await db
      .update(chatMessages)
      .set({ isRead: 1 })
      .where(and(
        eq(chatMessages.conversationId, conversationId),
        sql`${chatMessages.senderId} != ${userId}`
      ));
  }

  // Get conversation by ID with full details
  async getConversation(conversationId: string): Promise<any | null> {
    const { chatConversations, mechanics, users } = await import("@shared/schema");
    
    const result = await db
      .select({
        conversation: chatConversations,
        mechanic: mechanics,
        user: users,
      })
      .from(chatConversations)
      .leftJoin(mechanics, eq(chatConversations.mechanicId, mechanics.id))
      .leftJoin(users, eq(chatConversations.userId, users.id))
      .where(eq(chatConversations.id, conversationId))
      .limit(1);
    
    if (result.length === 0) return null;
    
    const row = result[0];
    return {
      ...row.conversation,
      mechanic: row.mechanic,
      user: row.user ? {
        id: row.user.id,
        firstName: row.user.firstName,
        lastName: row.user.lastName,
        profileImage: row.user.profileImage,
      } : null,
    };
  }

  // Get unread message count for a user
  async getUserUnreadCount(userId: string): Promise<number> {
    const { chatConversations, chatMessages } = await import("@shared/schema");
    
    const result = await db
      .select({ count: count() })
      .from(chatMessages)
      .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(and(
        eq(chatConversations.userId, userId),
        eq(chatMessages.isRead, 0),
        sql`${chatMessages.senderId} != ${userId}`
      ));
    
    return result[0]?.count || 0;
  }

  // Get unread message count for a mechanic
  async getMechanicUnreadCount(mechanicId: string): Promise<number> {
    const { chatConversations, chatMessages, mechanics } = await import("@shared/schema");
    
    // Get mechanic's userId
    const [mechanic] = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.id, mechanicId));
    
    if (!mechanic) return 0;
    
    const result = await db
      .select({ count: count() })
      .from(chatMessages)
      .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(and(
        eq(chatConversations.mechanicId, mechanicId),
        eq(chatMessages.isRead, 0),
        sql`${chatMessages.senderId} != ${mechanic.userId}`
      ));
    
    return result[0]?.count || 0;
  }

  // Recalculate and store Smart Analytics + Market Value for vehicle
  async recalculateVehicleAnalytics(userId: string, vehicleId: string): Promise<void> {
    try {
      const vehicle = await this.getVehicle(vehicleId);
      if (!vehicle) return;
      if (vehicle.userId !== userId) return;

      // Generate Smart Analytics
      const smart = await this.generateSmartAnalytics(vehicle);

      // Generate Market Value
      const valuation = await this.estimateMarketValue(vehicle);

      // Upsert into predictiveAnalytics table
      await this.upsertPredictiveAnalytics({
        vehicleId: vehicle.id,
        summaryInsight: smart.summary,
        drivingBehaviorAnalysis: smart.drivingBehavior,
        fuelEfficiencyTrends: smart.efficiencyTrend,
        anomaliesDetected: smart.anomaliesDetected,
        recommendedActions: smart.recommendedAction,
        performanceFlags: `Risk: ${smart.riskScore}/100, Fraud: ${smart.fraudStatus}`,
        knownWeakPoints: `Recalls: ${smart.recallsCount}`,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      }, userId);

      console.log(`✓ Recalculated analytics for vehicle ${vehicleId}`);
    } catch (error) {
      console.error(`❌ Failed to recalculate analytics for ${vehicleId}:`, error);
    }
  }

  // Generate Smart Analytics for vehicle
  async generateSmartAnalytics(vehicle: any) {
    const currentYear = new Date().getFullYear();
    const age = currentYear - vehicle.year;
    const mileage = vehicle.currentMileage ?? 0;

    // Simple "health" heuristics
    const milesPerYear = age > 0 ? mileage / age : mileage;

    let summary: string;
    if (milesPerYear < 10000 && mileage < 120000) summary = "Excellent";
    else if (milesPerYear < 14000 && mileage < 180000) summary = "Good";
    else if (milesPerYear < 18000) summary = "Fair";
    else summary = "At Risk";

    const drivingBehavior =
      milesPerYear > 15000 ? "Aggressive" :
      milesPerYear > 12000 ? "Moderate" : "Safe";

    const efficiencyTrend =
      age <= 5 ? "+10%" :
      age <= 10 ? "+3%" :
      "-5%";

    const anomaliesDetected =
      mileage > 200000 ? 2 :
      mileage > 150000 ? 1 : 0;

    const fraudStatus = anomaliesDetected >= 2 ? "Needs Review" : "Clean";

    const recallsCount = 0; // placeholder

    // Risk score 0–100
    let riskScore = 30;
    riskScore += Math.min(age * 2, 20);
    riskScore += Math.min(mileage / 10000 * 3, 30);
    if (anomaliesDetected) riskScore += anomaliesDetected * 10;
    riskScore = Math.max(0, Math.min(100, riskScore));

    // Market value using valuation helper
    const valuation = await this.estimateMarketValue(vehicle);

    return {
      summary,
      drivingBehavior,
      efficiencyTrend,
      anomaliesDetected,
      recommendedAction:
        anomaliesDetected > 0
          ? "Schedule inspection and key maintenance soon"
          : "Maintain regular service intervals to keep vehicle in good condition.",
      fraudStatus,
      recallsCount,
      riskScore,
      marketValueLow: valuation.low,
      marketValueHigh: valuation.high,
    };
  }

  // Vehicle Market Value Estimator - Realistic depreciation curve
  async estimateMarketValue(vehicle: any) {
    const currentYear = new Date().getFullYear();
    const age = currentYear - vehicle.year;

    // Base MSRP estimate for make/model tier
    const brandTiers: any = {
      "acura": 38000,
      "honda": 31000,
      "toyota": 33000,
      "lexus": 42000,
      "bmw": 52000,
      "mercedes": 55000,
      "ford": 30000,
      "chevrolet": 29000,
      "nissan": 30000,
      "kia": 27000,
      "hyundai": 28000,
    };

    const basePrice = brandTiers[vehicle.make.toLowerCase()] || 30000;

    // Depreciation curve:
    // First 5 years = 60% drop, then slows down heavily
    const depreciationTable = [
      0.18, // year 1
      0.15, // year 2
      0.12, // year 3
      0.10, // year 4
      0.08, // year 5
      0.04, // 6-10: slow depreciation
      0.03,
      0.03,
      0.02,
      0.02,
      0.015, // 10+ years: VERY slow depreciation
      0.015,
      0.015,
      0.01,
      0.01,
    ];

    let depreciation = 0;
    for (let i = 0; i < age; i++) {
      const yearly = depreciationTable[i] ?? 0.01;
      depreciation += basePrice * yearly;
    }

    // Mileage penalty (realistic)
    // 0–150k: mild linear
    // 150k–200k: moderate
    // 200k+: heavier penalty
    let mileagePenalty = 0;
    if (vehicle.currentMileage <= 150000) {
      mileagePenalty = vehicle.currentMileage * 0.02; // 2 cents per mile
    } else if (vehicle.currentMileage <= 200000) {
      mileagePenalty = (150000 * 0.02) + ((vehicle.currentMileage - 150000) * 0.03);
    } else {
      mileagePenalty = (150000 * 0.02) + (50000 * 0.03) + ((vehicle.currentMileage - 200000) * 0.05);
    }

    const estimatedValue = Math.max(basePrice - depreciation - mileagePenalty, 1200);

    return {
      low: Math.round(estimatedValue * 0.8),
      high: Math.round(estimatedValue * 1.2),
      estimated: Math.round(estimatedValue),
    };
  }

  // Chat operations implementation
  async getOrCreateConversation(userId: string, mechanicId: string, bookingId?: string): Promise<any> {
    const { chatConversations, mechanics, users } = await import("@shared/schema");
    
    // Try to find existing conversation
    let [existing] = await db
      .select()
      .from(chatConversations)
      .where(and(eq(chatConversations.userId, userId), eq(chatConversations.mechanicId, mechanicId)));
    
    if (existing) {
      const conv = await db.select({
        conversation: chatConversations,
        mechanic: mechanics,
        user: users,
      }).from(chatConversations)
        .leftJoin(mechanics, eq(chatConversations.mechanicId, mechanics.id))
        .leftJoin(users, eq(chatConversations.userId, users.id))
        .where(eq(chatConversations.id, existing.id));
      return conv[0];
    }

    // Create new conversation
    const [newConv] = await db
      .insert(chatConversations)
      .values({ userId, mechanicId, bookingId: bookingId || null })
      .returning();
    
    const conv = await db.select({
      conversation: chatConversations,
      mechanic: mechanics,
      user: users,
    }).from(chatConversations)
      .leftJoin(mechanics, eq(chatConversations.mechanicId, mechanics.id))
      .leftJoin(users, eq(chatConversations.userId, users.id))
      .where(eq(chatConversations.id, newConv.id));
    return conv[0];
  }

  async getConversationsByUser(userId: string, type: "mechanic"): Promise<any[]> {
    const { chatConversations, chatMessages, mechanics, users } = await import("@shared/schema");
    
    const results = await db
      .select({
        conversation: chatConversations,
        mechanic: mechanics,
        user: users,
        lastMessageContent: chatMessages.content,
        messageCount: sql<number>`(SELECT COUNT(*) FROM ${chatMessages} WHERE ${eq(chatMessages.conversationId, chatConversations.id)} AND ${eq(chatMessages.isRead, 0)})`,
      })
      .from(chatConversations)
      .leftJoin(mechanics, eq(chatConversations.mechanicId, mechanics.id))
      .leftJoin(users, eq(chatConversations.userId, users.id))
      .leftJoin(chatMessages, eq(chatConversations.id, chatMessages.conversationId))
      .where(eq(chatConversations.userId, userId))
      .orderBy(desc(chatConversations.lastMessageAt));
    
    const grouped = new Map<string, any>();
    for (const row of results) {
      const id = row.conversation.id;
      if (!grouped.has(id)) {
        grouped.set(id, {
          ...row.conversation,
          mechanic: row.mechanic,
          user: row.user,
          unreadCount: 0,
        });
      }
      if (row.messageCount) {
        grouped.get(id).unreadCount = row.messageCount;
      }
    }
    
    return Array.from(grouped.values());
  }

  async getConversationMessages(conversationId: string): Promise<any[]> {
    const { chatMessages, users, chatConversations } = await import("@shared/schema");
    
    const results = await db
      .select({
        message: chatMessages,
        sender: users,
        conversation: chatConversations,
      })
      .from(chatMessages)
      .leftJoin(users, eq(chatMessages.senderId, users.id))
      .leftJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(asc(chatMessages.createdAt));
    
    return results.map(r => ({
      ...r.message,
      sender: r.sender,
      conversation: r.conversation,
    }));
  }

  async sendMessage(conversationId: string, senderId: string, content: string): Promise<any> {
    const { chatMessages, chatConversations } = await import("@shared/schema");
    
    // Create message
    const [message] = await db
      .insert(chatMessages)
      .values({ conversationId, senderId, content })
      .returning();
    
    // Update conversation lastMessageAt
    await db
      .update(chatConversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(chatConversations.id, conversationId));
    
    return message;
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    const { chatMessages, users } = await import("@shared/schema");
    
    // Get conversation to find the other party
    const { chatConversations } = await import("@shared/schema");
    const [conv] = await db.select().from(chatConversations).where(eq(chatConversations.id, conversationId));
    
    if (!conv) return;
    
    // Mark all messages NOT from this user as read
    await db
      .update(chatMessages)
      .set({ isRead: 1 })
      .where(
        and(
          eq(chatMessages.conversationId, conversationId),
          not(eq(chatMessages.senderId, userId))
        )
      );
  }

  async getUnreadCount(userId: string, type: "mechanic"): Promise<number> {
    const { chatMessages, chatConversations } = await import("@shared/schema");
    
    const result = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(chatMessages)
      .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(
        and(
          eq(chatConversations.userId, userId),
          eq(chatMessages.isRead, 0),
          not(eq(chatMessages.senderId, userId))
        )
      );
    
    return result[0]?.count || 0;
  }

  // Scheduled Maintenance Events Implementation
  async createScheduledEventForBooking(data: {
    bookingId: string;
    userId: string;
    vehicleId: string;
    mechanicId: string;
    serviceTitle: string;
    mechanicShopName?: string;
    shopAddress?: string;
    notes?: string;
    scheduledStartTime: Date;
    scheduledEndTime?: Date;
    status?: string;
  }): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    
    // Calculate reminder times (24h and 2h before appointment)
    const reminder24hAt = new Date(data.scheduledStartTime.getTime() - 24 * 60 * 60 * 1000);
    const reminder2hAt = new Date(data.scheduledStartTime.getTime() - 2 * 60 * 60 * 1000);
    
    const [event] = await db
      .insert(scheduledMaintenanceEvents)
      .values({
        bookingId: data.bookingId,
        userId: data.userId,
        vehicleId: data.vehicleId,
        mechanicId: data.mechanicId,
        serviceTitle: data.serviceTitle,
        mechanicShopName: data.mechanicShopName || null,
        shopAddress: data.shopAddress || null,
        notes: data.notes || null,
        scheduledStartTime: data.scheduledStartTime,
        scheduledEndTime: data.scheduledEndTime || new Date(data.scheduledStartTime.getTime() + 60 * 60 * 1000), // Default 1 hour
        status: data.status || "tentative",
        reminder24hAt,
        reminder2hAt,
      })
      .returning();
    return event;
  }

  async getScheduledEventsByUser(userId: string): Promise<any[]> {
    const { scheduledMaintenanceEvents, vehicles, mechanics, bookings } = await import("@shared/schema");
    
    const results = await db
      .select({
        event: scheduledMaintenanceEvents,
        vehicle: vehicles,
        mechanic: mechanics,
        booking: bookings,
      })
      .from(scheduledMaintenanceEvents)
      .leftJoin(vehicles, eq(scheduledMaintenanceEvents.vehicleId, vehicles.id))
      .leftJoin(mechanics, eq(scheduledMaintenanceEvents.mechanicId, mechanics.id))
      .leftJoin(bookings, eq(scheduledMaintenanceEvents.bookingId, bookings.id))
      .where(eq(scheduledMaintenanceEvents.userId, userId))
      .orderBy(asc(scheduledMaintenanceEvents.scheduledStartTime));
    
    return results.map(row => ({
      ...row.event,
      vehicle: row.vehicle,
      mechanic: row.mechanic,
      booking: row.booking,
    }));
  }

  async getScheduledEventsByVehicle(vehicleId: string): Promise<any[]> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    return await db
      .select()
      .from(scheduledMaintenanceEvents)
      .where(eq(scheduledMaintenanceEvents.vehicleId, vehicleId))
      .orderBy(asc(scheduledMaintenanceEvents.scheduledStartTime));
  }

  async getScheduledEventByBookingId(bookingId: string): Promise<any | null> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    const [event] = await db
      .select()
      .from(scheduledMaintenanceEvents)
      .where(eq(scheduledMaintenanceEvents.bookingId, bookingId));
    return event || null;
  }

  async updateScheduledEventStatus(eventId: string, status: string): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    const [updated] = await db
      .update(scheduledMaintenanceEvents)
      .set({ 
        status,
        updatedAt: new Date(),
      })
      .where(eq(scheduledMaintenanceEvents.id, eventId))
      .returning();
    return updated;
  }

  async updateScheduledEventTiming(eventId: string, startTime: Date, endTime?: Date): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    
    // Recalculate reminder times
    const reminder24hAt = new Date(startTime.getTime() - 24 * 60 * 60 * 1000);
    const reminder2hAt = new Date(startTime.getTime() - 2 * 60 * 60 * 1000);
    
    const [updated] = await db
      .update(scheduledMaintenanceEvents)
      .set({ 
        scheduledStartTime: startTime,
        scheduledEndTime: endTime || new Date(startTime.getTime() + 60 * 60 * 1000),
        reminder24hAt,
        reminder2hAt,
        reminder24hSent: 0, // Reset reminder flags when timing changes
        reminder2hSent: 0,
        updatedAt: new Date(),
      })
      .where(eq(scheduledMaintenanceEvents.id, eventId))
      .returning();
    return updated;
  }

  async deleteScheduledEventByBooking(bookingId: string): Promise<void> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    await db
      .delete(scheduledMaintenanceEvents)
      .where(eq(scheduledMaintenanceEvents.bookingId, bookingId));
  }

  async getUpcomingScheduledEvents(userId: string): Promise<any[]> {
    const { scheduledMaintenanceEvents, vehicles, mechanics, bookings } = await import("@shared/schema");
    
    const now = new Date();
    
    const results = await db
      .select({
        event: scheduledMaintenanceEvents,
        vehicle: vehicles,
        mechanic: mechanics,
        booking: bookings,
      })
      .from(scheduledMaintenanceEvents)
      .leftJoin(vehicles, eq(scheduledMaintenanceEvents.vehicleId, vehicles.id))
      .leftJoin(mechanics, eq(scheduledMaintenanceEvents.mechanicId, mechanics.id))
      .leftJoin(bookings, eq(scheduledMaintenanceEvents.bookingId, bookings.id))
      .where(
        and(
          eq(scheduledMaintenanceEvents.userId, userId),
          gte(scheduledMaintenanceEvents.scheduledStartTime, now),
          not(eq(scheduledMaintenanceEvents.status, "cancelled")),
          not(eq(scheduledMaintenanceEvents.status, "completed"))
        )
      )
      .orderBy(asc(scheduledMaintenanceEvents.scheduledStartTime));
    
    return results.map(row => ({
      ...row.event,
      vehicle: row.vehicle,
      mechanic: row.mechanic,
      booking: row.booking,
    }));
  }
}

export const storage = new DatabaseStorage();
