// Storage layer for AutoRAY
import {
  users,
  vehicles,
  maintenanceRecords,
  // vehicleMileageLogs, // REMOVED
  maintenanceTemplates,
  userVizos,
  vizoLikes,
  // vizoCommentLikes, // REMOVED
  predictiveMaintenancePredictions,
  systemHealthScores,
  maintenanceForecasts,
  predictiveAnalytics,
  mechanics,
  vehicleDocuments,
  userPreferences,
  serviceBookings,
  mechanicMessages,
  workJobs,
  bookings,
  chatMessages,
  vizoConversations,
  vizoMessages,
  userFollows,
  friendRequests,
  sellerProfiles,
  servicePricing,
  dismissedMaintenance,
  vehicleSpecs,
  notifications,
  savedReels,
  vehicleBrowsingHistory,
  aiMessages,
  PREDEFINED_SERVICES,
  SERVICE_CATEGORIES,
  PREDEFINED_SERVICE_ITEMS,
  type User,
  type UpsertUser,
  type Vehicle,
  type InsertVehicle,
  type MaintenanceRecord,
  type InsertMaintenanceRecord,
  // type VehicleMileageLog, // REMOVED
  // type InsertVehicleMileageLog, // REMOVED
  type MaintenanceTemplate,
  type InsertMaintenanceTemplate,
  type FriendRequest,
  type InsertFriendRequest,
  // type AiChatMessage, // REMOVED
  // type InsertAiChatMessage, // REMOVED
  // type AiInsight, // REMOVED
  // type InsertAiInsight, // REMOVED
  // type CarComponent, // REMOVED
  // type InsertCarComponent, // REMOVED
  type UserVizo,
  type InsertUserVizo,
  type VizoLike,
  // type InsertVizoLike, // REMOVED
  // type VizoComment, // REMOVED
  // type InsertVizoComment, // REMOVED
  // type VizoCommentLike, // REMOVED
  // type InsertVizoCommentLike, // REMOVED
  // type UserFollow, // REMOVED
  // type InsertUserFollow, // REMOVED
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
  // type AiFeedback, // REMOVED
  // type InsertAiFeedback, // REMOVED
  type UserPreferences,
  type InsertUserPreferences,
  type ServiceBooking,
  type InsertServiceBooking,
  type MechanicMessage,
  type InsertMechanicMessage,
  type WorkJob,
  type InsertWorkJob,
  type VizoConversation,
  type SellerProfile,
  type InsertSellerProfile,
  type DismissedMaintenance,
  type InsertDismissedMaintenance,
  type VehicleSpecs,
  type InsertVehicleSpecs,
  type Notification,
  type InsertNotification,
  type SavedReel,
  type InsertSavedReel,
  type VehicleBrowsingHistory,
  type InsertVehicleBrowsingHistory,
  vehicleValuations,
  type VehicleValuation,
  type InsertVehicleValuation,
  // EvoSync L4 Intelligence tables
  userAiProfiles,
  vehicleAiProfiles,
  aiAlerts,
  maintenancePredictions,
  type UserAiProfile,
  type InsertUserAiProfile,
  type VehicleAiProfile,
  type InsertVehicleAiProfile,
  type AiAlert,
  type InsertAiAlert,
  type MaintenancePrediction,
  type InsertMaintenancePrediction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql as drizzleSql, sql, count, gte, not, asc } from "drizzle-orm";
import { getTableColumns } from "drizzle-orm";

// Type for UserVizo with aggregated comment count and user info from API
export interface UserVizoWithAggregates extends UserVizo {
  commentCount: number;
  user?: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImage: string | null;
    username: string | null;
    isVerified: number;
  };
}

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, data: Partial<UpsertUser>): Promise<User>;
  updateUserLocation(
    userId: string,
    location: {
      latitude?: string;
      longitude?: string;
      locationName?: string;
      zipCode?: string;
    }
  ): Promise<User>;
  searchUsers(query: string, limit: number): Promise<User[]>;
  getUsersByIds(ids: string[]): Promise<User[]>;
  getAllUsers(): Promise<User[]>;

  // Vehicle operations
  getVehicles(userId: string): Promise<Vehicle[]>;
  getAllVehicles(): Promise<Vehicle[]>;
  getVehicleById(vehicleId: string): Promise<Vehicle | undefined>;
  getVehicle(vehicleId: string): Promise<Vehicle | undefined>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle | undefined>;
  deleteVehicle(id: string): Promise<void>;
  updateVehicleMileage(vehicleId: string, mileage: number): Promise<Vehicle | undefined>;
  getVehicleSpecsByMakeModelYear(make: string, model: string, year: number): Promise<VehicleSpecs | undefined>;

  // Maintenance operations
  getMaintenanceRecords(userId: string, vehicleId?: string): Promise<MaintenanceRecord[]>;
  createMaintenanceRecord(record: InsertMaintenanceRecord): Promise<MaintenanceRecord>;
  updateMaintenanceRecord(id: string, data: Partial<MaintenanceRecord>): Promise<MaintenanceRecord | undefined>;
  deleteMaintenanceRecord(id: string): Promise<void>;

  // MaintenanceTemplate operations
  getMaintenanceTemplates(): Promise<MaintenanceTemplate[]>;
  createMaintenanceTemplate(template: InsertMaintenanceTemplate): Promise<MaintenanceTemplate>;
  updateMaintenanceTemplate(id: string, data: Partial<MaintenanceTemplate>): Promise<MaintenanceTemplate | undefined>;
  deleteMaintenanceTemplate(id: string): Promise<void>;

  // Vizo operations
  createUserVizo(vizo: InsertUserVizo & { userId: string }): Promise<UserVizo>;
  getUserVizos(
    userId?: string,
    limit?: number,
    offset?: number
  ): Promise<UserVizoWithAggregates[]>;
  getUserVizosByUserId(userId: string): Promise<UserVizoWithAggregates[]>;
  getVizo(vizoId: string): Promise<UserVizoWithAggregates | undefined>;
  updateVizoViews(vizoId: string): Promise<void>;
  deleteUserVizo(vizoId: string): Promise<void>;

  likeVizo(vizoId: string, userId: string): Promise<void>;
  unlikeVizo(vizoId: string, userId: string): Promise<void>;
  getUserLikedVizos(userId: string): Promise<string[]>;

  // Mechanic operations
  createMechanic(mechanic: InsertMechanics): Promise<Mechanics>;
  upsertMechanic(mechanic: InsertMechanics): Promise<Mechanics>;
  getMechanicsByUserId(userId: string): Promise<Mechanics[]>;
  getMechanicById(mechanicId: string): Promise<Mechanics | undefined>;
  updateMechanic(id: string, data: Partial<Mechanics>): Promise<Mechanics | undefined>;
  deleteMechanic(id: string): Promise<void>;
  getAllMechanics(): Promise<Mechanics[]>;
  getMechanicsWithinRadius(
    latitude: number,
    longitude: number,
    radiusMiles: number
  ): Promise<Array<Mechanics & { distance: number }>>;
  getMechanicsByServiceCategory(category: string): Promise<Mechanics[]>;
  updateMechanicRating(mechanicId: string, rating: string): Promise<void>;
  updateMechanicStats(mechanicId: string, stats: Partial<Mechanics>): Promise<void>;

  // Booking operations
  createBooking(booking: any): Promise<any>;
  getBookingsByUserId(userId: string): Promise<any[]>;
  getBookingsByMechanicId(mechanicId: string): Promise<any[]>;
  getBookingById(bookingId: string): Promise<any>;
  updateBooking(id: string, data: Partial<any>): Promise<any>;
  deleteBooking(id: string): Promise<void>;

  // Calendar operations (scheduled maintenance events)
  createScheduledMaintenanceEvent(event: any): Promise<any>;
  getScheduledMaintenanceEventByBookingId(bookingId: string): Promise<any>;
  updateScheduledMaintenanceEvent(id: string, data: Partial<any>): Promise<any>;
  getUpcomingBookingEvents(userId: string): Promise<any[]>;

  // Mechanic conversation/messages operations
  createMechanicConversation(mechanicId: string, userId: string, bookingId?: string | null): Promise<any>;
  getMechanicConversations(mechanicId: string): Promise<any[]>;
  getUserConversations(userId: string): Promise<any[]>;
  getConversationMessages(conversationId: string): Promise<any[]>;
  createMessage(conversationId: string, senderId: string, content: string, type?: string, receiverId?: string, senderRole?: string, receiverRole?: string): Promise<any>;
  markConversationAsRead(conversationId: string, userId: string): Promise<void>;
  getUnreadConversationCount(conversationId: string, userId: string): Promise<number>;
  getVizoUnreadConversationCount(conversationId: string, userId: string): Promise<number>;
  getUnreadCount(mechanicId: string, limit?: number): Promise<number>;
  markMessageAsNotified(messageId: string): Promise<void>;
  getUnnotifiedMessages(userId: string): Promise<any[]>;

  // Predictive maintenance operations
  createPredictiveMaintenancePrediction(prediction: InsertPredictiveMaintenancePrediction): Promise<PredictiveMaintenancePrediction>;
  getPredictiveMaintenancePredictions(vehicleId: string): Promise<PredictiveMaintenancePrediction[]>;
  updatePredictiveMaintenancePrediction(id: string, data: Partial<PredictiveMaintenancePrediction>): Promise<PredictiveMaintenancePrediction | undefined>;
  deletePredictiveMaintenancePrediction(id: string): Promise<void>;
  getSystemHealthScore(vehicleId: string): Promise<SystemHealthScore | undefined>;
  createSystemHealthScore(score: InsertSystemHealthScore): Promise<SystemHealthScore>;
  updateSystemHealthScore(id: string, data: Partial<SystemHealthScore>): Promise<SystemHealthScore | undefined>;
  getMaintenanceForecasts(vehicleId: string): Promise<MaintenanceForecast[]>;
  createMaintenanceForecast(forecast: InsertMaintenanceForecast): Promise<MaintenanceForecast>;
  updateMaintenanceForecast(id: string, data: Partial<MaintenanceForecast>): Promise<MaintenanceForecast | undefined>;
  deleteMaintenanceForecast(id: string): Promise<void>;
  createPredictiveAnalytics(analytics: InsertPredictiveAnalytics): Promise<PredictiveAnalytics>;
  getPredictiveAnalytics(vehicleId: string): Promise<PredictiveAnalytics[]>;
  updatePredictiveAnalytics(id: string, data: Partial<PredictiveAnalytics>): Promise<PredictiveAnalytics | undefined>;
  deletePredictiveAnalytics(id: string): Promise<void>;
  recalculateVehicleAnalytics(userId: string, vehicleId: string): Promise<PredictiveAnalytics | null>;

  // Vehicle document operations
  createVehicleDocument(document: InsertVehicleDocument): Promise<VehicleDocument>;
  getVehicleDocuments(vehicleId: string): Promise<VehicleDocument[]>;
  deleteVehicleDocument(id: string): Promise<void>;

  // Service Pricing operations
  getServicePricing(mechanicId: string): Promise<any>;
  createServicePricing(): Promise<any>;
  updateServicePricing(): Promise<any>;
  deleteServicePricing(): Promise<void>;

  // Friend messaging operations
  getOrCreateFriendConversation(userId1: string, userId2: string): Promise<VizoConversation>;
  getOrCreateVizoConversation(currentUserId: string, targetUserId: string): Promise<{ id: string; participants: User[]; messages: any[] }>;
  getFriendConversation(conversationId: string): Promise<VizoConversation | undefined>;
  getFriendConversations(userId: string): Promise<(VizoConversation & { otherUser?: User; lastMessage?: string; lastMessageAt?: Date })[]>;
  sendFriendMessage(conversationId: string, senderId: string, content: string, type?: string, imageUrl?: string): Promise<any>;
  getFriendMessages(conversationId: string, limit?: number): Promise<any[]>;
  getUserFriends(userId: string): Promise<(User & { lastMessage?: string; lastMessageAt?: Date })[]>;
  
  // Chat messaging operations (mechanic chat)
  sendChatMessage(conversationId: string, senderId: string, content: string, type?: string, imageUrl?: string): Promise<any>;

  getUpcomingScheduledEvents(userId: string): Promise<any[]>;

  // AI Chat operations
  getAiChatMessages(userId: string, limit?: number): Promise<any[]>;
  createAiChatMessage(message: { role: string; content: string }, userId: string): Promise<any>;
  getUserUnreadCount(userId: string): Promise<number>;
  getMechanicUnreadCount(mechanicId: string): Promise<number>;
  clearAiChatHistory(userId: string): Promise<void>;
  
  // Vizo view count
  incrementVizoViewCount(vizoId: string): Promise<void>;
  
  // Maintenance operations
  getRecentMaintenanceRecords(userId: string, limit?: number): Promise<MaintenanceRecord[]>;
  
  // Vehicle valuation
  estimateMarketValue(vehicle: Vehicle): number;
  
  // Booking operations
  getBookingsByMechanic(mechanicId: string): Promise<any[]>;
  
  // Vehicle knowledge operations
  getAllUniqueMakesModels(): Promise<any[]>;
  getSystemHealthScores(vehicleId: string): Promise<SystemHealthScore | undefined>;
  getAllSystemHealthScores(vehicleId: string): Promise<SystemHealthScore[]>;
  updateSystemHealthAfterMaintenance(userId: string, vehicleId: string, category: string, partName?: string): Promise<{ newHealth: number; previousHealth: number; category: string }>;

  // Seller profile operations
  getSellerProfile(userId: string): Promise<SellerProfile | undefined>;
  createSellerProfile(profile: InsertSellerProfile): Promise<SellerProfile>;
  updateSellerProfile(userId: string, data: Partial<SellerProfile>): Promise<SellerProfile | undefined>;

  // Dismissed maintenance operations
  dismissMaintenanceItem(data: InsertDismissedMaintenance): Promise<DismissedMaintenance>;
  getDismissedItems(vehicleId: string): Promise<DismissedMaintenance[]>;
  clearDismissedItem(dismissedId: string): Promise<void>;
  clearDismissedItemByMatch(vehicleId: string, category: string, partName?: string): Promise<void>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<void>;
  clearAllNotifications(userId: string): Promise<void>;
  deleteNotification(notificationId: string): Promise<void>;

  // Saved Reels operations
  saveReel(userId: string, vizoId: string): Promise<SavedReel>;
  unsaveReel(userId: string, vizoId: string): Promise<void>;
  getSavedReels(userId: string, limit?: number): Promise<SavedReel[]>;
  isReelSaved(userId: string, vizoId: string): Promise<boolean>;

  // Vehicle Browsing History operations
  trackVehicleView(userId: string, vehicleId: string): Promise<VehicleBrowsingHistory>;
  getRecommendedVehicles(userId: string, limit?: number): Promise<Vehicle[]>;

  // Friend Request operations
  createFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest>;
  getFriendRequestsByReceiver(receiverId: string): Promise<FriendRequest[]>;
  getFriendRequestStatus(senderId: string, receiverId: string): Promise<FriendRequest | undefined>;
  acceptFriendRequest(senderId: string, receiverId: string): Promise<void>;
  rejectFriendRequest(senderId: string, receiverId: string): Promise<void>;

  // Vehicle Valuation operations
  getVehicleValuation(vehicleId: string): Promise<VehicleValuation | undefined>;
  upsertVehicleValuation(valuation: InsertVehicleValuation): Promise<VehicleValuation>;
  getValuationsNeedingRefresh(): Promise<VehicleValuation[]>;

  // EvoSync L4 AI Profile operations
  getUserAiProfile(userId: string): Promise<UserAiProfile | undefined>;
  upsertUserAiProfile(profile: InsertUserAiProfile): Promise<UserAiProfile>;
  getVehicleAiProfile(vehicleId: string): Promise<VehicleAiProfile | undefined>;
  upsertVehicleAiProfile(profile: InsertVehicleAiProfile): Promise<VehicleAiProfile>;

  // AI Alerts operations
  getActiveAiAlerts(userId: string): Promise<AiAlert[]>;
  getAiAlertsByVehicle(vehicleId: string): Promise<AiAlert[]>;
  createAiAlert(alert: InsertAiAlert): Promise<AiAlert>;
  dismissAiAlert(alertId: string): Promise<void>;
  actionAiAlert(alertId: string): Promise<void>;
  expireOldAlerts(): Promise<number>;

  // Maintenance Predictions operations
  createMaintenancePrediction(prediction: InsertMaintenancePrediction): Promise<MaintenancePrediction>;
  confirmPrediction(predictionId: string, maintenanceRecordId: string, actualMileage: number, actualDate: Date): Promise<MaintenancePrediction>;
  getPendingPredictions(vehicleId: string): Promise<MaintenancePrediction[]>;
  getPredictionAccuracyStats(vehicleId: string): Promise<{ total: number; accurate: number; avgMileageError: number; avgDaysError: number }>;

  // Warning Light operations
  addWarningLight(vehicleId: string, lightId: string, name: string): Promise<Vehicle | undefined>;
  removeWarningLight(vehicleId: string, lightId: string): Promise<Vehicle | undefined>;
  updateWarningLightStatus(vehicleId: string, lightId: string, active: boolean): Promise<Vehicle | undefined>;
  getVehicleWarningLights(vehicleId: string): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  // AI Chat in-memory store (transient session data)
  private aiChatSessions: Map<string, Array<{ role: string; content: string }>> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser & { passwordHash?: string }): Promise<User> {
    // Initialize array fields if not present
    const dataWithArrays = {
      ...userData,
      pending_requests: userData.pending_requests || [],
      sent_requests: userData.sent_requests || [],
      friends: userData.friends || [],
      following: userData.following || [],
      followers: userData.followers || [],
      notifications: userData.notifications || [],
    };

    const [user] = await db
      .insert(users)
      .values(dataWithArrays as any)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          profileImage: userData.profileImage,
          profileImageUrl: (userData as any).profileImageUrl,
          passwordHash: (userData as any).passwordHash,
          pending_requests: dataWithArrays.pending_requests as any,
          sent_requests: dataWithArrays.sent_requests as any,
          friends: dataWithArrays.friends as any,
          following: dataWithArrays.following as any,
          followers: dataWithArrays.followers as any,
          notifications: dataWithArrays.notifications as any,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<UpsertUser>): Promise<User> {
    // Ensure array fields are set properly
    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    };

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    
    // Force fetch to ensure all fields are populated
    if (user) {
      return user;
    }
    
    // Fallback: fetch the user directly
    const [freshUser] = await db.select().from(users).where(eq(users.id, id));
    return freshUser || ({} as User);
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

    const updateData: Partial<User> = {
      preferredLocationName: location.locationName,
      preferredZipCode: location.zipCode,
    };

    // Both must be present to set them
    if (hasLat && hasLon) {
      updateData.preferredLatitude = location.latitude;
      updateData.preferredLongitude = location.longitude;
    } else {
      // If either is missing, clear both
      updateData.preferredLatitude = undefined;
      updateData.preferredLongitude = undefined;
    }

    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    return user!;
  }

  async searchUsers(query: string, limit: number = 10): Promise<User[]> {
    return db.select().from(users).where(
      sql`${users.firstName} ILIKE ${'%' + query + '%'} OR ${users.lastName} ILIKE ${'%' + query + '%'} OR ${users.username} ILIKE ${'%' + query + '%'}`
    ).limit(limit);
  }

  async getUsersByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) return [];
    return db.select().from(users).where(
      sql`${users.id} IN (${sql.join(ids.map(id => sql.raw(`'${id}'`)), sql`, `)})`
    );
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  // Vehicle operations
  async getVehicles(userId: string): Promise<Vehicle[]> {
    return db.select().from(vehicles).where(eq(vehicles.userId, userId));
  }

  async getAllVehicles(): Promise<Vehicle[]> {
    return db.select().from(vehicles);
  }

  async getVehicleById(vehicleId: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, vehicleId));
    return vehicle;
  }

  async getVehicle(vehicleId: string): Promise<Vehicle | undefined> {
    return this.getVehicleById(vehicleId);
  }

  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [newVehicle] = await db.insert(vehicles).values(vehicle).returning();
    return newVehicle;
  }

  async updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle | undefined> {
    // CRITICAL FIX: Load existing vehicle first, then merge to preserve all fields
    const existing = await this.getVehicle(id);
    if (!existing) {
      throw new Error(`Vehicle ${id} not found`);
    }

    // Deep merge: only update provided fields, keep all other fields unchanged
    const mergedData = {
      ...existing,
      ...data,
      // Always preserve these critical fields if not explicitly provided
      userId: existing.userId,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date(), // Always update timestamp
    };

    const [updated] = await db.update(vehicles).set(mergedData).where(eq(vehicles.id, id)).returning();
    return updated;
  }

  async deleteVehicle(id: string): Promise<void> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
  }

  async updateVehicleMileage(vehicleId: string, mileage: number): Promise<Vehicle | undefined> {
    // CRITICAL FIX: Preserve full vehicle context when updating mileage
    // This ensures year, make, model, environment, climate, etc. are never lost
    const existing = await this.getVehicle(vehicleId);
    if (!existing) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    // Deep merge to preserve all fields except mileage
    const mergedData = {
      ...existing,
      currentMileage: mileage,
      updatedAt: new Date(),
    };

    const [updated] = await db
      .update(vehicles)
      .set(mergedData)
      .where(eq(vehicles.id, vehicleId))
      .returning();
    return updated;
  }

  async getVehicleSpecsByMakeModelYear(make: string, model: string, year: number): Promise<VehicleSpecs | undefined> {
    const [spec] = await db
      .select()
      .from(vehicleSpecs)
      .where(and(eq(vehicleSpecs.make, make), eq(vehicleSpecs.model, model), eq(vehicleSpecs.year, year)))
      .limit(1);
    return spec;
  }

  // Warning Light operations
  async addWarningLight(vehicleId: string, lightId: string, name: string): Promise<Vehicle | undefined> {
    const existing = await this.getVehicle(vehicleId);
    if (!existing) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    const warningLights = (existing.warningLights as any[]) || [];
    // Check if light already exists
    const lightExists = warningLights.some(light => light.id === lightId);
    if (!lightExists) {
      warningLights.push({
        id: lightId,
        name: name,
        active: true,
        detectedDate: new Date().toISOString(),
      });
    }

    const mergedData = {
      ...existing,
      warningLights: warningLights,
      updatedAt: new Date(),
    };

    const [updated] = await db
      .update(vehicles)
      .set(mergedData)
      .where(eq(vehicles.id, vehicleId))
      .returning();
    return updated;
  }

  async removeWarningLight(vehicleId: string, lightId: string): Promise<Vehicle | undefined> {
    const existing = await this.getVehicle(vehicleId);
    if (!existing) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    const warningLights = ((existing.warningLights as any[]) || []).filter(light => light.id !== lightId);

    const mergedData = {
      ...existing,
      warningLights: warningLights,
      updatedAt: new Date(),
    };

    const [updated] = await db
      .update(vehicles)
      .set(mergedData)
      .where(eq(vehicles.id, vehicleId))
      .returning();
    return updated;
  }

  async updateWarningLightStatus(vehicleId: string, lightId: string, active: boolean): Promise<Vehicle | undefined> {
    const existing = await this.getVehicle(vehicleId);
    if (!existing) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }

    const warningLights = ((existing.warningLights as any[]) || []).map(light =>
      light.id === lightId ? { ...light, active } : light
    );

    const mergedData = {
      ...existing,
      warningLights: warningLights,
      updatedAt: new Date(),
    };

    const [updated] = await db
      .update(vehicles)
      .set(mergedData)
      .where(eq(vehicles.id, vehicleId))
      .returning();
    return updated;
  }

  async getVehicleWarningLights(vehicleId: string): Promise<any[]> {
    const vehicle = await this.getVehicle(vehicleId);
    if (!vehicle) {
      throw new Error(`Vehicle ${vehicleId} not found`);
    }
    return (vehicle.warningLights as any[]) || [];
  }

  // Maintenance operations
  async getMaintenanceRecords(userId: string, vehicleId?: string): Promise<MaintenanceRecord[]> {
    if (vehicleId) {
      return db.select().from(maintenanceRecords).where(eq(maintenanceRecords.vehicleId, vehicleId));
    }
    // If no vehicleId, get all records for user's vehicles
    const userVehicles = await this.getVehicles(userId);
    if (userVehicles.length === 0) return [];
    const vehicleIds = userVehicles.map(v => v.id);
    return db.select().from(maintenanceRecords).where(sql`${maintenanceRecords.vehicleId} IN (${sql.join(vehicleIds)})`);
  }

  async createMaintenanceRecord(record: InsertMaintenanceRecord): Promise<MaintenanceRecord> {
    const [newRecord] = await db.insert(maintenanceRecords).values(record).returning();
    return newRecord;
  }

  async updateMaintenanceRecord(id: string, data: Partial<MaintenanceRecord>): Promise<MaintenanceRecord | undefined> {
    const [updated] = await db
      .update(maintenanceRecords)
      .set(data)
      .where(eq(maintenanceRecords.id, id))
      .returning();
    return updated;
  }

  async deleteMaintenanceRecord(id: string): Promise<void> {
    await db.delete(maintenanceRecords).where(eq(maintenanceRecords.id, id));
  }

  // MaintenanceTemplate operations
  async getMaintenanceTemplates(): Promise<MaintenanceTemplate[]> {
    return db.select().from(maintenanceTemplates);
  }

  async createMaintenanceTemplate(template: InsertMaintenanceTemplate): Promise<MaintenanceTemplate> {
    const [newTemplate] = await db.insert(maintenanceTemplates).values(template).returning();
    return newTemplate;
  }

  async updateMaintenanceTemplate(id: string, data: Partial<MaintenanceTemplate>): Promise<MaintenanceTemplate | undefined> {
    const [updated] = await db
      .update(maintenanceTemplates)
      .set(data)
      .where(eq(maintenanceTemplates.id, id))
      .returning();
    return updated;
  }

  async deleteMaintenanceTemplate(id: string): Promise<void> {
    await db.delete(maintenanceTemplates).where(eq(maintenanceTemplates.id, id));
  }

  // Vizo operations
  async createUserVizo(vizo: InsertUserVizo & { userId: string }): Promise<UserVizo> {
    const [newVizo] = await db.insert(userVizos).values(vizo).returning();
    return newVizo;
  }

  async getUserVizos(userId?: string, limit = 100, offset = 0): Promise<UserVizoWithAggregates[]> {
    let query = db
      .select()
      .from(userVizos)
      .leftJoin(users, eq(userVizos.userId, users.id));
    
    if (userId) {
      query = query.where(eq(userVizos.userId, userId));
    }
    
    // Fetch all results (no limit initially for scoring)
    const results = await query;
    
    // Map and calculate scores
    const vizosWithScores = results.map(row => {
      const vizo = row.user_vizos;
      const likes = vizo.likeCount || 0;
      const views = vizo.viewCount || 0;
      const createdAt = vizo.createdAt?.getTime() || Date.now();
      
      // Engagement score
      const engagementScore = (likes * 2) + (views * 0.1);
      
      // Recency score: boost newer content
      const hoursSincePost = (Date.now() - createdAt) / 3600000;
      const recencyScore = Math.max(0, 24 - Math.min(hoursSincePost, 24)) / 24 * 10;
      
      // Final score combines engagement and recency
      const finalScore = (engagementScore * 0.7) + (recencyScore * 0.3);
      
      return {
        ...vizo,
        userName: row.users?.firstName && row.users?.lastName 
          ? `${row.users.firstName} ${row.users.lastName}` 
          : row.users?.username || 'User',
        userProfileImage: row.users?.profileImage || null,
        userWorkEmail: row.users?.workEmail || undefined,
        userInstagram: row.users?.instagram || undefined,
        userTwitter: row.users?.twitter || undefined,
        finalScore,
      };
    }) as (UserVizoWithAggregates & { finalScore: number })[];
    
    // Sort by score descending
    vizosWithScores.sort((a, b) => b.finalScore - a.finalScore);
    
    // Apply pagination after sorting
    return vizosWithScores.slice(offset, offset + limit);
  }

  async getUserVizosByUserId(userId: string): Promise<UserVizoWithAggregates[]> {
    return this.getUserVizos(userId);
  }

  async getVizo(vizoId: string): Promise<UserVizoWithAggregates | undefined> {
    const [result] = await db
      .select()
      .from(userVizos)
      .leftJoin(users, eq(userVizos.userId, users.id))
      .where(eq(userVizos.id, vizoId));
    
    if (!result) return undefined;
    
    return {
      ...result.user_vizos,
      userName: result.users?.firstName && result.users?.lastName 
        ? `${result.users.firstName} ${result.users.lastName}` 
        : result.users?.username || 'User',
      userProfileImage: result.users?.profileImage || null,
      userWorkEmail: result.users?.workEmail || undefined,
      userInstagram: result.users?.instagram || undefined,
      userTwitter: result.users?.twitter || undefined,
    } as UserVizoWithAggregates;
  }

  async updateVizoViews(vizoId: string): Promise<void> {
    await db
      .update(userVizos)
      .set({ viewCount: sql`${userVizos.viewCount} + 1` })
      .where(eq(userVizos.id, vizoId));
  }

  async deleteUserVizo(vizoId: string): Promise<void> {
    await db.delete(userVizos).where(eq(userVizos.id, vizoId));
  }

  async likeVizo(vizoId: string, userId: string): Promise<number> {
    try {
      await db.insert(vizoLikes).values({ vizoId, userId });
    } catch (e) {
      // Ignore duplicate likes - user already liked this vizo
    }
    // Return the total like count for this vizo
    return this.getVizoLikeCount(vizoId);
  }

  async unlikeVizo(vizoId: string, userId: string): Promise<number> {
    await db.delete(vizoLikes).where(and(eq(vizoLikes.vizoId, vizoId), eq(vizoLikes.userId, userId)));
    // Return the total like count for this vizo
    return this.getVizoLikeCount(vizoId);
  }

  async getVizoLikeCount(vizoId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(vizoLikes)
      .where(eq(vizoLikes.vizoId, vizoId));
    return result[0]?.count || 0;
  }

  async getUserLikedVizos(userId: string): Promise<string[]> {
    const likes = await db.select({ vizoId: vizoLikes.vizoId }).from(vizoLikes).where(eq(vizoLikes.userId, userId));
    return likes.map(l => l.vizoId);
  }

  // Mechanic operations
  async createMechanic(mechanic: InsertMechanics): Promise<Mechanics> {
    const [newMechanic] = await db.insert(mechanics).values(mechanic).returning();
    return newMechanic;
  }

  async upsertMechanic(mechanic: InsertMechanics): Promise<Mechanics> {
    const userId = mechanic.userId;
    if (!userId) {
      throw new Error("userId is required for upsert");
    }

    console.log("[upsertMechanic] Input data:", {
      userId,
      hasServicesDetail: !!mechanic.servicesDetail,
      servicesDetailLength: mechanic.servicesDetail?.length,
      firstService: mechanic.servicesDetail?.[0],
    });

    // Check if mechanic already exists for this user
    const existing = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      // Update existing mechanic - preserve ID, update all fields including services
      const existingMechanic = existing[0];
      const updateData = {
        ...mechanic,
        id: existingMechanic.id, // Preserve the original ID
        userId, // Keep same user
        createdAt: existingMechanic.createdAt, // Preserve creation timestamp
      };
      
      console.log("[upsertMechanic] Updating existing mechanic:", existingMechanic.id, {
        prevServicesCount: existingMechanic.servicesDetail?.length,
        newServicesCount: updateData.servicesDetail?.length,
      });
      
      const [updated] = await db
        .update(mechanics)
        .set(updateData)
        .where(eq(mechanics.id, existingMechanic.id))
        .returning();
      
      console.log("[upsertMechanic] ✓ Update complete:", updated.id, {
        savedServicesCount: updated.servicesDetail?.length,
        savedServices: updated.servicesDetail,
      });
      
      return updated;
    } else {
      // Create new mechanic (ONLY on first creation)
      const [newMechanic] = await db.insert(mechanics).values(mechanic).returning();
      console.log("[upsertMechanic] ✓ Created new mechanic:", newMechanic.id, {
        servicesCount: newMechanic.servicesDetail?.length,
        services: newMechanic.servicesDetail,
      });
      return newMechanic;
    }
  }

  async getMechanicsByUserId(userId: string): Promise<Mechanics[]> {
    return db.select().from(mechanics).where(eq(mechanics.userId, userId));
  }

  async getMechanicById(mechanicId: string): Promise<Mechanics | undefined> {
    const [mechanic] = await db.select().from(mechanics).where(eq(mechanics.id, mechanicId));
    return mechanic;
  }

  async updateMechanic(id: string, data: Partial<Mechanics>): Promise<Mechanics | undefined> {
    const [updated] = await db.update(mechanics).set(data).where(eq(mechanics.id, id)).returning();
    return updated;
  }

  async deleteMechanic(id: string): Promise<void> {
    await db.delete(mechanics).where(eq(mechanics.id, id));
  }

  async getAllMechanics(): Promise<Mechanics[]> {
    // CRITICAL: Deduplicate by userId to ensure ONE shop per mechanic in marketplace
    const allMechanics = await db
      .select()
      .from(mechanics)
      .where(eq(mechanics.status, "active"))
      .orderBy(desc(mechanics.createdAt));
    
    // Map to track unique users - keep only latest shop per user
    const uniqueByUser = new Map<string, Mechanics>();
    for (const mechanic of allMechanics) {
      if (!uniqueByUser.has(mechanic.userId)) {
        uniqueByUser.set(mechanic.userId, mechanic);
      }
    }
    
    const result = Array.from(uniqueByUser.values());
    console.log("[getAllMechanics] Marketplace query:", {
      totalActive: allMechanics.length,
      uniqueUsers: result.length,
      deduplicated: allMechanics.length - result.length,
    });
    
    return result;
  }

  async getMechanicsWithinRadius(
    latitude: number,
    longitude: number,
    radiusMiles: number
  ): Promise<Array<Mechanics & { distance: number }>> {
    const radiusEarth = 3959; // Earth's radius in miles
    return db
      .select({
        ...getTableColumns(mechanics),
        distance: sql<number>`
          (${radiusEarth} * acos(
            cos(radians(${latitude})) * cos(radians(cast(${mechanics.latitude} as float))) *
            cos(radians(cast(${mechanics.longitude} as float)) - radians(${longitude})) +
            sin(radians(${latitude})) * sin(radians(cast(${mechanics.latitude} as float)))
          ))
        `.as("distance"),
      })
      .from(mechanics)
      .where(
        sql`
          (${radiusEarth} * acos(
            cos(radians(${latitude})) * cos(radians(cast(${mechanics.latitude} as float))) *
            cos(radians(cast(${mechanics.longitude} as float)) - radians(${longitude})) +
            sin(radians(${latitude})) * sin(radians(cast(${mechanics.latitude} as float)))
          )) <= ${radiusMiles}
        `
      )
      .orderBy(sql`distance`);
  }

  async getMechanicsByServiceCategory(category: string): Promise<Mechanics[]> {
    return db.select().from(mechanics).where(
      sql`EXISTS (SELECT 1 FROM unnest(${mechanics.serviceCategories}) AS cat WHERE cat = ${category})`
    );
  }

  async updateMechanicRating(mechanicId: string, rating: string): Promise<void> {
    await db.update(mechanics).set({ rating }).where(eq(mechanics.id, mechanicId));
  }

  async updateMechanicStats(mechanicId: string, stats: Partial<Mechanics>): Promise<void> {
    await db.update(mechanics).set(stats).where(eq(mechanics.id, mechanicId));
  }

  // Booking operations
  async createBooking(booking: any): Promise<any> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBookingsByUserId(userId: string): Promise<any[]> {
    return db.select().from(bookings).where(eq(bookings.userId, userId));
  }

  async getBookingsByMechanicId(mechanicId: string): Promise<any[]> {
    return db.select().from(bookings).where(eq(bookings.mechanicId, mechanicId));
  }

  async getBookingById(bookingId: string): Promise<any> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
    return booking;
  }

  async updateBooking(id: string, data: Partial<any>): Promise<any> {
    const [updated] = await db.update(bookings).set(data).where(eq(bookings.id, id)).returning();
    return updated;
  }

  async deleteBooking(id: string): Promise<void> {
    await db.delete(bookings).where(eq(bookings.id, id));
  }

  // Calendar operations (scheduled maintenance events)
  async createScheduledMaintenanceEvent(event: any): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    const [newEvent] = await db.insert(scheduledMaintenanceEvents).values(event).returning();
    return newEvent;
  }

  async getScheduledMaintenanceEventByBookingId(bookingId: string): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    const [event] = await db.select().from(scheduledMaintenanceEvents).where(eq(scheduledMaintenanceEvents.bookingId, bookingId));
    return event || null;
  }

  async updateScheduledMaintenanceEvent(id: string, data: Partial<any>): Promise<any> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    const [updated] = await db.update(scheduledMaintenanceEvents).set(data).where(eq(scheduledMaintenanceEvents.id, id)).returning();
    return updated;
  }

  async getUpcomingBookingEvents(userId: string): Promise<any[]> {
    const { scheduledMaintenanceEvents } = await import("@shared/schema");
    return db.select().from(scheduledMaintenanceEvents)
      .where(and(
        eq(scheduledMaintenanceEvents.userId, userId),
        gte(scheduledMaintenanceEvents.scheduledStartTime, new Date())
      ))
      .orderBy(scheduledMaintenanceEvents.scheduledStartTime);
  }

  // Mechanic conversation/messages operations
  // REMOVED: createMechanicConversation - use getOrCreateMechanicConversation instead to prevent duplicates

  async getOrCreateMechanicConversation(mechanicId: string, customerId: string, bookingId?: string | null): Promise<any> {
    const { chatConversations, mechanics } = await import("@shared/schema");
    
    // Verify mechanic exists
    const mechanic = await db.select().from(mechanics).where(eq(mechanics.id, mechanicId)).limit(1);
    if (!mechanic || mechanic.length === 0) {
      throw new Error("Mechanic not found");
    }
    
    // ALWAYS check if conversation already exists between mechanic and customer (ONE conversation per mechanic-user pair)
    const existing = await db.select().from(chatConversations).where(
      and(eq(chatConversations.mechanicId, mechanicId), eq(chatConversations.userId, customerId))
    );
    
    if (existing.length > 0) {
      // Reuse existing conversation - don't create a duplicate
      return existing[0];
    }
    
    // Create new conversation only if none exists - store actual mechanicId (not userId)
    const [conversation] = await db
      .insert(chatConversations)
      .values({
        mechanicId: mechanicId,
        userId: customerId,
        bookingId: bookingId || null,
        lastMessageAt: new Date(),
        createdAt: new Date(),
      })
      .returning();
    
    return conversation;
  }

  async getMechanicConversations(mechanicId: string): Promise<any[]> {
    const { chatConversations } = await import("@shared/schema");
    const allConversations = await db.select().from(chatConversations).where(eq(chatConversations.mechanicId, mechanicId));
    
    // Group conversations by userId to get only ONE conversation per unique customer
    const conversationsByCustomer = new Map<string, typeof allConversations[0]>();
    for (const conv of allConversations) {
      const existing = conversationsByCustomer.get(conv.userId);
      // Keep the conversation with the latest message timestamp
      if (!existing || new Date(conv.lastMessageAt) > new Date(existing.lastMessageAt)) {
        conversationsByCustomer.set(conv.userId, conv);
      }
    }
    
    // Sort by lastMessageAt descending (latest first)
    const sorted = Array.from(conversationsByCustomer.values())
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
    
    return sorted.map(conv => ({
      ...conv,
      participants: [
        { id: conv.userId, role: "user" },
        { id: mechanicId, role: "mechanic" }
      ]
    }));
  }

  async getUserConversations(userId: string): Promise<any[]> {
    const { chatConversations } = await import("@shared/schema");
    const conversations = await db.select().from(chatConversations).where(eq(chatConversations.userId, userId));
    return conversations.map(conv => ({
      ...conv,
      participants: [
        { id: userId, role: "user" },
        { id: conv.mechanicId, role: "mechanic" }
      ]
    }));
  }

  async getConversationById(conversationId: string): Promise<any> {
    const { chatConversations } = await import("@shared/schema");
    const [conversation] = await db.select().from(chatConversations).where(eq(chatConversations.id, conversationId));
    return conversation || null;
  }

  async getConversationMessages(conversationId: string): Promise<any[]> {
    const { chatMessages } = await import("@shared/schema");
    const messages = await db.select().from(chatMessages).where(eq(chatMessages.conversationId, conversationId)).orderBy((t) => t.createdAt);
    return messages;
  }

  async createMessage(conversationId: string, senderId: string, content: string, type: string = "text", receiverId?: string, senderRole: string = "customer", receiverRole: string = "mechanic"): Promise<any> {
    try {
      const { chatMessages, chatConversations } = await import("@shared/schema");
      // Allow special types like "booking_receipt" 
      const messageType = ["text", "image", "system", "booking_receipt"].includes(type) ? type : "text";
      const [message] = await db
        .insert(chatMessages)
        .values({
          conversationId,
          senderId,
          receiverId,
          content,
          type: messageType as any,
          senderRole,
          receiverRole,
          createdAt: new Date(),
        })
        .returning();
      
      // Update conversation's lastMessageAt
      await db.update(chatConversations)
        .set({ lastMessageAt: new Date() })
        .where(eq(chatConversations.id, conversationId));
      
      return message;
    } catch (error) {
      console.error("Error creating message:", error);
      throw error;
    }
  }

  // Delete a message (only sender can delete)
  async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    try {
      const { chatMessages } = await import("@shared/schema");
      // Only allow deletion if user is the sender
      const message = await db.select().from(chatMessages).where(eq(chatMessages.id, messageId)).limit(1);
      if (!message || message.length === 0) return false;
      if (message[0].senderId !== userId) return false;
      
      // Soft delete - mark as deleted
      await db.update(chatMessages)
        .set({ content: "[Message deleted]", type: "system" })
        .where(eq(chatMessages.id, messageId));
      return true;
    } catch (error) {
      console.error("Error deleting message:", error);
      return false;
    }
  }

  // Delete entire conversation (for users and mechanics)
  async deleteConversation(conversationId: string, userId: string): Promise<boolean> {
    try {
      const { chatConversations, chatMessages, mechanics } = await import("@shared/schema");
      
      // Get the conversation to verify user is either the customer or the mechanic
      const conversation = await db.select().from(chatConversations).where(eq(chatConversations.id, conversationId)).limit(1);
      if (!conversation || conversation.length === 0) return false;
      
      const conv = conversation[0];
      
      // Check if user is the customer
      const isCustomer = conv.userId === userId;
      
      // Check if user is the mechanic (need to look up mechanic's user ID)
      let isMechanic = false;
      if (conv.mechanicId) {
        const mechanicRecord = await db.select().from(mechanics).where(eq(mechanics.id, conv.mechanicId)).limit(1);
        if (mechanicRecord && mechanicRecord.length > 0) {
          isMechanic = mechanicRecord[0].userId === userId;
        }
      }
      
      if (!isMechanic && !isCustomer) return false;
      
      // Delete all messages in this conversation
      await db.delete(chatMessages).where(eq(chatMessages.conversationId, conversationId));
      
      // Delete the conversation
      await db.delete(chatConversations).where(eq(chatConversations.id, conversationId));
      
      return true;
    } catch (error) {
      console.error("Error deleting conversation:", error);
      return false;
    }
  }

  // Check if a booking confirmation message already exists for this booking
  async bookingConfirmationExists(conversationId: string, bookingId: string): Promise<boolean> {
    try {
      const { chatMessages } = await import("@shared/schema");
      const existing = await db.select({ id: chatMessages.id }).from(chatMessages).where(
        and(
          eq(chatMessages.conversationId, conversationId),
          eq(chatMessages.type, "system")
        )
      ).limit(1);
      return existing.length > 0;
    } catch (error) {
      console.error("Error checking booking confirmation:", error);
      return false;
    }
  }

  async markConversationAsRead(conversationId: string, userId: string): Promise<void> {
    const { chatMessages } = await import("@shared/schema");
    // Only mark messages as read if they were NOT sent by the current user
    // This ensures proper unread count tracking per-user
    await db
      .update(chatMessages)
      .set({ isRead: 1, read: 1, readAt: new Date(), status: "read" })
      .where(
        and(
          eq(chatMessages.conversationId, conversationId),
          not(eq(chatMessages.senderId, userId))
        )
      );
  }

  async markMessageAsNotified(messageId: string): Promise<void> {
    const { chatMessages } = await import("@shared/schema");
    await db
      .update(chatMessages)
      .set({ isNotified: 1 })
      .where(eq(chatMessages.id, messageId));
  }

  async getUnnotifiedMessages(userId: string): Promise<any[]> {
    const { chatMessages } = await import("@shared/schema");
    return db
      .select()
      .from(chatMessages)
      .where(
        and(
          not(eq(chatMessages.senderId, userId)),
          eq(chatMessages.isNotified, 0)
        )
      )
      .orderBy(desc(chatMessages.createdAt));
  }

  async getUnreadConversationCount(conversationId: string, userId: string): Promise<number> {
    const { chatMessages } = await import("@shared/schema");
    const [result] = await db
      .select({ count: count() })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.conversationId, conversationId), 
          not(eq(chatMessages.senderId, userId)),
          eq(chatMessages.isRead, 0)
        )
      );
    return result?.count || 0;
  }

  async getVizoUnreadConversationCount(conversationId: string, userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(vizoMessages)
      .where(
        and(
          eq(vizoMessages.conversationId, conversationId), 
          not(eq(vizoMessages.senderId, userId)),
          eq(vizoMessages.isRead, 0)
        )
      );
    return result?.count || 0;
  }

  async getMechanicUnreadCount(mechanicId: string): Promise<number> {
    const { chatConversations, chatMessages, mechanics } = await import("@shared/schema");
    
    // Get mechanic to find their user ID (for receiving messages as a user)
    const mechanic = await db.select().from(mechanics).where(eq(mechanics.id, mechanicId)).limit(1);
    if (!mechanic || mechanic.length === 0) return 0;
    
    const mechanicUserId = mechanic[0].userId;
    
    // Count unread messages for this mechanic (mechanic is the receiver, customers are senders)
    const [result] = await db
      .select({ count: count() })
      .from(chatMessages)
      .innerJoin(chatConversations, eq(chatMessages.conversationId, chatConversations.id))
      .where(
        and(
          eq(chatConversations.mechanicId, mechanicId),
          not(eq(chatMessages.senderId, mechanicUserId)),
          eq(chatMessages.isRead, 0)
        )
      );
    return result?.count || 0;
  }

  // Mark vizo messages as delivered
  async markVizoMessagesDelivered(conversationId: string): Promise<void> {
    await db
      .update(vizoMessages)
      .set({ delivered: 1, status: "delivered", deliveredAt: new Date() })
      .where(eq(vizoMessages.conversationId, conversationId));
  }

  // Mark vizo messages as read - only mark messages NOT sent by the current user
  async markVizoMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    await db
      .update(vizoMessages)
      .set({ read: 1, isRead: 1, status: "read", readAt: new Date() })
      .where(
        and(
          eq(vizoMessages.conversationId, conversationId),
          not(eq(vizoMessages.senderId, userId))
        )
      );
  }

  // Mark chat messages as delivered
  async markChatMessagesDelivered(conversationId: string): Promise<void> {
    const { chatMessages } = await import("@shared/schema");
    await db
      .update(chatMessages)
      .set({ delivered: 1, status: "delivered", deliveredAt: new Date() })
      .where(eq(chatMessages.conversationId, conversationId));
  }

  // Mark chat messages as read
  async markChatMessagesAsRead(conversationId: string): Promise<void> {
    const { chatMessages } = await import("@shared/schema");
    await db
      .update(chatMessages)
      .set({ read: 1, isRead: 1, status: "read", readAt: new Date() })
      .where(eq(chatMessages.conversationId, conversationId));
  }

  // Predictive maintenance operations
  async createPredictiveMaintenancePrediction(prediction: InsertPredictiveMaintenancePrediction): Promise<PredictiveMaintenancePrediction> {
    const [newPrediction] = await db.insert(predictiveMaintenancePredictions).values(prediction).returning();
    return newPrediction;
  }

  async getPredictiveMaintenancePredictions(vehicleId: string): Promise<PredictiveMaintenancePrediction[]> {
    return db.select().from(predictiveMaintenancePredictions).where(eq(predictiveMaintenancePredictions.vehicleId, vehicleId));
  }

  async updatePredictiveMaintenancePrediction(id: string, data: Partial<PredictiveMaintenancePrediction>): Promise<PredictiveMaintenancePrediction | undefined> {
    const [updated] = await db
      .update(predictiveMaintenancePredictions)
      .set(data)
      .where(eq(predictiveMaintenancePredictions.id, id))
      .returning();
    return updated;
  }

  async deletePredictiveMaintenancePrediction(id: string): Promise<void> {
    await db.delete(predictiveMaintenancePredictions).where(eq(predictiveMaintenancePredictions.id, id));
  }

  async getSystemHealthScore(vehicleId: string): Promise<SystemHealthScore | undefined> {
    const [score] = await db.select().from(systemHealthScores).where(eq(systemHealthScores.vehicleId, vehicleId));
    return score;
  }

  async createSystemHealthScore(score: InsertSystemHealthScore): Promise<SystemHealthScore> {
    const [newScore] = await db.insert(systemHealthScores).values(score).returning();
    return newScore;
  }

  async updateSystemHealthScore(id: string, data: Partial<SystemHealthScore>): Promise<SystemHealthScore | undefined> {
    const [updated] = await db
      .update(systemHealthScores)
      .set(data)
      .where(eq(systemHealthScores.id, id))
      .returning();
    return updated;
  }

  async getMaintenanceForecasts(vehicleId: string): Promise<MaintenanceForecast[]> {
    return db.select().from(maintenanceForecasts).where(eq(maintenanceForecasts.vehicleId, vehicleId));
  }

  async createMaintenanceForecast(forecast: InsertMaintenanceForecast): Promise<MaintenanceForecast> {
    const [newForecast] = await db.insert(maintenanceForecasts).values(forecast).returning();
    return newForecast;
  }

  async updateMaintenanceForecast(id: string, data: Partial<MaintenanceForecast>): Promise<MaintenanceForecast | undefined> {
    const [updated] = await db
      .update(maintenanceForecasts)
      .set(data)
      .where(eq(maintenanceForecasts.id, id))
      .returning();
    return updated;
  }

  async deleteMaintenanceForecast(id: string): Promise<void> {
    await db.delete(maintenanceForecasts).where(eq(maintenanceForecasts.id, id));
  }

  async createPredictiveAnalytics(analytics: InsertPredictiveAnalytics): Promise<PredictiveAnalytics> {
    const [newAnalytics] = await db.insert(predictiveAnalytics).values(analytics).returning();
    return newAnalytics;
  }

  async getPredictiveAnalytics(vehicleId: string): Promise<PredictiveAnalytics[]> {
    return db.select().from(predictiveAnalytics).where(eq(predictiveAnalytics.vehicleId, vehicleId));
  }

  async updatePredictiveAnalytics(id: string, data: Partial<PredictiveAnalytics>): Promise<PredictiveAnalytics | undefined> {
    const [updated] = await db
      .update(predictiveAnalytics)
      .set(data)
      .where(eq(predictiveAnalytics.id, id))
      .returning();
    return updated;
  }

  async deletePredictiveAnalytics(id: string): Promise<void> {
    await db.delete(predictiveAnalytics).where(eq(predictiveAnalytics.id, id));
  }

  async recalculateVehicleAnalytics(userId: string, vehicleId: string): Promise<PredictiveAnalytics | null> {
    const vehicle = await this.getVehicle(vehicleId);
    if (!vehicle) return null;

    const maintenanceRecords = await this.getMaintenanceRecords(userId, vehicleId);
    
    const currentMileage = vehicle.currentMileage || 0;
    const vehicleAge = new Date().getFullYear() - vehicle.year;
    
    const drivingBehavior = vehicle.drivingBehavior || 'normal';
    const drivingBehaviorAnalysis = {
      pattern: drivingBehavior,
      description: drivingBehavior === 'aggressive' ? 'Aggressive driving detected' :
        drivingBehavior === 'highway' ? 'Mostly highway driving' : 'Normal driving patterns'
    };
    
    const fuelEfficiencyTrends = {
      trend: currentMileage > 100000 ? 'decreasing' : currentMileage > 50000 ? 'stable' : 'optimal',
      description: currentMileage > 100000 ? 'Slight decrease expected' :
        currentMileage > 50000 ? 'Optimal efficiency maintained' : 'Excellent efficiency'
    };
    
    const knownWeakPoints = vehicleAge > 10 ? ['Age-related wear on suspension and seals', 'Component degradation'] :
      vehicleAge > 5 ? ['Monitor timing belt and water pump'] : [];
    
    const anomalies: string[] = [];
    if (currentMileage > 150000) anomalies.push('High mileage vehicle');
    if (vehicleAge > 15) anomalies.push('Aging vehicle components');
    
    const recentMaintenanceCount = maintenanceRecords.filter(r => {
      const recordDate = new Date(r.date);
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      return recordDate > sixMonthsAgo;
    }).length;
    
    const recommendedActions = recentMaintenanceCount === 0 
      ? ['Schedule routine inspection', 'Check fluid levels']
      : ['Continue regular maintenance schedule'];
    
    const baseRisk = Math.min(100, Math.round((vehicleAge * 3) + (currentMileage / 5000)));
    const summaryInsight = baseRisk < 30 ? 'Excellent' : baseRisk < 50 ? 'Good' : baseRisk < 70 ? 'Fair' : 'Needs Attention';
    
    const performanceFlags: string[] = [];
    if (currentMileage > 100000) performanceFlags.push('high-mileage');
    if (vehicleAge > 10) performanceFlags.push('aging-vehicle');

    const analyticsData = {
      vehicleId,
      drivingBehaviorAnalysis,
      wearPatterns: { mileage: currentMileage, age: vehicleAge },
      fuelEfficiencyTrends,
      knownWeakPoints,
      anomaliesDetected: anomalies,
      recommendedActions,
      summaryInsight,
      performanceFlags,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };
    
    const existing = await this.getPredictiveAnalytics(vehicleId);
    if (existing && existing.length > 0) {
      const updated = await this.updatePredictiveAnalytics(existing[0].id, analyticsData);
      return updated || null;
    } else {
      // Add userId for the insert since it's required by the database
      const insertData = {
        ...analyticsData,
        userId,
      };
      const [created] = await db.insert(predictiveAnalytics).values(insertData as any).returning();
      return created;
    }
  }

  // Vehicle document operations
  async createVehicleDocument(document: InsertVehicleDocument): Promise<VehicleDocument> {
    const [newDoc] = await db.insert(vehicleDocuments).values(document).returning();
    return newDoc;
  }

  async getVehicleDocuments(vehicleId: string): Promise<VehicleDocument[]> {
    return db.select({
      id: vehicleDocuments.id,
      userId: vehicleDocuments.userId,
      vehicleId: vehicleDocuments.vehicleId,
      maintenanceRecordId: vehicleDocuments.maintenanceRecordId,
      fileName: vehicleDocuments.fileName,
      fileType: vehicleDocuments.fileType,
      fileSize: vehicleDocuments.fileSize,
      fileUrl: vehicleDocuments.fileUrl,
      uploadedAt: vehicleDocuments.uploadedAt,
      documentType: vehicleDocuments.documentType,
    }).from(vehicleDocuments).where(eq(vehicleDocuments.vehicleId, vehicleId));
  }

  async deleteVehicleDocument(id: string): Promise<void> {
    await db.delete(vehicleDocuments).where(eq(vehicleDocuments.id, id));
  }

  // Friend messaging operations
  async getOrCreateFriendConversation(userId1: string, userId2: string): Promise<VizoConversation> {
    const [u1, u2] = userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];
    
    let [conversation] = await db
      .select()
      .from(vizoConversations)
      .where(and(eq(vizoConversations.user1Id, u1), eq(vizoConversations.user2Id, u2)));
    
    if (!conversation) {
      [conversation] = await db
        .insert(vizoConversations)
        .values({ user1Id: u1, user2Id: u2 })
        .returning();
    }
    
    return conversation;
  }

  async getOrCreateVizoConversation(currentUserId: string, targetUserId: string): Promise<{ id: string; participants: User[]; messages: any[] }> {
    if (currentUserId === targetUserId) throw new Error("Cannot DM yourself");

    const [u1, u2] = currentUserId < targetUserId ? [currentUserId, targetUserId] : [targetUserId, currentUserId];
    
    let [conversation] = await db
      .select()
      .from(vizoConversations)
      .where(and(eq(vizoConversations.user1Id, u1), eq(vizoConversations.user2Id, u2)));
    
    if (!conversation) {
      [conversation] = await db
        .insert(vizoConversations)
        .values({ user1Id: u1, user2Id: u2 })
        .returning();
    }

    // Get participants
    const [user1, user2] = await Promise.all([
      this.getUser(u1),
      this.getUser(u2)
    ]);

    // Get messages ordered by createdAt
    const messages = await db
      .select()
      .from(vizoMessages)
      .where(eq(vizoMessages.conversationId, conversation.id))
      .orderBy(asc(vizoMessages.createdAt));

    return {
      id: conversation.id,
      participants: [user1, user2].filter(Boolean) as User[],
      messages: messages.map(msg => ({
        id: msg.id,
        senderId: msg.senderId,
        content: msg.content,
        createdAt: msg.createdAt,
      }))
    };
  }

  async getFriendConversation(conversationId: string): Promise<VizoConversation | undefined> {
    const [conv] = await db
      .select()
      .from(vizoConversations)
      .where(eq(vizoConversations.id, conversationId));
    return conv;
  }

  async getFriendConversations(userId: string): Promise<(VizoConversation & { otherUser?: User; lastMessage?: string })[]> {
    const convs = await db
      .select()
      .from(vizoConversations)
      .where(or(eq(vizoConversations.user1Id, userId), eq(vizoConversations.user2Id, userId)))
      .orderBy(desc(vizoConversations.lastMessageAt));
    
    return convs;
  }

  async sendFriendMessage(conversationId: string, senderId: string, content: string, type: string = "text", imageUrl?: string): Promise<any> {
    const [message] = await db
      .insert(vizoMessages)
      .values({ conversationId, senderId, content, type, imageUrl, channel: "vizo" })
      .returning();
    
    await db
      .update(vizoConversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(vizoConversations.id, conversationId));
    
    return message;
  }

  async sendChatMessage(conversationId: string, senderId: string, content: string, type: string = "text", imageUrl?: string): Promise<any> {
    const [message] = await db
      .insert(chatMessages)
      .values({ conversationId, senderId, content, type, imageUrl })
      .returning();
    
    return message;
  }

  async getFriendMessages(conversationId: string, limit = 50): Promise<any[]> {
    // Get the most recent messages (ordered DESC) then reverse to display chronologically
    const messages = await db
      .select()
      .from(vizoMessages)
      .where(eq(vizoMessages.conversationId, conversationId))
      .orderBy(desc(vizoMessages.createdAt))
      .limit(limit);
    
    // Reverse to show oldest-to-newest order for display
    return messages.reverse();
  }


  async getUserFriends(userId: string): Promise<(User & { lastMessage?: string; lastMessageAt?: Date })[]> {
    const user = await this.getUser(userId);
    if (!user || !user.friends) return [];
    
    const friendIds = (user.friends as string[]).slice(0, 20);
    return this.getUsersByIds(friendIds);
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

  // Follow operations
  async followUser(followerId: string, followingId: string): Promise<any> {
    const [follow] = await db
      .insert(userFollows)
      .values({ followerId, followingId })
      .onConflictDoNothing()
      .returning();
    return follow || { followerId, followingId };
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db
      .delete(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followingId, followingId)));
  }

  async getFollowing(userId: string): Promise<User[]> {
    const follows = await db
      .select({ followingId: userFollows.followingId })
      .from(userFollows)
      .where(eq(userFollows.followerId, userId));
    
    const userIds = follows.map(f => f.followingId);
    if (userIds.length === 0) return [];
    return this.getUsersByIds(userIds);
  }

  async getFollowers(userId: string): Promise<User[]> {
    const follows = await db
      .select({ followerId: userFollows.followerId })
      .from(userFollows)
      .where(eq(userFollows.followingId, userId));
    
    const userIds = follows.map(f => f.followerId);
    if (userIds.length === 0) return [];
    return this.getUsersByIds(userIds);
  }

  async getMutuals(userId: string): Promise<User[]> {
    const mutuals = await db
      .select({ userId: userFollows.followerId })
      .from(userFollows)
      .where(
        and(
          eq(userFollows.followingId, userId),
          sql`EXISTS (
            SELECT 1 FROM ${userFollows} uf2
            WHERE uf2.follower_id = ${userId}
            AND uf2.following_id = ${userFollows.followerId}
          )`
        )
      );
    
    const userIds = mutuals.map(m => m.userId);
    if (userIds.length === 0) return [];
    return this.getUsersByIds(userIds);
  }

  async checkMutualFollow(userId1: string, userId2: string): Promise<boolean> {
    const [mutual] = await db
      .select()
      .from(userFollows)
      .where(and(eq(userFollows.followerId, userId1), eq(userFollows.followingId, userId2)))
      .limit(1);
    
    if (!mutual) return false;
    
    const [mutual2] = await db
      .select()
      .from(userFollows)
      .where(and(eq(userFollows.followerId, userId2), eq(userFollows.followingId, userId1)))
      .limit(1);
    
    return !!mutual2;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [follow] = await db
      .select()
      .from(userFollows)
      .where(and(eq(userFollows.followerId, followerId), eq(userFollows.followingId, followingId)))
      .limit(1);
    return !!follow;
  }

  async getFollowCounts(userId: string): Promise<{ following: number; followers: number }> {
    const [followingCount] = await db
      .select({ count: count() })
      .from(userFollows)
      .where(eq(userFollows.followerId, userId));
    
    const [followersCount] = await db
      .select({ count: count() })
      .from(userFollows)
      .where(eq(userFollows.followingId, userId));
    
    return {
      following: followingCount?.count || 0,
      followers: followersCount?.count || 0,
    };
  }

  // Service Pricing operations
  async getServicePricing(mechanicId: string) {
    return [];
  }

  async createServicePricing() {
    return null;
  }

  async updateServicePricing() {
    return null;
  }

  async deleteServicePricing() {}

  // AI Chat operations - now persistent in database
  async getAiChatMessages(userId: string, limit = 50): Promise<any[]> {
    const messages = await db
      .select()
      .from(aiMessages)
      .where(eq(aiMessages.userId, userId))
      .orderBy(asc(aiMessages.createdAt))
      .limit(limit);
    return messages;
  }

  async createAiChatMessage(message: { role: string; content: string; imageUrl?: string }, userId: string): Promise<any> {
    const [created] = await db
      .insert(aiMessages)
      .values({
        userId,
        role: message.role,
        content: message.content,
        imageUrl: message.imageUrl || null,
      })
      .returning();
    return created;
  }

  async getUserUnreadCount(userId: string): Promise<number> {
    try {
      // Count unread vizo messages for the user (as receiver)
      const [result] = await db
        .select({ count: count() })
        .from(vizoMessages)
        .where(
          and(
            not(eq(vizoMessages.senderId, userId)),
            eq(vizoMessages.isRead, 0)
          )
        );
      return result?.count || 0;
    } catch (error) {
      // Fallback for DB errors
      return 0;
    }
  }


  // Vehicle knowledge operations
  async getAllUniqueMakesModels(): Promise<any[]> {
    try {
      const result = await db
        .select({
          make: vehicles.make,
          model: vehicles.model,
          year: vehicles.year,
          count: sql<number>`count(*) OVER (PARTITION BY ${vehicles.make}, ${vehicles.model})`,
        })
        .from(vehicles)
        .limit(100);

      const grouped: Record<string, any> = {};
      result.forEach(row => {
        const key = `${row.make}-${row.model}`;
        if (!grouped[key]) {
          grouped[key] = {
            make: row.make,
            model: row.model,
            years: [],
            count: row.count || 1,
          };
        }
        if (!grouped[key].years.includes(row.year)) {
          grouped[key].years.push(row.year);
        }
      });

      return Object.values(grouped);
    } catch (error) {
      return [];
    }
  }

  async getSystemHealthScores(vehicleId: string): Promise<SystemHealthScore | undefined> {
    try {
      const [score] = await db
        .select()
        .from(systemHealthScores)
        .where(eq(systemHealthScores.vehicleId, vehicleId));
      return score;
    } catch (error) {
      return undefined;
    }
  }

  async getAllSystemHealthScores(vehicleId: string): Promise<SystemHealthScore[]> {
    try {
      return await db
        .select()
        .from(systemHealthScores)
        .where(eq(systemHealthScores.vehicleId, vehicleId));
    } catch (error) {
      return [];
    }
  }

  async updateSystemHealthAfterMaintenance(userId: string, vehicleId: string, category: string, partName?: string): Promise<{ newHealth: number; previousHealth: number; category: string }> {
    // Full replacement items set health to 100%
    const FULL_REPLACEMENT_ITEMS = [
      "Brake Pads", "Rotors", "Tire Replacement", "Battery Replacement",
      "Timing Belt", "Alternator", "Starter", "Muffler Replacement",
      "Shocks", "Struts", "Fuel Pump", "Steering Rack Service",
      "Water Pump", "Radiator Service", "Cabin Filter", "Engine Air Filter"
    ];
    
    // Standard boosts for general maintenance
    const HEALTH_BOOSTS: Record<string, number> = {
      "Brakes": 25,
      "Tires": 25,
      "Cooling": 30,
      "Electrical": 20,
      "Engine": 25,
      "Battery": 35,
      "Transmission": 25,
      "Fuel": 25,
      "Suspension": 25,
      "Air Filters": 20,
      "Exhaust": 20,
      "Steering": 20,
    };

    // Check if this is a full replacement
    const isFullReplacement = partName && FULL_REPLACEMENT_ITEMS.some(
      item => partName.toLowerCase().includes(item.toLowerCase())
    );
    
    const boost = isFullReplacement ? 100 : (HEALTH_BOOSTS[category] || 15);

    try {
      const [existing] = await db
        .select()
        .from(systemHealthScores)
        .where(and(
          eq(systemHealthScores.vehicleId, vehicleId),
          eq(systemHealthScores.systemName, category)
        ));

      const previousHealth = existing?.healthScore || 50;
      const newHealth = isFullReplacement ? 100 : Math.min(100, previousHealth + boost);

      if (existing) {
        await db
          .update(systemHealthScores)
          .set({ 
            healthScore: newHealth,
            lastAssessedAt: new Date(),
            updatedAt: new Date()
          })
          .where(eq(systemHealthScores.id, existing.id));
      } else {
        await db.insert(systemHealthScores).values({
          userId,
          vehicleId,
          systemName: category,
          healthScore: newHealth,
          baseline: 50,
          lastAssessedAt: new Date(),
        });
      }

      return { newHealth, previousHealth, category };
    } catch (error) {
      console.error("Error updating system health after maintenance:", error);
      return { newHealth: 0, previousHealth: 0, category };
    }
  }

  // Vizo view count increment
  async incrementVizoViewCount(vizoId: string): Promise<void> {
    try {
      const vizo = await this.getVizo(vizoId);
      if (vizo) {
        const newViewCount = (vizo.viewCount || 0) + 1;
        await db
          .update(userVizos)
          .set({ viewCount: newViewCount })
          .where(eq(userVizos.id, vizoId));
      }
    } catch (error) {
      console.error("Failed to increment vizo view count:", error);
    }
  }

  // Clear AI chat history for a user
  async clearAiChatHistory(userId: string): Promise<void> {
    await db.delete(aiMessages).where(eq(aiMessages.userId, userId));
    this.aiChatSessions.delete(userId);
  }

  // Get recent maintenance records
  async getRecentMaintenanceRecords(userId: string, limit = 10): Promise<MaintenanceRecord[]> {
    try {
      return await db
        .select()
        .from(maintenanceRecords)
        .where(eq(maintenanceRecords.userId, userId))
        .orderBy(desc(maintenanceRecords.createdAt))
        .limit(limit);
    } catch (error) {
      console.error("Failed to fetch recent maintenance records:", error);
      return [];
    }
  }

  // Estimate market value for a vehicle (instant calculation, no DB queries)
  estimateMarketValue(vehicle: Vehicle): number {
    try {
      // Simple valuation formula: newer cars worth more, mileage reduces value
      const currentYear = new Date().getFullYear();
      const vehicleAge = currentYear - (vehicle.year || currentYear);
      const mileage = vehicle.currentMileage || 0;
      
      // Base value depends on year (newer = more valuable)
      let baseValue = 25000; // Default base
      if (vehicleAge <= 2) baseValue = 35000;
      else if (vehicleAge <= 5) baseValue = 28000;
      else if (vehicleAge <= 10) baseValue = 18000;
      else if (vehicleAge > 10) baseValue = 10000;

      // Depreciation based on mileage (0.10 per mile)
      const mileageDeduction = Math.min(mileage * 0.10, baseValue * 0.7);
      
      // Age depreciation: 10% per year, capped at 80%
      const ageDepreciation = Math.min(vehicleAge * 0.10, 0.80);
      const estimatedValue = baseValue * (1 - ageDepreciation) - mileageDeduction;

      return Math.max(estimatedValue, 1000); // Minimum $1000
    } catch (error) {
      console.error("Failed to estimate market value:", error);
      return 0;
    }
  }

  // Get bookings for a mechanic (returns ALL including canceled for filtering in dashboard)
  async getBookingsByMechanic(mechanicId: string): Promise<any[]> {
    try {
      return await db.select().from(bookings).where(eq(bookings.mechanicId, mechanicId));
    } catch (error) {
      console.error("Failed to get bookings for mechanic:", error);
      return [];
    }
  }

  // Get active bookings for a mechanic (excludes canceled)
  async getActiveMechanicBookings(mechanicId: string): Promise<any[]> {
    try {
      const { ne } = await import("drizzle-orm");
      return await db.select().from(bookings).where(
        and(eq(bookings.mechanicId, mechanicId), ne(bookings.status, "canceled"))
      );
    } catch (error) {
      console.error("Failed to get active bookings for mechanic:", error);
      return [];
    }
  }

  // Services catalog operations - use in-memory predefined services
  async getServicesCatalog(): Promise<any[]> {
    return PREDEFINED_SERVICES;
  }

  async getMechanicServices(mechanicId: string): Promise<any[]> {
    try {
      const pricing = await db.select().from(servicePricing)
        .where(eq(servicePricing.mechanicId, mechanicId));
      return pricing;
    } catch (error) {
      console.error("Failed to get mechanic services:", error);
      return [];
    }
  }

  async updateOrCreateMechanicService(mechanicId: string, serviceName: string, data: Partial<any>): Promise<any> {
    try {
      const existing = await db.select().from(servicePricing)
        .where(and(
          eq(servicePricing.mechanicId, mechanicId),
          eq(servicePricing.serviceName, serviceName)
        ));
      
      if (existing.length > 0) {
        const [result] = await db.update(servicePricing)
          .set({ ...data, updatedAt: new Date() })
          .where(and(
            eq(servicePricing.mechanicId, mechanicId),
            eq(servicePricing.serviceName, serviceName)
          ))
          .returning();
        return result;
      } else {
        const [result] = await db.insert(servicePricing)
          .values({
            mechanicId,
            serviceName,
            ...data,
          })
          .returning();
        return result;
      }
    } catch (error) {
      console.error("Failed to update/create mechanic service:", error);
      throw error;
    }
  }

  async updateMechanicService(serviceId: string, data: Partial<any>): Promise<any> {
    try {
      const [result] = await db.update(servicePricing)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(servicePricing.id, serviceId))
        .returning();
      return result;
    } catch (error) {
      console.error("Failed to update mechanic service:", error);
      throw error;
    }
  }

  // Seller profile operations
  async getSellerProfile(userId: string): Promise<SellerProfile | undefined> {
    const [profile] = await db.select().from(sellerProfiles).where(eq(sellerProfiles.userId, userId));
    return profile;
  }

  async createSellerProfile(profile: InsertSellerProfile): Promise<SellerProfile> {
    const [result] = await db.insert(sellerProfiles).values(profile).returning();
    return result;
  }

  async updateSellerProfile(userId: string, data: Partial<SellerProfile>): Promise<SellerProfile | undefined> {
    const [result] = await db.update(sellerProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(sellerProfiles.userId, userId))
      .returning();
    return result;
  }

  // Dismissed maintenance operations
  async dismissMaintenanceItem(data: InsertDismissedMaintenance): Promise<DismissedMaintenance> {
    const [result] = await db.insert(dismissedMaintenance).values(data).returning();
    return result;
  }

  async getDismissedItems(vehicleId: string): Promise<DismissedMaintenance[]> {
    return await db.select().from(dismissedMaintenance).where(eq(dismissedMaintenance.vehicleId, vehicleId));
  }

  async clearDismissedItem(dismissedId: string): Promise<void> {
    await db.delete(dismissedMaintenance).where(eq(dismissedMaintenance.id, dismissedId));
  }

  async clearDismissedItemByMatch(vehicleId: string, category: string, partName?: string): Promise<void> {
    const query = partName
      ? and(eq(dismissedMaintenance.vehicleId, vehicleId), eq(dismissedMaintenance.category, category), eq(dismissedMaintenance.partName, partName))
      : and(eq(dismissedMaintenance.vehicleId, vehicleId), eq(dismissedMaintenance.category, category));
    await db.delete(dismissedMaintenance).where(query);
  }

  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    console.log("[Storage] Creating notification:", notification);
    const [result] = await db.insert(notifications).values({ ...notification, read: false }).returning();
    console.log("[Storage] Notification created:", result);
    return result;
  }

  async getNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    return db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, notificationId));
  }

  async clearAllNotifications(userId: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.userId, userId));
  }

  async deleteNotification(notificationId: string): Promise<void> {
    await db.delete(notifications).where(eq(notifications.id, notificationId));
  }

  // Saved Reels operations
  async saveReel(userId: string, vizoId: string): Promise<SavedReel> {
    const [result] = await db.insert(savedReels).values({ userId, vizoId }).returning();
    return result;
  }

  async unsaveReel(userId: string, vizoId: string): Promise<void> {
    await db.delete(savedReels).where(and(eq(savedReels.userId, userId), eq(savedReels.vizoId, vizoId)));
  }

  async getSavedReels(userId: string, limit: number = 50): Promise<SavedReel[]> {
    return db.select().from(savedReels)
      .where(eq(savedReels.userId, userId))
      .orderBy(desc(savedReels.savedAt))
      .limit(limit);
  }

  async isReelSaved(userId: string, vizoId: string): Promise<boolean> {
    const [result] = await db.select().from(savedReels)
      .where(and(eq(savedReels.userId, userId), eq(savedReels.vizoId, vizoId)))
      .limit(1);
    return !!result;
  }

  // Vehicle Browsing History operations
  async trackVehicleView(userId: string, vehicleId: string): Promise<VehicleBrowsingHistory> {
    const existing = await db.select().from(vehicleBrowsingHistory)
      .where(and(eq(vehicleBrowsingHistory.userId, userId), eq(vehicleBrowsingHistory.vehicleId, vehicleId)))
      .limit(1);
    
    if (existing.length > 0) {
      const [updated] = await db.update(vehicleBrowsingHistory)
        .set({ 
          viewCount: existing[0].viewCount + 1,
          lastViewedAt: new Date()
        })
        .where(and(eq(vehicleBrowsingHistory.userId, userId), eq(vehicleBrowsingHistory.vehicleId, vehicleId)))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(vehicleBrowsingHistory)
        .values({ userId, vehicleId, lastViewedAt: new Date() })
        .returning();
      return created;
    }
  }

  async getRecommendedVehicles(userId: string, limit: number = 5): Promise<Vehicle[]> {
    // Get user's browsing history
    const history = await db.select().from(vehicleBrowsingHistory)
      .where(eq(vehicleBrowsingHistory.userId, userId))
      .orderBy(desc(vehicleBrowsingHistory.lastViewedAt))
      .limit(10);
    
    if (history.length === 0) return [];
    
    // Get details of viewed vehicles
    const viewedVehicleIds = history.map(h => h.vehicleId);
    const viewedVehicles = await db.select().from(vehicles)
      .where(sql`${vehicles.id} IN (${sql.join(viewedVehicleIds)})`);
    
    if (viewedVehicles.length === 0) return [];
    
    // Extract common attributes from browsed vehicles
    const makes = Array.from(new Set(viewedVehicles.map(v => v.make)));
    const types = Array.from(new Set(viewedVehicles.map(v => v.vehicleType)));
    const avgYear = Math.round(viewedVehicles.reduce((sum, v) => sum + v.year, 0) / viewedVehicles.length);
    
    // Get recommendations matching similar vehicles (but excluding already viewed)
    const recommendations = await db.select().from(vehicles)
      .where(
        and(
          not(sql`${vehicles.id} IN (${sql.join(viewedVehicleIds)})`),
          or(
            sql`${vehicles.make} IN (${sql.join(makes)})`,
            sql`${vehicles.vehicleType} IN (${sql.join(types)})`,
            sql`${vehicles.year} BETWEEN ${avgYear - 5} AND ${avgYear + 5}`
          )
        )
      )
      .orderBy(desc(vehicles.createdAt))
      .limit(limit);
    
    return recommendations;
  }

  // Friend Request operations
  async createFriendRequest(senderId: string, receiverId: string): Promise<FriendRequest> {
    console.log("[DEBUG] createFriendRequest called with:", { senderId, receiverId });
    try {
      // Check if a pending or accepted friend request already exists to prevent duplicates
      const [existing] = await db.select().from(friendRequests)
        .where(
          and(
            eq(friendRequests.senderId, senderId),
            eq(friendRequests.receiverId, receiverId),
            or(
              eq(friendRequests.status, "pending"),
              eq(friendRequests.status, "accepted")
            )
          )
        );
      
      if (existing) {
        console.log("[DEBUG] createFriendRequest - returning existing request:", existing.id);
        return existing;
      }
      
      const [request] = await db.insert(friendRequests).values({
        senderId,
        receiverId,
        status: "pending",
      }).returning();
      console.log("[DEBUG] createFriendRequest inserted:", { id: request?.id, senderId: request?.senderId, receiverId: request?.receiverId, status: request?.status });
      return request;
    } catch (error) {
      console.error("[DEBUG] createFriendRequest error:", error);
      throw error;
    }
  }

  async getFriendRequestsByReceiver(receiverId: string): Promise<FriendRequest[]> {
    console.log("[DEBUG] getFriendRequestsByReceiver called with receiverId:", receiverId);
    const results = await db.select().from(friendRequests)
      .where(and(eq(friendRequests.receiverId, receiverId), eq(friendRequests.status, "pending")));
    console.log("[DEBUG] getFriendRequestsByReceiver results:", results);
    return results;
  }

  async getFriendRequestStatus(senderId: string, receiverId: string): Promise<FriendRequest | undefined> {
    const [request] = await db.select().from(friendRequests)
      .where(and(eq(friendRequests.senderId, senderId), eq(friendRequests.receiverId, receiverId)));
    return request;
  }

  async acceptFriendRequest(senderId: string, receiverId: string): Promise<void> {
    await db.update(friendRequests)
      .set({ status: "accepted" })
      .where(and(eq(friendRequests.senderId, senderId), eq(friendRequests.receiverId, receiverId)));
  }

  async rejectFriendRequest(senderId: string, receiverId: string): Promise<void> {
    await db.delete(friendRequests)
      .where(and(eq(friendRequests.senderId, senderId), eq(friendRequests.receiverId, receiverId)));
  }

  // Vehicle Valuation operations
  async getVehicleValuation(vehicleId: string): Promise<VehicleValuation | undefined> {
    const [valuation] = await db.select().from(vehicleValuations)
      .where(eq(vehicleValuations.vehicleId, vehicleId));
    return valuation;
  }

  async upsertVehicleValuation(valuation: InsertVehicleValuation): Promise<VehicleValuation> {
    const [result] = await db.insert(vehicleValuations)
      .values(valuation)
      .onConflictDoUpdate({
        target: vehicleValuations.vehicleId,
        set: {
          ...valuation,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getValuationsNeedingRefresh(): Promise<VehicleValuation[]> {
    const now = new Date();
    return await db.select().from(vehicleValuations)
      .where(
        or(
          sql`${vehicleValuations.nextRefreshDue} < ${now}`,
          sql`${vehicleValuations.nextRefreshDue} IS NULL`
        )
      )
      .limit(50);
  }

  // =====================================================
  // EVOSYNC L4 AI PROFILE OPERATIONS
  // =====================================================

  async getUserAiProfile(userId: string): Promise<UserAiProfile | undefined> {
    const [profile] = await db.select().from(userAiProfiles)
      .where(eq(userAiProfiles.userId, userId));
    return profile;
  }

  async upsertUserAiProfile(profile: InsertUserAiProfile): Promise<UserAiProfile> {
    const [result] = await db.insert(userAiProfiles)
      .values(profile)
      .onConflictDoUpdate({
        target: userAiProfiles.userId,
        set: {
          ...profile,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getVehicleAiProfile(vehicleId: string): Promise<VehicleAiProfile | undefined> {
    const [profile] = await db.select().from(vehicleAiProfiles)
      .where(eq(vehicleAiProfiles.vehicleId, vehicleId));
    return profile;
  }

  async upsertVehicleAiProfile(profile: InsertVehicleAiProfile): Promise<VehicleAiProfile> {
    const [result] = await db.insert(vehicleAiProfiles)
      .values(profile)
      .onConflictDoUpdate({
        target: vehicleAiProfiles.vehicleId,
        set: {
          ...profile,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  // =====================================================
  // AI ALERTS OPERATIONS
  // =====================================================

  async getActiveAiAlerts(userId: string): Promise<AiAlert[]> {
    return await db.select().from(aiAlerts)
      .where(
        and(
          eq(aiAlerts.userId, userId),
          eq(aiAlerts.status, "active")
        )
      )
      .orderBy(desc(aiAlerts.createdAt));
  }

  async getAiAlertsByVehicle(vehicleId: string): Promise<AiAlert[]> {
    return await db.select().from(aiAlerts)
      .where(
        and(
          eq(aiAlerts.vehicleId, vehicleId),
          eq(aiAlerts.status, "active")
        )
      )
      .orderBy(desc(aiAlerts.createdAt));
  }

  async createAiAlert(alert: InsertAiAlert): Promise<AiAlert> {
    const [result] = await db.insert(aiAlerts)
      .values(alert)
      .returning();
    return result;
  }

  async dismissAiAlert(alertId: string): Promise<void> {
    await db.update(aiAlerts)
      .set({
        status: "dismissed",
        dismissedAt: new Date(),
      })
      .where(eq(aiAlerts.id, alertId));
  }

  async actionAiAlert(alertId: string): Promise<void> {
    await db.update(aiAlerts)
      .set({
        status: "actioned",
        actionedAt: new Date(),
      })
      .where(eq(aiAlerts.id, alertId));
  }

  async expireOldAlerts(): Promise<number> {
    const now = new Date();
    const result = await db.update(aiAlerts)
      .set({ status: "expired" })
      .where(
        and(
          eq(aiAlerts.status, "active"),
          sql`${aiAlerts.expiresAt} < ${now}`
        )
      )
      .returning();
    return result.length;
  }

  // =====================================================
  // MAINTENANCE PREDICTIONS OPERATIONS
  // =====================================================

  async createMaintenancePrediction(prediction: InsertMaintenancePrediction): Promise<MaintenancePrediction> {
    const [result] = await db.insert(maintenancePredictions)
      .values(prediction)
      .returning();
    return result;
  }

  async confirmPrediction(
    predictionId: string,
    maintenanceRecordId: string,
    actualMileage: number,
    actualDate: Date
  ): Promise<MaintenancePrediction> {
    // Get the prediction to calculate error metrics - must be pending
    const [prediction] = await db.select().from(maintenancePredictions)
      .where(
        and(
          eq(maintenancePredictions.id, predictionId),
          eq(maintenancePredictions.status, "pending")
        )
      );
    
    if (!prediction) {
      throw new Error(`Prediction ${predictionId} not found or already confirmed/expired`);
    }

    // Calculate error metrics
    const mileageError = prediction.predictedDueMileage
      ? actualMileage - prediction.predictedDueMileage
      : null;
    
    const daysError = prediction.predictedDueDate
      ? Math.round((actualDate.getTime() - prediction.predictedDueDate.getTime()) / (1000 * 60 * 60 * 24))
      : null;
    
    // Consider accurate if within 500 miles or 14 days
    const wasAccurate = (
      (mileageError !== null && Math.abs(mileageError) <= 500) ||
      (daysError !== null && Math.abs(daysError) <= 14)
    );

    // Guard update with status check to prevent double-confirm
    const updated = await db.update(maintenancePredictions)
      .set({
        status: "confirmed",
        maintenanceRecordId,
        actualServiceMileage: actualMileage,
        actualServiceDate: actualDate,
        mileageError,
        daysError,
        wasAccurate,
        confirmedAt: new Date(),
      })
      .where(
        and(
          eq(maintenancePredictions.id, predictionId),
          eq(maintenancePredictions.status, "pending")
        )
      )
      .returning();
    
    if (updated.length === 0) {
      throw new Error(`Prediction ${predictionId} was already confirmed by another process`);
    }
    
    return updated[0];
  }

  async getPendingPredictions(vehicleId: string): Promise<MaintenancePrediction[]> {
    return await db.select().from(maintenancePredictions)
      .where(
        and(
          eq(maintenancePredictions.vehicleId, vehicleId),
          eq(maintenancePredictions.status, "pending")
        )
      )
      .orderBy(desc(maintenancePredictions.createdAt));
  }

  async getPredictionAccuracyStats(vehicleId: string): Promise<{
    total: number;
    accurate: number;
    avgMileageError: number;
    avgDaysError: number;
  }> {
    const confirmed = await db.select().from(maintenancePredictions)
      .where(
        and(
          eq(maintenancePredictions.vehicleId, vehicleId),
          eq(maintenancePredictions.status, "confirmed")
        )
      );
    
    if (confirmed.length === 0) {
      return { total: 0, accurate: 0, avgMileageError: 0, avgDaysError: 0 };
    }

    const accurate = confirmed.filter(p => p.wasAccurate).length;
    const mileageErrors = confirmed.filter(p => p.mileageError !== null).map(p => Math.abs(p.mileageError!));
    const daysErrors = confirmed.filter(p => p.daysError !== null).map(p => Math.abs(p.daysError!));
    
    const avgMileageError = mileageErrors.length > 0
      ? mileageErrors.reduce((a, b) => a + b, 0) / mileageErrors.length
      : 0;
    const avgDaysError = daysErrors.length > 0
      ? daysErrors.reduce((a, b) => a + b, 0) / daysErrors.length
      : 0;

    return {
      total: confirmed.length,
      accurate,
      avgMileageError: Math.round(avgMileageError),
      avgDaysError: Math.round(avgDaysError),
    };
  }
}

export const storage = new DatabaseStorage();
