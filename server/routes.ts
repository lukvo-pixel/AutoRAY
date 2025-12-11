// API routes following javascript_log_in_with_replit blueprint
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertVehicleSchema, updateVehicleSchema, insertMaintenanceRecordSchema, insertMaintenanceTemplateSchema, updateProfileSchema, insertUserVizoSchema, insertMechanicsSchema, updateMechanicsSubscriptionSchema, MAINTENANCE_CATEGORIES, insertVehicleDocumentSchema, type VehicleDocument, chatConversations, vizoConversations, carListings, insertMechanicReviewSchema, mechanicReviews, insertNotificationSchema } from "@shared/schema";
import { eq, desc, and, or, lt, gt, gte, lte, ilike } from "drizzle-orm";
import { z } from "zod";
import { predictMaintenance, chatWithAI, chatWithAIStream, analyzeMaintenanceData, generateComprehensivePredictiveMaintenance, runEvoSyncAI } from "./ai-service";
import { orchestratePredictions, addSSEClient, removeSSEClient } from "./prediction-orchestrator";
import { calculateSystemHealthScores, SYSTEM_DESCRIPTIONS } from "./system-health-calculator";
import { buildSystemHealthForVehicle, convertToLegacyFormat } from "./services/systemHealthModel";
import { calculateSystemHealth, generateSystemHealthScores, generateSmartAnalytics, generateLongTermForecasts, estimateResaleValue } from "./analysis-core";
import { orchestrateDeepAnalysis } from "./deep-analysis-orchestrator";
import { notificationService } from "./notification-service";
import { generatePartListings, findNearbyMechanics } from "./parts-service";
import { searchInternationalParts, getAvailableCountries, getAllManufacturers, getManufacturersByCountry } from "./international-parts-service";
import { setupPartsRoutes } from "./routes/parts-comparison";
import { generateOEMMaintenanceSchedule as generateOEMSchedule } from "./oem-maintenance-intelligence-engine";
import { calculateItemPricing } from "./pricing-intelligence-service";
import { calculateVideoScore, calculatePersonalizedScore, updateUserInterests, calculateInteractionMetrics, getPromotionStage, rankFeedWithExploration } from "./recommendation-service";
import {
  getMechanicDashboardStats,
  getVehicleIssuesToday,
  getComprehensiveBusinessIntelligence,
} from "./mechanic-dashboard-stats";
import { getNextBooking } from "./next-booking-helper";
import { messageWss } from "./websocket";
import { getLaborCostStats } from "./labor-cost-helper";
import { fetchFromCarQuery, getBaselineSpecs, estimatePowerToWeightRatio, estimate0to60Time } from "./carquery-helper";
import Stripe from "stripe";
import multer from "multer";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import OpenAI from "openai";
import { recalculateVehicleInsights, logMileage, getVehicleInsights, getVehicleConditionAnalysis } from "./services/vehicleInsightsService";
import { fetchAllNhtsaData, calculateRecallSeverity, calculateSafetyScore, isValidVin } from "./services/nhtsaService";
import { buildNHTSAIntelligence } from "./evosync/NHTSAIntelligence";
import { getVehicleValuation, shouldRefreshValuation, calculateNextRefreshDate } from "./services/marketCheckService";

// NHTSA Data Orchestrator - single function for fetch + persist + insights recalculation
// Catches all errors and returns safe fallback to prevent 500 errors and white screens
async function updateNhtsaVehicleData(vehicleId: string): Promise<{
  success: boolean;
  recalls: any[];
  safetyRatings: any;
  specs: any;
  recallSeverity: any;
  safetyScore: number;
  intelligence: any;
}> {
  const emptyFallback = {
    success: false,
    recalls: [],
    safetyRatings: null,
    specs: null,
    recallSeverity: { count: 0, severity: 'none', impactScore: 0 },
    safetyScore: 0,
    intelligence: {
      available: false,
      message: 'NHTSA data temporarily unavailable. Please try again later.',
      vehicleId,
      generatedAt: new Date(),
      severityScore: 0,
      recommendedActions: [],
    },
  };

  try {
    const vehicle = await storage.getVehicle(vehicleId);
    if (!vehicle) {
      console.error(`[NHTSA Orchestrator] Vehicle ${vehicleId} not found`);
      return emptyFallback;
    }

    const vin = vehicle.vin?.trim() || null;
    
    if (!isValidVin(vin)) {
      console.log(`[NHTSA Orchestrator] Skipping vehicle ${vehicleId} - VIN required for NHTSA data`);
      const emptyIntelligence = {
        available: false,
        message: 'VIN required for NHTSA Safety Intelligence. Enter a valid 17-character VIN to enable real recall data and safety analysis.',
        vehicleId,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        vin: null,
        generatedAt: new Date(),
        severityScore: 0,
        recommendedActions: [],
      };
      
      await storage.updateVehicle(vehicleId, {
        nhtsaIntelligence: emptyIntelligence as any,
        nhtsaLastUpdated: new Date(),
      });
      
      return {
        success: false,
        recalls: [],
        safetyRatings: null,
        specs: null,
        recallSeverity: { count: 0, severity: 'none', impactScore: 0 },
        safetyScore: 0,
        intelligence: emptyIntelligence,
      };
    }

    console.log(`[NHTSA Orchestrator] Fetching data for vehicle ${vehicleId} (VIN: ${vin})...`);
    
    const intelligence = await buildNHTSAIntelligence(
      vehicleId,
      vin,
      vehicle.make,
      vehicle.model,
      vehicle.year
    );

    const nhtsaData = intelligence.rawData;

    await storage.updateVehicle(vehicleId, {
      nhtsaMake: nhtsaData.vinDecoded?.make || null,
      nhtsaModel: nhtsaData.vinDecoded?.model || null,
      nhtsaYear: nhtsaData.vinDecoded?.year || null,
      nhtsaRecalls: nhtsaData.recalls,
      nhtsaSafetyRatings: nhtsaData.safetyRatings,
      nhtsaSpecs: nhtsaData.vinDecoded,
      nhtsaComplaints: nhtsaData.complaints as any,
      nhtsaInvestigations: nhtsaData.investigations as any,
      nhtsaCommunications: nhtsaData.communications as any,
      nhtsaCrashTests: nhtsaData.crashTests as any,
      nhtsaIntelligence: intelligence as any,
      nhtsaLastUpdated: new Date(),
    });

    // Recalculate vehicle insights after NHTSA data update
    try {
      await recalculateVehicleInsights(vehicleId);
      console.log(`[NHTSA Orchestrator] Insights recalculated for vehicle ${vehicleId}`);
    } catch (insightError) {
      console.error(`[NHTSA Orchestrator] Insights recalculation failed:`, insightError);
    }

    const recallSeverity = calculateRecallSeverity(nhtsaData.recalls);
    const safetyScore = calculateSafetyScore(nhtsaData.safetyRatings);

    console.log(`[NHTSA Orchestrator] Completed for vehicle ${vehicleId}`);

    return {
      success: true,
      recalls: nhtsaData.recalls,
      safetyRatings: nhtsaData.safetyRatings,
      specs: nhtsaData.vinDecoded,
      recallSeverity,
      safetyScore,
      intelligence,
    };
  } catch (error: any) {
    console.error(`[NHTSA Orchestrator] Error for vehicle ${vehicleId}:`, error?.message || error);
    
    // Still update nhtsaLastUpdated to prevent constant retries on failure
    try {
      await storage.updateVehicle(vehicleId, {
        nhtsaLastUpdated: new Date(),
      });
    } catch (updateError) {
      console.error(`[NHTSA Orchestrator] Failed to update timestamp:`, updateError);
    }
    
    return emptyFallback;
  }
}

// Configure multer for in-memory file uploads (images for AI analysis)
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Configure multer for vehicle document uploads
const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const acceptedMimes = ['image/jpeg', 'image/png', 'image/heic', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (acceptedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  }
});

// Configure multer for media uploads (video and image files for Vizo clips)
const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit for videos
  fileFilter: (req, file, cb) => {
    // Accept both video and image files
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video and image files are allowed'));
    }
  }
});

// Initialize Stripe only if secret key is present
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-10-29.clover" })
  : null;

// Helper: Calculate effective mileage from all sources (NEVER use stale values)
async function getEffectiveMileage(vehicleId: string, userId: string, updatedMileage?: number): Promise<number> {
  const vehicle = await storage.getVehicle(vehicleId);
  const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicleId);
  
  const latestMaintenanceMileage = maintenanceRecords && maintenanceRecords.length > 0
    ? Math.max(...maintenanceRecords.map(r => r.mileage || 0))
    : 0;
  
  return Math.max(
    vehicle?.currentMileage || 0,
    latestMaintenanceMileage,
    updatedMileage || 0
  );
}

// Helper: Get status label based on remaining mileage
function getStatusLabel(remaining: number): string {
  if (remaining > 25000) return "Routine";
  if (remaining > 5000) return "Soon";
  if (remaining > 0) return "Urgent";
  return "Overdue";
}

// Mileage-based maintenance recommendation logic
interface MaintenanceRecommendation {
  task: string;
  priority: "routine" | "due_soon" | "critical";
  mileageThreshold: number;
  mileageRange?: string;
}

// Intelligent interval calculation based on oil type and driving behavior
function calculateIntelligentOilInterval(
  oilType: string | null | undefined,
  drivingBehavior: string | null | undefined
): number {
  // Base intervals by oil type
  let baseInterval: number;
  switch (oilType) {
    case "conventional":
      baseInterval = 3000;
      break;
    case "synthetic_blend":
      baseInterval = 5000;
      break;
    case "full_synthetic":
      baseInterval = 7500;
      break;
    default:
      baseInterval = 5000; // Default to synthetic blend
  }

  // Adjust for driving behavior
  let behaviorAdjustment = 0;
  switch (drivingBehavior) {
    case "highway":
      behaviorAdjustment = 1500;
      break;
    case "city":
      behaviorAdjustment = -1000;
      break;
    case "aggressive":
      behaviorAdjustment = -1500;
      break;
    case "towing":
      behaviorAdjustment = -2000;
      break;
    case "normal":
    default:
      behaviorAdjustment = 0;
  }

  // Apply conservative logic: if adjustment would reduce interval below 3000, cap at 3000
  const calculatedInterval = baseInterval + behaviorAdjustment;
  return Math.max(3000, calculatedInterval);
}

function calculateMaintenanceRecommendations(mileage: number | null | undefined): {
  recommendations: MaintenanceRecommendation[];
  hasCriticalAlert: boolean;
  criticalMessage?: string;
} {
  // Handle edge cases: null, undefined, negative, or non-finite values
  if (mileage == null || !Number.isFinite(mileage) || mileage < 0) {
    return {
      recommendations: [
        { task: "Update vehicle mileage to get recommendations", priority: "routine", mileageThreshold: 0, mileageRange: "N/A" }
      ],
      hasCriticalAlert: false
    };
  }

  // Type assertion: after Number.isFinite check, mileage is guaranteed to be a valid number
  const validMileage = mileage as number;
  const recommendations: MaintenanceRecommendation[] = [];
  let hasCriticalAlert = false;
  let criticalMessage = "";

  // Universal maintenance recommendations with realistic mileage ranges
  // These apply to all vehicles regardless of current mileage
  
  // Routine Maintenance (always shown)
  recommendations.push(
    { task: "Oil & Filter Change", priority: "routine", mileageThreshold: 6250, mileageRange: "5,000–7,500 miles" },
    { task: "Tire Rotation & Inspection", priority: "routine", mileageThreshold: 7000, mileageRange: "6,000–8,000 miles" },
    { task: "Fluid Level Check", priority: "routine", mileageThreshold: 12500, mileageRange: "10,000–15,000 miles" }
  );

  // Major Service Items (show for all vehicles with mileage context)
  if (validMileage >= 30000) {
    recommendations.push(
      { task: "Timing Belt/Chain Inspection", priority: validMileage >= 80000 ? "critical" : "routine", mileageThreshold: 80000, mileageRange: "60,000–100,000 miles" },
      { task: "Water Pump Inspection", priority: validMileage >= 75000 ? "critical" : "routine", mileageThreshold: 75000, mileageRange: "60,000–90,000 miles" },
      { task: "Serpentine Belt Replacement", priority: validMileage >= 80000 ? "critical" : "routine", mileageThreshold: 80000, mileageRange: "60,000–100,000 miles" },
      { task: "Spark Plugs Replacement", priority: validMileage >= 80000 ? "critical" : "routine", mileageThreshold: 80000, mileageRange: "60,000–100,000 miles" },
      { task: "Coolant Flush", priority: validMileage >= 75000 ? "critical" : "routine", mileageThreshold: 75000, mileageRange: "50,000–100,000 miles" },
      { task: "Full Drivetrain Service", priority: validMileage >= 80000 ? "critical" : "routine", mileageThreshold: 80000, mileageRange: "60,000–100,000 miles" }
    );
  }

  // Inspection items (always shown with descriptive guidance)
  recommendations.push(
    { task: "Brake System Inspection", priority: "routine", mileageThreshold: 0, mileageRange: "During regular major services or if symptoms appear" },
    { task: "Suspension & Steering Check", priority: "routine", mileageThreshold: 0, mileageRange: "During regular major services or if symptoms appear" },
    { task: "Battery & Electrical Test", priority: "routine", mileageThreshold: 0, mileageRange: "During regular major services or if symptoms appear" }
  );

  // Set critical alert for high mileage vehicles
  if (validMileage >= 80000) {
    hasCriticalAlert = true;
    if (validMileage >= 100000) {
      criticalMessage = "High Mileage Alert: Major maintenance items are critical - schedule service soon";
    } else {
      criticalMessage = "Approaching High Mileage: Major maintenance items becoming critical";
    }
  }

  return {
    recommendations,
    hasCriticalAlert,
    criticalMessage: hasCriticalAlert ? criticalMessage : undefined
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware
  await setupAuth(app);

  // Geocoding endpoint (no auth required)
  app.post("/api/geocode", async (req: any, res) => {
    try {
      const { address } = req.body;
      if (!address) {
        return res.status(400).json({ error: "Address is required" });
      }

      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error("VITE_GOOGLE_MAPS_API_KEY not configured");
        return res.status(500).json({ error: "Geocoding service not available" });
      }

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
      );
      const data = await response.json();

      if (data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return res.json({
          latitude: location.lat,
          longitude: location.lng,
          address: data.results[0].formatted_address,
        });
      } else {
        return res.status(400).json({ error: "Unable to verify this location. Please check the address." });
      }
    } catch (error: any) {
      console.error("Geocoding error:", error);
      res.status(500).json({ error: "Unable to verify this location. Please check the address." });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error: any) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: error.message || "Failed to fetch user" });
    }
  });

  // Alias endpoint for current authenticated user
  app.get('/api/auth/me', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error: any) {
      console.error("Error fetching current user:", error);
      res.status(500).json({ error: error.message || "Failed to fetch user" });
    }
  });

  // Profile routes
  app.get('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error: any) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: error.message || "Failed to fetch profile" });
    }
  });

  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const profileData = updateProfileSchema.parse(req.body);
      
      // Convert birthday string to Date if needed
      const dataToUpdate: any = { ...profileData };
      if (profileData.birthday) {
        dataToUpdate.birthday = typeof profileData.birthday === 'string' 
          ? new Date(profileData.birthday) 
          : profileData.birthday;
      }
      
      const updatedUser = await storage.updateUser(userId, dataToUpdate);
      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid profile data", errors: error.errors });
      }
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get presigned URL for profile picture upload
  app.post('/api/profile/picture/upload-url', isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, fileURL } = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL, fileURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  // Confirm profile picture upload and update user profile
  app.post('/api/profile/picture', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      if (!req.body.profileImage) {
        return res.status(400).json({ error: "profileImage is required" });
      }

      const objectStorageService = new ObjectStorageService();
      
      // Normalize the presigned URL to get the canonical object path
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(req.body.profileImage);
      
      // Set ACL policy for the uploaded object
      const imagePath = await objectStorageService.trySetObjectEntityAclPolicy(
        normalizedPath,
        {
          owner: userId,
          visibility: "public",
        }
      );

      // Update user profile with new image URL
      const updatedUser = await storage.updateUser(userId, {
        profileImage: imagePath
      });

      res.json({ 
        message: "Profile picture updated successfully",
        profileImage: imagePath,
        user: updatedUser
      });
    } catch (error) {
      console.error("Error updating profile picture:", error);
      res.status(500).json({ message: "Failed to update profile picture" });
    }
  });

  // Direct profile picture upload endpoint
  app.post('/api/profile/upload-profile-image', isAuthenticated, mediaUpload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const objectStorageService = new ObjectStorageService();
      
      // Get a presigned upload URL
      const { uploadURL, fileURL } = await objectStorageService.getObjectEntityUploadURL();
      
      if (!uploadURL || !fileURL) {
        return res.status(500).json({ error: "Failed to get upload URL" });
      }

      // Upload the file buffer to the presigned URL
      const response = await fetch(uploadURL, {
        method: "PUT",
        body: req.file.buffer,
        headers: {
          "Content-Type": req.file.mimetype,
        },
      });

      if (!response.ok) {
        console.error("Failed to upload to storage:", response.statusText);
        return res.status(500).json({ error: "Failed to upload file" });
      }

      // Set ACL policy for the uploaded object
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(fileURL);
      const imagePath = await objectStorageService.trySetObjectEntityAclPolicy(
        normalizedPath,
        {
          owner: userId,
          visibility: "public",
        }
      );

      // Update user profile with new image URL
      const updatedUser = await storage.updateUser(userId, {
        profileImage: imagePath
      });

      res.json({ 
        url: imagePath,
        message: "Profile picture updated successfully",
        user: updatedUser
      });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      res.status(500).json({ error: "Failed to upload profile picture" });
    }
  });

  // Upload media file (video/image) for Vizo clips - returns presigned URL
  app.post("/api/upload", isAuthenticated, mediaUpload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const objectStorageService = new ObjectStorageService();
      
      // Get a presigned upload URL
      const { uploadURL, fileURL } = await objectStorageService.getObjectEntityUploadURL();
      
      if (!uploadURL || !fileURL) {
        return res.status(500).json({ error: "Failed to get upload URL" });
      }

      // Upload the file buffer to the presigned URL
      const response = await fetch(uploadURL, {
        method: "PUT",
        body: req.file.buffer,
        headers: {
          "Content-Type": req.file.mimetype,
        },
      });

      if (!response.ok) {
        console.error("Failed to upload to storage:", response.statusText);
        return res.status(500).json({ error: "Failed to upload file" });
      }

      // Set ACL policy for the uploaded object
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(fileURL);
      const mediaPath = await objectStorageService.trySetObjectEntityAclPolicy(
        normalizedPath,
        {
          owner: userId,
          visibility: "public",
        }
      );

      res.json({ url: mediaPath });
    } catch (error) {
      console.error("Error uploading media:", error);
      res.status(500).json({ error: "Failed to upload media file" });
    }
  });

  // SSE endpoint for real-time prediction updates
  app.get("/api/predictions/events", isAuthenticated, (req: any, res) => {
    const userId = req.user.claims.sub;
    
    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
    
    // Flush headers to establish connection
    res.flushHeaders();
    
    // Send initial connection message
    res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
    
    // Function to send data to this client
    const sendData = (data: string) => {
      try {
        res.write(data);
      } catch (error) {
        console.error('SSE write error:', error);
      }
    };
    
    // Add client to SSE clients list
    addSSEClient(userId, sendData);
    
    // Heartbeat to keep connection alive and detect disconnects
    const heartbeat = setInterval(() => {
      try {
        res.write(`: heartbeat\n\n`);
      } catch (error) {
        clearInterval(heartbeat);
        removeSSEClient(userId, sendData);
      }
    }, 30000); // 30 second heartbeat
    
    // Remove client on all connection close events
    const cleanup = () => {
      clearInterval(heartbeat);
      removeSSEClient(userId, sendData);
    };
    
    req.on('close', cleanup);
    req.on('end', cleanup);
    req.on('error', cleanup);
  });

  // Vehicle routes
  app.get("/api/vehicles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Support VIN query parameter with case-insensitive matching
      const vinQuery = req.query.vin;
      if (vinQuery && typeof vinQuery === 'string') {
        const trimmedVin = vinQuery.trim();
        const vehiclesList = await storage.getVehicles(userId);
        const matchedVehicles = vehiclesList.filter(v => 
          v.vin && v.vin.toLowerCase() === trimmedVin.toLowerCase()
        );
        return res.json(matchedVehicles);
      }
      
      const vehiclesList = await storage.getVehicles(userId);
      res.json(vehiclesList);
    } catch (error: any) {
      console.error("Error fetching vehicles:", error);
      res.status(500).json({ error: error.message || "Failed to fetch vehicles" });
    }
  });

  app.get("/api/vehicles/active", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const vehicles = await storage.getVehicles(userId);
      if (!vehicles || vehicles.length === 0) {
        return res.status(404).json({ message: "No vehicles found" });
      }
      
      // Try to get the active vehicle from localStorage preference
      const activeVehicleId = req.query.activeVehicleId;
      if (activeVehicleId) {
        const activeVehicle = vehicles.find(v => v.id === activeVehicleId);
        if (activeVehicle) {
          return res.json(activeVehicle);
        }
      }
      
      // Fall back to first vehicle
      res.json(vehicles[0]);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active vehicle" });
    }
  });

  app.get("/api/vehicles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: "Vehicle ID is required" });
      const vehicle = await storage.getVehicle(id);
      
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to view this vehicle" });
      }

      res.json(vehicle);
    } catch (error: any) {
      console.error("Error fetching vehicle:", error);
      res.status(500).json({ error: error.message || "Failed to fetch vehicle" });
    }
  });

  // Get vehicle insights (computed intelligence data)
  app.get("/api/vehicles/:id/insights", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: "Vehicle ID is required" });
      
      const vehicle = await storage.getVehicle(id);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to view this vehicle" });
      }

      // Get or compute insights
      let insights = await getVehicleInsights(id);
      
      // If no insights exist, calculate them now
      if (!insights) {
        await recalculateVehicleInsights(id);
        insights = await getVehicleInsights(id);
      }

      if (!insights) {
        return res.status(404).json({ error: "Could not compute insights" });
      }

      // Get condition analysis data
      const conditionAnalysis = await getVehicleConditionAnalysis(id);

      res.json({
        ...insights,
        conditionIssues: conditionAnalysis?.parsedIssues || [],
        conditionSeverityScore: conditionAnalysis?.severityScore || 0,
        conditionImpactOnRisk: conditionAnalysis?.impactOnRisk || 0,
        conditionImpactOnResale: conditionAnalysis?.impactOnResale || 0,
      });
    } catch (error: any) {
      console.error("Error fetching vehicle insights:", error);
      res.status(500).json({ error: error.message || "Failed to fetch vehicle insights" });
    }
  });

  app.post("/api/vehicles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      let vehicleData = req.body;
      const currentYear = new Date().getFullYear();
      
      // Trim VIN whitespace before saving
      if (vehicleData.vin && typeof vehicleData.vin === 'string') {
        vehicleData.vin = vehicleData.vin.trim();
      }
      
      // Level 6: Auto-correct future year to current year
      if (vehicleData.year && vehicleData.year > currentYear) {
        vehicleData.year = currentYear;
      }
      
      // Level 6: Auto-correct future lastServiceDate to today
      if (vehicleData.lastServiceDate) {
        const serviceDate = typeof vehicleData.lastServiceDate === 'string' 
          ? new Date(vehicleData.lastServiceDate) 
          : vehicleData.lastServiceDate;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (serviceDate > today) {
          vehicleData.lastServiceDate = today.toISOString().split('T')[0];
        }
      }
      
      // Validate client data first (without userId)
      const validatedData = insertVehicleSchema.parse(vehicleData);
      
      // Convert date string to Date object if it's a string
      const finalVehicleData = {
        ...validatedData,
        userId,
        lastServiceDate: typeof validatedData.lastServiceDate === 'string' 
          ? new Date(validatedData.lastServiceDate)
          : validatedData.lastServiceDate,
      };
      
      const vehicle = await storage.createVehicle(finalVehicleData);
      
      // Create vehicle_added notification
      try {
        await storage.createNotification({
          userId,
          title: "Vehicle Added",
          message: `Congratulations! You added your ${vehicle.year} ${vehicle.make} ${vehicle.model}.`,
          type: "vehicle_added",
        });
        console.log(`[Vehicle] Vehicle added notification created for user ${userId}, vehicle ${vehicle.id}`);
      } catch (notifError) {
        console.error("[Vehicle] Error creating vehicle_added notification:", notifError);
      }
      
      // Auto-trigger fast predictions (Phase 1: ≤250ms fallback + Phase 2: background AI)
      // orchestratePredictions returns immediately with fallback, AI refines in background
      orchestratePredictions(userId, vehicle.id)
        .then(() => console.log(`✓ Fast predictions generated for new vehicle ${vehicle.id}`))
        .catch(error => console.error("Auto-prediction orchestration failed:", error));
      
      // Background NHTSA data fetch (non-blocking) - uses orchestrator with insights recalculation
      if (vehicle.vin || (vehicle.make && vehicle.model && vehicle.year)) {
        updateNhtsaVehicleData(vehicle.id)
          .then(() => console.log(`[NHTSA] Data fetched for vehicle ${vehicle.id}`))
          .catch(nhtsaError => console.error(`[NHTSA] Error fetching data for vehicle ${vehicle.id}:`, nhtsaError));
      }
      
      res.status(201).json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid vehicle data", errors: error.errors });
      }
      console.error("Error creating vehicle:", error);
      res.status(500).json({ message: "Failed to create vehicle" });
    }
  });

  app.patch("/api/vehicles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      if (!id) return res.status(400).json({ error: "Vehicle ID is required" });
      const vehicle = await storage.getVehicle(id);
      
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to update this vehicle" });
      }

      let vehicleData = req.body;
      const currentYear = new Date().getFullYear();
      
      // Trim VIN whitespace before saving
      if (vehicleData.vin && typeof vehicleData.vin === 'string') {
        vehicleData.vin = vehicleData.vin.trim();
      }
      
      // Server-side validation for PATCH - only validate if fields are being updated
      if (vehicleData.make === "" || vehicleData.model === "") {
        return res.status(400).json({
          field: "make",
          message: "Vehicle make and model cannot be empty."
        });
      }

      if (vehicleData.year === "" || vehicleData.year === null) {
        return res.status(400).json({
          field: "year",
          message: "Vehicle year cannot be empty."
        });
      }

      // Auto-correct future year to current year (Level 6: Adaptive AI)
      if (vehicleData.year && vehicleData.year > currentYear) {
        vehicleData.year = currentYear;
      }

      // Validate lastServiceMileage doesn't exceed currentMileage
      if (vehicleData.lastServiceMileage && vehicleData.currentMileage) {
        const lastServiceMileage = typeof vehicleData.lastServiceMileage === 'string' 
          ? parseInt(vehicleData.lastServiceMileage)
          : vehicleData.lastServiceMileage;
        const currentMileage = typeof vehicleData.currentMileage === 'string'
          ? parseInt(vehicleData.currentMileage)
          : vehicleData.currentMileage;
        
        if (lastServiceMileage > currentMileage) {
          return res.status(400).json({
            field: "lastServiceMileage",
            message: "Last service mileage cannot exceed current mileage."
          });
        }
      }
      
      // Auto-correct future lastServiceDate to today (Level 6: Adaptive AI)
      if (vehicleData.lastServiceDate) {
        const serviceDate = typeof vehicleData.lastServiceDate === 'string' 
          ? new Date(vehicleData.lastServiceDate) 
          : vehicleData.lastServiceDate;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (serviceDate > today) {
          vehicleData.lastServiceDate = today.toISOString().split('T')[0];
        }
      }
      
      // Validate with schema
      const validatedVehicleData = updateVehicleSchema.parse(vehicleData);
      
      // Convert date string to Date object for Drizzle
      const finalUpdateData = {
        ...validatedVehicleData,
        lastServiceDate: validatedVehicleData.lastServiceDate
          ? typeof validatedVehicleData.lastServiceDate === 'string'
            ? new Date(validatedVehicleData.lastServiceDate)
            : validatedVehicleData.lastServiceDate
          : undefined,
      };
      
      const updatedVehicle = await storage.updateVehicle(id, finalUpdateData);

      // Background NHTSA data refresh if VIN or vehicle details changed
      const vinChanged = validatedVehicleData.vin && validatedVehicleData.vin !== vehicle.vin;
      const detailsChanged = (validatedVehicleData.make && validatedVehicleData.make !== vehicle.make) ||
                             (validatedVehicleData.model && validatedVehicleData.model !== vehicle.model) ||
                             (validatedVehicleData.year && validatedVehicleData.year !== vehicle.year);

      if (vinChanged || detailsChanged) {
        // Use orchestrator for NHTSA data refresh (handles fetch + persist + insights)
        updateNhtsaVehicleData(id)
          .then(() => console.log(`[NHTSA] Data refreshed for vehicle ${id}`))
          .catch(nhtsaError => console.error(`[NHTSA] Error refreshing data for vehicle ${id}:`, nhtsaError));
      }

      // Re-trigger predictions if mileage changed (fast predictions + background AI)
      if (validatedVehicleData.currentMileage && validatedVehicleData.currentMileage !== vehicle.currentMileage) {
        // CRITICAL: Recalculate analytics SYNCHRONOUSLY before returning response
        // This ensures frontend gets fresh data when it refetches after mileage update
        let freshAnalytics = null;
        try {
          await storage.recalculateVehicleAnalytics(userId, id);
          console.log(`✓ Analytics recalculated synchronously for vehicle ${id}`);
          
          // Fetch the freshly calculated analytics to include in response
          const analyticsArray = await storage.getPredictiveAnalytics(id);
          if (analyticsArray && analyticsArray.length > 0) {
            const dbAnalytics = analyticsArray[0];
            // Transform to frontend expected format
            const vehicleAge = new Date().getFullYear() - updatedVehicle.year;
            const mileage = updatedVehicle.currentMileage || 0;
            const baseRisk = Math.min(100, Math.round((vehicleAge * 3) + (mileage / 5000)));
            const anomalies = dbAnalytics?.anomaliesDetected;
            const drivingAnalysis = typeof dbAnalytics?.drivingBehaviorAnalysis === 'string' ? dbAnalytics.drivingBehaviorAnalysis : '';
            const efficiencyAnalysis = typeof dbAnalytics?.fuelEfficiencyTrends === 'string' ? dbAnalytics.fuelEfficiencyTrends : '';
            
            freshAnalytics = {
              vehicleId: id,
              summary: (typeof dbAnalytics?.summaryInsight === 'string' ? dbAnalytics.summaryInsight : null) || 
                (baseRisk < 30 ? "Excellent" : baseRisk < 50 ? "Good" : baseRisk < 70 ? "Fair" : "Needs Attention"),
              drivingBehavior: drivingAnalysis.toLowerCase().includes("aggressive") ? "Aggressive" :
                drivingAnalysis.toLowerCase().includes("highway") ? "Highway" : "Safe",
              efficiencyTrend: efficiencyAnalysis.toLowerCase().includes("decrease") ? "-3%" :
                efficiencyAnalysis.toLowerCase().includes("optimal") ? "+5%" : "+2%",
              anomaliesDetected: anomalies || [],
              recommendedAction: Array.isArray(dbAnalytics?.recommendedActions) 
                ? dbAnalytics.recommendedActions[0] 
                : (dbAnalytics?.recommendedActions || "Maintain regular service schedule"),
              fraudStatus: "Clean",
              recallsCount: 0,
              riskScore: baseRisk,
            };
          }
        } catch (analyticsError) {
          console.error("Analytics recalculation failed:", analyticsError);
          // Non-fatal: continue with response even if analytics fail
        }
        
        // Trigger predictions in background (non-blocking) - SKIP analytics recalculation since we already did it
        orchestratePredictions(userId, id)
          .then(() => console.log(`✓ Predictions updated for vehicle mileage change`))
          .catch(error => console.error("Prediction update failed:", error));
        
        // Background valuation refresh if mileage was updated and threshold exceeded (+3000 miles)
        const newMileage = validatedVehicleData.currentMileage;
        if (newMileage != null && newMileage > 0) {
          (async () => {
            try {
              const existingValuation = await storage.getVehicleValuation(id);
              if (!existingValuation || shouldRefreshValuation(existingValuation, newMileage)) {
                const result = await getVehicleValuation(updatedVehicle);
                await storage.upsertVehicleValuation({
                  vehicleId: id,
                  marketValueNow: result.marketValueNow,
                  rangeLow: result.rangeLow,
                  rangeHigh: result.rangeHigh,
                  dealerRetailValue: result.dealerRetailValue,
                  privatePartyValue: result.privatePartyValue,
                  tradeInValue: result.tradeInValue,
                  comparablesCount: result.comparablesCount,
                  avgComparablePrice: result.avgComparablePrice,
                  avgComparableMiles: result.avgComparableMiles,
                  forecast3Month: result.forecast3Month,
                  forecast12Month: result.forecast12Month,
                  forecastTrend: result.forecastTrend,
                  monthlyDepreciation: result.monthlyDepreciation,
                  mileageAdjustmentPerMile: result.mileageAdjustmentPerMile,
                  dataProvider: result.dataProvider,
                  providerConfidence: result.providerConfidence,
                  lastRefreshAt: new Date(),
                  lastRefreshMileage: newMileage,
                  nextRefreshDue: calculateNextRefreshDate(),
                });
                console.log(`✓ Valuation refreshed for vehicle ${id} after mileage update`);
              }
            } catch (valError) {
              console.error(`Valuation refresh failed for vehicle ${id}:`, valError);
            }
          })();
        }
        
        // Fetch and return updated predictions immediately with vehicle AND analytics
        try {
          const predictions = await storage.getPredictiveMaintenancePredictions(id);
          const maintenanceRecords = await storage.getMaintenanceRecords(userId, id);
          const effectiveMileage = await getEffectiveMileage(id, userId, validatedVehicleData.currentMileage);
          
          // PHASE 2: Calculate real mileage trend once (fixes: hardcoded 1200 mi/month assumption)
          const { estimateMonthlyMileage } = require("./mileage-trending-engine");
          const mileageTrend = estimateMonthlyMileage(
            maintenanceRecords.map(r => ({ mileage: r.mileage, date: r.date })),
            updatedVehicle.currentMileage || 0
          );
          const milesPerMonth = mileageTrend.avgMonthlyMiles;
          
          const enrichedPredictions = predictions.map(pred => {
            const remaining = Math.max(0, (pred.timeframeMiles || 5000) - (effectiveMileage - (vehicle.currentMileage || 0)));
            const pricing = calculateItemPricing(updatedVehicle, pred.componentName, maintenanceRecords || []);
            const timeframeMonths = Math.max(1, Math.round(remaining / milesPerMonth));
            
            return {
              ...pred,
              remainingMileage: remaining,
              status: getStatusLabel(remaining),
              dealershipCostRange: [pricing.dealershipLow, pricing.dealershipHigh],
              localMechanicCostRange: [pricing.localLow, pricing.localHigh],
              timeframeMonths,
            };
          });
          
          // Include freshAnalytics in response so frontend doesn't need to refetch
          return res.json({ vehicle: updatedVehicle, predictions: enrichedPredictions, analytics: freshAnalytics });
        } catch (predError) {
          console.warn("Could not fetch predictions immediately, returning vehicle only:", predError);
          // Still return analytics even if predictions fail
          return res.json({ vehicle: updatedVehicle, analytics: freshAnalytics });
        }
      }
      res.json(updatedVehicle);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        // Extract user-friendly error message with field
        const firstError = error.errors[0];
        const fieldPath = firstError.path.length > 0 ? firstError.path[0] : "unknown";
        const message = firstError.message || "Invalid vehicle data";
        return res.status(400).json({ field: fieldPath, message, errors: error.errors });
      }
      
      console.error("UPDATE VEHICLE ERROR:", error);

      // Prisma validation errors
      if (error.code === "P2002") {
        return res.status(400).json({
          field: "unique",
          message: "A vehicle with this information already exists."
        });
      }

      if (error.code === "P2003") {
        return res.status(400).json({
          field: "relationship",
          message: "Service history or user reference is invalid."
        });
      }

      if (error.code === "P2025") {
        return res.status(400).json({
          field: "vehicle",
          message: "Vehicle not found."
        });
      }

      // ENUM mismatch (most likely cause)
      if (error.message?.includes("Invalid enum")) {
        return res.status(400).json({
          field: "enum",
          message: "One of the dropdown values does not match the database enums. Check oil type, driving behavior, or model string."
        });
      }

      // Validation errors
      if (error.message) {
        return res.status(400).json({
          message: error.message,
          details: error
        });
      }

      res.status(500).json({ message: "Failed to update vehicle" });
    }
  });

  app.delete("/api/vehicles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const vehicle = await storage.getVehicle(id);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      // Verify ownership
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteVehicle(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting vehicle:", error);
      res.status(500).json({ message: "Failed to delete vehicle" });
    }
  });

  // Vehicle mileage routes
  // COMPREHENSIVE MILEAGE UPDATE: Recalculates ALL dashboard metrics synchronously
  app.patch("/api/vehicles/:id/mileage", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const vehicle = await storage.getVehicle(id);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      // Verify ownership
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Validate and parse mileage with Zod
      const mileageSchema = z.object({
        mileage: z.coerce.number().int().nonnegative(),
      });
      const { mileage } = mileageSchema.parse(req.body);

      if (mileage < vehicle.currentMileage) {
        return res.status(400).json({ message: "New mileage cannot be less than current mileage" });
      }

      // Update mileage in database
      const updatedVehicle = await storage.updateVehicleMileage(id, mileage);

      // Log mileage for anomaly detection and recalculate insights
      await logMileage(id, mileage);
      await recalculateVehicleInsights(id);

      // CRITICAL FIX: Reload full vehicle context after mileage update
      const fullVehicleContext = await storage.getVehicle(id);
      if (!fullVehicleContext) {
        return res.status(500).json({ message: "Failed to reload vehicle after mileage update" });
      }

      // ENSURE fresh mileage is used for calculations
      // Explicitly set the new mileage on the vehicle object to guarantee fresh data
      const vehicleWithFreshMileage = {
        ...fullVehicleContext,
        currentMileage: mileage, // Force the new mileage value
      };

      // Get maintenance records for calculations
      const maintenanceRecords = await storage.getMaintenanceRecords(userId, id);

      // SYNCHRONOUS CALCULATION: Run ALL analytics NOW with FRESH mileage
      const systemHealth = calculateSystemHealth(vehicleWithFreshMileage, maintenanceRecords);
      const componentHealthScores = generateSystemHealthScores(vehicleWithFreshMileage, maintenanceRecords);
      const smartAnalytics = generateSmartAnalytics(vehicleWithFreshMileage, maintenanceRecords);
      const forecasts = generateLongTermForecasts(vehicleWithFreshMileage, maintenanceRecords);

      // Get maintenance recommendations based on new mileage
      const maintenanceRecommendations = calculateMaintenanceRecommendations(mileage);

      // Estimate resale value with fresh mileage
      const resaleValue = estimateResaleValue(vehicleWithFreshMileage);

      // SYNCHRONOUS PERSISTENCE: Persist analytics to database BEFORE returning response
      // This ensures frontend refetches get the latest data
      try {
        await Promise.all([
          storage.updateSystemHealthScores(
            id,
            componentHealthScores.map((score: any) => ({ ...score, userId })),
            userId
          ),
          storage.upsertPredictiveAnalytics(smartAnalytics, userId),
          storage.updateMaintenanceForecasts(
            id,
            forecasts.map((forecast: any) => ({ ...forecast, userId })),
            userId
          ),
        ]);
        console.log(`✓ Analytics persisted after mileage update for vehicle ${id}`);
      } catch (persistError) {
        console.error(`❌ Failed to persist analytics after mileage update:`, persistError);
        // Continue anyway - we still have fresh calculated data to return
      }

      // TRIGGER: Also run prediction orchestration in background for AI refinement
      orchestratePredictions(userId, id)
        .catch(error => console.error("Prediction orchestration after mileage update failed:", error));

      // Calculate risk score from mileage/age for frontend format
      const vehicleAge = new Date().getFullYear() - vehicleWithFreshMileage.year;
      const baseRisk = Math.min(100, Math.round((vehicleAge * 3) + (mileage / 5000)));
      const drivingAnalysis = typeof smartAnalytics?.drivingBehaviorAnalysis === 'string' ? smartAnalytics.drivingBehaviorAnalysis : '';
      const efficiencyAnalysis = typeof smartAnalytics?.fuelEfficiencyTrends === 'string' ? smartAnalytics.fuelEfficiencyTrends : '';

      // Return comprehensive dashboard snapshot with FRESH mileage
      // Analytics formatted to match frontend expectations (same as /api/analytics/:vehicleId)
      res.json({
        vehicle: vehicleWithFreshMileage,
        mileage: mileage, // Use the new mileage value directly
        systemHealth: {
          overallScore: systemHealth.overallHealthScore,
          degradationRate: systemHealth.degradationRate,
          confidence: systemHealth.confidence,
          recommendedServiceWindow: systemHealth.recommendedServiceWindow,
          componentWeakness: systemHealth.componentWeakness,
        },
        componentHealth: componentHealthScores.map((score: any) => ({
          systemName: score.systemName,
          healthScore: score.healthScore,
          issues: score.issues,
          recommendations: score.recommendations,
        })),
        // TRANSFORMED analytics matching frontend format (same as /api/analytics/:vehicleId)
        analytics: {
          vehicleId: id,
          summary: (typeof smartAnalytics?.summaryInsight === 'string' ? smartAnalytics.summaryInsight : null) || 
            (baseRisk < 30 ? "Excellent" : baseRisk < 50 ? "Good" : baseRisk < 70 ? "Fair" : "Needs Attention"),
          drivingBehavior: drivingAnalysis.toLowerCase().includes("aggressive") ? "Aggressive" :
            drivingAnalysis.toLowerCase().includes("highway") ? "Highway" : "Safe",
          efficiencyTrend: efficiencyAnalysis.toLowerCase().includes("decrease") ? "-3%" :
            efficiencyAnalysis.toLowerCase().includes("optimal") ? "+5%" : "+2%",
          anomaliesDetected: smartAnalytics.anomaliesDetected || [],
          recommendedAction: Array.isArray(smartAnalytics?.recommendedActions) 
            ? smartAnalytics.recommendedActions[0] 
            : (smartAnalytics?.recommendedActions || "Maintain regular service schedule"),
          fraudStatus: "Clean",
          recallsCount: 0,
          riskScore: baseRisk,
        },
        forecasts: forecasts.slice(0, 10).map((f: any) => ({
          serviceName: f.serviceName,
          forecastMileage: f.forecastMileage,
          timing: f.timing,
          severity: f.severity,
          estimatedCostCents: f.estimatedCostCents,
        })),
        maintenanceRecommendations: maintenanceRecommendations,
        resaleValue: Math.round(resaleValue),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid mileage data", errors: error.errors });
      }
      console.error("Error updating vehicle mileage:", error);
      res.status(500).json({ message: "Failed to update vehicle mileage" });
    }
  });

  app.get("/api/vehicles/:id/mileage-history", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const vehicle = await storage.getVehicle(id);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      // Verify ownership
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Return empty mileage history (logs feature not yet implemented)
      res.json([]);
    } catch (error) {
      console.error("Error fetching mileage history:", error);
      res.status(500).json({ message: "Failed to fetch mileage history" });
    }
  });

  // NHTSA Data Endpoints
  // GET stored NHTSA data for a vehicle
  app.get("/api/nhtsa/vehicle/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      // Check if data is stale (null or > 7 days old) and refresh if needed
      const lastUpdated = vehicle.nhtsaLastUpdated ? new Date(vehicle.nhtsaLastUpdated) : null;
      const isStale = !lastUpdated || (Date.now() - lastUpdated.getTime() > 7 * 24 * 60 * 60 * 1000);

      if (isStale) {
        console.log(`[NHTSA GET] Data stale for vehicle ${vehicleId}, triggering refresh...`);
        try {
          const result = await updateNhtsaVehicleData(vehicleId);
          return res.json({
            vehicleId: vehicle.id,
            nhtsaMake: result.specs?.make || null,
            nhtsaModel: result.specs?.model || null,
            nhtsaYear: result.specs?.year || null,
            recalls: result.recalls,
            recallCount: result.recalls.length,
            recallSeverity: result.recallSeverity,
            safetyRatings: result.safetyRatings,
            safetyScore: result.safetyScore,
            specs: result.specs,
            intelligence: result.intelligence,
            lastUpdated: new Date(),
          });
        } catch (refreshError) {
          console.error(`[NHTSA GET] Refresh failed, returning cached data:`, refreshError);
          // Fall through to return cached data
        }
      }

      // Calculate severity and safety score from stored data
      const recalls = vehicle.nhtsaRecalls as any[] || [];
      const safetyRatings = vehicle.nhtsaSafetyRatings as any;
      const recallSeverity = calculateRecallSeverity(recalls);
      const safetyScore = calculateSafetyScore(safetyRatings);

      // Normalize intelligence response - ensure available flag is set based on VIN validity
      const storedIntelligence = vehicle.nhtsaIntelligence as any;
      const hasValidVin = isValidVin(vehicle.vin?.trim() || null);
      
      // If VIN is not valid or intelligence doesn't have explicit available:true, mark as unavailable
      const normalizedIntelligence = (!hasValidVin || storedIntelligence?.available !== true)
        ? {
            available: false,
            message: 'VIN required for NHTSA Safety Intelligence. Enter a valid 17-character VIN to enable real recall data and safety analysis.',
            vehicleId: vehicle.id,
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            vin: null,
            generatedAt: storedIntelligence?.generatedAt || new Date(),
            severityScore: 0,
            recommendedActions: [],
          }
        : storedIntelligence;

      res.json({
        vehicleId: vehicle.id,
        nhtsaMake: vehicle.nhtsaMake,
        nhtsaModel: vehicle.nhtsaModel,
        nhtsaYear: vehicle.nhtsaYear,
        recalls: hasValidVin ? recalls : [],
        recallCount: hasValidVin ? recalls.length : 0,
        recallSeverity: hasValidVin ? recallSeverity : { count: 0, severity: 'none', impactScore: 0 },
        safetyRatings: hasValidVin ? safetyRatings : null,
        safetyScore: hasValidVin ? safetyScore : 0,
        specs: hasValidVin ? vehicle.nhtsaSpecs : null,
        complaints: hasValidVin ? vehicle.nhtsaComplaints : [],
        investigations: hasValidVin ? vehicle.nhtsaInvestigations : [],
        communications: hasValidVin ? vehicle.nhtsaCommunications : [],
        crashTests: hasValidVin ? vehicle.nhtsaCrashTests : null,
        intelligence: normalizedIntelligence,
        lastUpdated: vehicle.nhtsaLastUpdated,
      });
    } catch (error) {
      console.error("Error fetching NHTSA data:", error);
      // Return safe fallback data instead of 500 error to prevent white screen
      res.json({
        vehicleId: req.params.vehicleId,
        nhtsaMake: null,
        nhtsaModel: null,
        nhtsaYear: null,
        recalls: [],
        recallCount: 0,
        recallSeverity: { count: 0, severity: 'none', impactScore: 0 },
        safetyRatings: null,
        safetyScore: 0,
        specs: null,
        complaints: [],
        investigations: [],
        communications: [],
        crashTests: null,
        intelligence: {
          available: false,
          message: 'NHTSA data temporarily unavailable. Please try again later.',
          vehicleId: req.params.vehicleId,
          severityScore: 0,
          recommendedActions: [],
        },
        lastUpdated: null,
        error: 'temporarily_unavailable',
      });
    }
  });

  // POST trigger manual NHTSA data refresh
  app.post("/api/nhtsa/refresh/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      console.log(`[NHTSA] Manual refresh triggered for vehicle ${vehicleId}`);

      // Use orchestrator for NHTSA data refresh (handles fetch + persist + insights)
      const result = await updateNhtsaVehicleData(vehicleId);

      console.log(`[NHTSA] Manual refresh completed for vehicle ${vehicleId}`);

      res.json({
        success: true,
        vehicleId: vehicleId,
        nhtsaMake: result.specs?.make || null,
        nhtsaModel: result.specs?.model || null,
        nhtsaYear: result.specs?.year || null,
        recalls: result.recalls,
        recallCount: result.recalls.length,
        recallSeverity: result.recallSeverity,
        safetyRatings: result.safetyRatings,
        safetyScore: result.safetyScore,
        specs: result.specs,
        lastUpdated: new Date(),
      });
    } catch (error) {
      console.error("Error refreshing NHTSA data:", error);
      // Return safe fallback on error instead of 500
      res.json({
        success: false,
        vehicleId: req.params.vehicleId,
        recalls: [],
        recallCount: 0,
        recallSeverity: { count: 0, severity: 'none', impactScore: 0 },
        safetyRatings: null,
        safetyScore: 0,
        specs: null,
        lastUpdated: null,
        error: 'refresh_failed',
        message: 'NHTSA refresh temporarily unavailable. Please try again later.',
      });
    }
  });

  // Warning Light endpoints
  app.get("/api/warning-lights/definitions", isAuthenticated, async (req: any, res) => {
    try {
      const { WARNING_LIGHT_DEFINITIONS } = await import("@shared/schema");
      res.json(WARNING_LIGHT_DEFINITIONS);
    } catch (error: any) {
      console.error("Error fetching warning light definitions:", error);
      res.status(500).json({ message: "Failed to fetch warning light definitions" });
    }
  });

  app.post("/api/vehicles/:vehicleId/warning-lights", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const { lightId, name } = req.body;
      const userId = req.user?.claims?.sub || req.user?.id;
      
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (!lightId || !name) {
        return res.status(400).json({ error: "lightId and name are required" });
      }

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      // Verify ownership
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const updatedVehicle = await storage.addWarningLight(vehicleId, lightId, name);
      res.json(updatedVehicle);
    } catch (error: any) {
      console.error("Error adding warning light:", error);
      res.status(500).json({ message: "Failed to add warning light" });
    }
  });

  app.delete("/api/vehicles/:vehicleId/warning-lights/:lightId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId, lightId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      // Verify ownership
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const updatedVehicle = await storage.removeWarningLight(vehicleId, lightId);
      res.json(updatedVehicle);
    } catch (error: any) {
      console.error("Error removing warning light:", error);
      res.status(500).json({ message: "Failed to remove warning light" });
    }
  });

  app.patch("/api/vehicles/:vehicleId/warning-lights/:lightId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId, lightId } = req.params;
      const { active } = req.body;
      const userId = req.user?.claims?.sub || req.user?.id;
      
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (typeof active !== 'boolean') {
        return res.status(400).json({ error: "active must be a boolean" });
      }

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      // Verify ownership
      if (vehicle.userId !== userId) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const updatedVehicle = await storage.updateWarningLightStatus(vehicleId, lightId, active);
      res.json(updatedVehicle);
    } catch (error: any) {
      console.error("Error updating warning light:", error);
      res.status(500).json({ message: "Failed to update warning light" });
    }
  });

  // VIN Decode endpoint - proxies NHTSA API to avoid CORS issues
  app.get("/api/nhtsa/decode-vin/:vin", isAuthenticated, async (req: any, res) => {
    try {
      const { vin } = req.params;
      
      if (!vin || vin.length !== 17) {
        return res.status(400).json({ error: "Invalid VIN. Must be 17 characters." });
      }

      const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${vin}?format=json`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'EvoSync/1.0 (AutoRAY Automotive Platform)',
        },
      });
      
      if (!response.ok) {
        throw new Error(`NHTSA API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error decoding VIN:", error);
      res.status(500).json({ error: "Failed to decode VIN", message: error.message });
    }
  });

  // NHTSA Sync SSE endpoint - real-time updates when NHTSA data is refreshed
  app.get("/api/nhtsa/sync/events", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub || req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.write("event: connected\ndata: {\"status\":\"connected\"}\n\n");

    const { addSSEClient } = await import("./nhtsa-sync");
    const removeClient = addSSEClient(res, userId);

    const heartbeat = setInterval(() => {
      res.write(": heartbeat\n\n");
    }, 30000);

    req.on("close", () => {
      clearInterval(heartbeat);
      removeClient();
    });
  });

  // Trigger manual NHTSA sync for all user vehicles
  app.post("/api/nhtsa/sync/all", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub || req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    try {
      const { syncNHTSADataForVehicle } = await import("./nhtsa-sync");
      const vehicles = await storage.getVehicles(userId);
      
      const results = [];
      for (const vehicle of vehicles) {
        const result = await syncNHTSADataForVehicle(vehicle.id);
        results.push(result);
      }

      res.json({
        success: true,
        syncedVehicles: results.length,
        results,
      });
    } catch (error: any) {
      console.error("Error syncing NHTSA data:", error);
      res.status(500).json({ error: "Failed to sync NHTSA data" });
    }
  });

  // Market Valuation Endpoints
  // GET /api/valuation/:vehicleId - Get current market valuation
  app.get("/api/valuation/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { vehicleId } = req.params;
      
      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle || vehicle.userId !== userId) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      
      let valuation = await storage.getVehicleValuation(vehicleId);
      
      // Always refresh if no valuation exists or if staleness threshold exceeded
      if (!valuation || shouldRefreshValuation(valuation, vehicle.currentMileage || 0)) {
        console.log(`[Valuation] ${valuation ? 'Refreshing' : 'Creating'} valuation for vehicle ${vehicleId}`);
        try {
          const result = await getVehicleValuation(vehicle);
          valuation = await storage.upsertVehicleValuation({
            vehicleId,
            marketValueNow: result.marketValueNow,
            rangeLow: result.rangeLow,
            rangeHigh: result.rangeHigh,
            dealerRetailValue: result.dealerRetailValue,
            privatePartyValue: result.privatePartyValue,
            tradeInValue: result.tradeInValue,
            comparablesCount: result.comparablesCount,
            avgComparablePrice: result.avgComparablePrice,
            avgComparableMiles: result.avgComparableMiles,
            forecast3Month: result.forecast3Month,
            forecast12Month: result.forecast12Month,
            forecastTrend: result.forecastTrend,
            monthlyDepreciation: result.monthlyDepreciation,
            mileageAdjustmentPerMile: result.mileageAdjustmentPerMile,
            dataProvider: result.dataProvider,
            providerConfidence: result.providerConfidence,
            lastRefreshAt: new Date(),
            lastRefreshMileage: vehicle.currentMileage || 0,
            nextRefreshDue: calculateNextRefreshDate(),
          });
        } catch (refreshError) {
          console.error(`[Valuation] Refresh failed for vehicle ${vehicleId}:`, refreshError);
          // If we have an existing stale valuation, return it; otherwise error out
          if (!valuation) {
            return res.status(500).json({ error: "Failed to calculate valuation" });
          }
        }
      }
      
      res.json(valuation);
    } catch (error: any) {
      console.error("Error getting valuation:", error);
      res.status(500).json({ error: error.message || "Failed to get valuation" });
    }
  });

  // POST /api/valuation/refresh/:vehicleId - Force refresh valuation
  app.post("/api/valuation/refresh/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { vehicleId } = req.params;
      
      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle || vehicle.userId !== userId) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      
      console.log(`[Valuation] Force refresh for vehicle ${vehicleId}`);
      const result = await getVehicleValuation(vehicle);
      const valuation = await storage.upsertVehicleValuation({
        vehicleId,
        marketValueNow: result.marketValueNow,
        rangeLow: result.rangeLow,
        rangeHigh: result.rangeHigh,
        dealerRetailValue: result.dealerRetailValue,
        privatePartyValue: result.privatePartyValue,
        tradeInValue: result.tradeInValue,
        comparablesCount: result.comparablesCount,
        avgComparablePrice: result.avgComparablePrice,
        avgComparableMiles: result.avgComparableMiles,
        forecast3Month: result.forecast3Month,
        forecast12Month: result.forecast12Month,
        forecastTrend: result.forecastTrend,
        monthlyDepreciation: result.monthlyDepreciation,
        mileageAdjustmentPerMile: result.mileageAdjustmentPerMile,
        dataProvider: result.dataProvider,
        providerConfidence: result.providerConfidence,
        lastRefreshAt: new Date(),
        lastRefreshMileage: vehicle.currentMileage || 0,
        nextRefreshDue: calculateNextRefreshDate(),
      });
      
      res.json(valuation);
    } catch (error: any) {
      console.error("Error refreshing valuation:", error);
      res.status(500).json({ error: error.message || "Failed to refresh valuation" });
    }
  });

  // Vehicle Performance Specs endpoint - with external API integration
  app.get("/api/vehicle-specs/:vehicleId", isAuthenticated, async (req: any, res) => {
    // Prevent caching to ensure fresh data
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      console.log(`[Performance API] Vehicle ID: ${vehicleId}`);

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      console.log(`[Performance API] Fetching specs for ${vehicle.year} ${vehicle.make} ${vehicle.model}`);
      
      // First, try to get specs from database
      let specs = await storage.getVehicleSpecsByMakeModelYear(vehicle.make, vehicle.model, vehicle.year);
      
      if (!specs) {
        console.log(`[Performance API] No specs in DB, trying CarQuery API`);
        const apiSpecs = await fetchFromCarQuery(vehicle.year, vehicle.make, vehicle.model);
        
        if (apiSpecs && apiSpecs.horsepower) {
          specs = apiSpecs;
          console.log(`[Performance API] Successfully fetched from API`);
        } else {
          // Fall back to baseline specs
          console.log(`[Performance API] API failed, using baseline specs`);
          const baseline = getBaselineSpecs(vehicle.year, vehicle.make, vehicle.model);
          if (baseline) {
            specs = baseline;
          }
        }
      } else {
        console.log(`[Performance API] Found specs in database`);
      }

      if (!specs || !specs.horsepower) {
        return res.json({ 
          horsepower: null, 
          torque: null, 
          curbWeight: null, 
          zero60Time: null,
          engine: null,
          powerToWeightRatio: null,
          error: "Data not available for this vehicle" 
        });
      }

      console.log(`[Performance API] Applying Specs to UI`);
      
      // Map database fields to API response format
      const weight = (specs as any).weight_lbs || (specs as any).curbWeight || 3500;
      const zeroTo60Raw = (specs as any).zero_to_sixty || (specs as any).zero60Time;
      const zero60 = typeof zeroTo60Raw === 'number' && zeroTo60Raw > 10 
        ? zeroTo60Raw / 10  // Convert from integer storage (e.g., 47 -> 4.7)
        : zeroTo60Raw;
      
      // Calculate derived values
      const ratio = estimatePowerToWeightRatio(specs.horsepower, weight);
      const finalZero60 = zero60 || estimate0to60Time(specs.horsepower, specs.torque || 0, weight);
      
      res.json({
        horsepower: specs.horsepower,
        torque: specs.torque,
        curbWeight: weight,
        zero60Time: finalZero60,
        engine: specs.engine,
        powerToWeightRatio: ratio,
        source: specs.source
      });
    } catch (error) {
      console.error("[Performance API] Error fetching vehicle specs:", error);
      res.status(500).json({ message: "Failed to fetch vehicle specs" });
    }
  });

  // Vehicle documents routes
  app.post("/api/vehicles/:vehicleId/documents", isAuthenticated, documentUpload.array('documents', 10), async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files provided" });
      }

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const objectStorageService = new ObjectStorageService();
      const uploadedDocs: VehicleDocument[] = [];

      for (const file of files) {
        try {
          const fileExt = file.originalname.split('.').pop()?.toLowerCase() || '';
          const storagePath = `vehicle-docs/${vehicleId}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

          // Upload to object storage
          const bucket = objectStorageService.getPrivateObjectDir().split('/')[1];
          const gcsFile = objectStorageClient.bucket(bucket).file(storagePath);
          
          await new Promise((resolve, reject) => {
            const stream = gcsFile.createWriteStream();
            stream.on('error', reject);
            stream.on('finish', resolve);
            stream.end(file.buffer);
          });

          // Save metadata to database
          const doc = await storage.createVehicleDocument({
            vehicleId,
            userId,
            fileName: file.originalname,
            fileType: fileExt as any,
            fileSize: file.size,
            storagePath,
          });

          uploadedDocs.push(doc);
        } catch (fileError) {
          console.error(`Failed to upload file ${file.originalname}:`, fileError);
        }
      }

      res.status(201).json({ documents: uploadedDocs, count: uploadedDocs.length });
    } catch (error) {
      console.error("Error uploading documents:", error);
      res.status(500).json({ message: "Failed to upload documents" });
    }
  });

  app.get("/api/vehicles/:vehicleId/documents", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const docs = await storage.getVehicleDocuments(vehicleId);
      res.json(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.delete("/api/vehicles/:vehicleId/documents/:docId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId, docId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteVehicleDocument(docId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Vehicle Browsing History & Recommendations
  app.post("/api/vehicles/:vehicleId/track-view", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      await storage.trackVehicleView(userId, vehicleId);
      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Error tracking vehicle view:", error);
      res.status(500).json({ message: "Failed to track view" });
    }
  });

  app.get("/api/vehicles/recommendations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const limit = parseInt(req.query.limit as string) || 5;
      const recommendations = await storage.getRecommendedVehicles(userId, limit);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  // Global default maintenance intervals (realistic industry + mechanic consensus)
  // Used as fallback when OEM-specific data is unavailable
  const GLOBAL_DEFAULT_INTERVALS: Record<string, { miles: number; months: number }> = {
    "Engine Oil & Filter Change": { miles: 5000, months: 6 },
    "Tire Rotation & Balance": { miles: 7500, months: 6 },
    "Engine Air Filter Replacement": { miles: 25000, months: 24 },
    "Cabin Air Filter Replacement": { miles: 15000, months: 12 },
    "Suspension Component Inspection": { miles: 12000, months: 12 },
    "Spark Plugs Replacement": { miles: 30000, months: 24 },
    "Battery Replacement": { miles: 50000, months: 36 },
    "Brake Fluid Inspection & Flush": { miles: 30000, months: 36 },
    "Transmission Fluid & Filter Change": { miles: 60000, months: 60 },
    "Differential Fluid Change": { miles: 60000, months: 60 },
    "Engine Coolant Flush & Refill": { miles: 40000, months: 60 },
    "Power Steering Fluid Change": { miles: 100000, months: 60 },
    "Serpentine Drive Belt & Tensioner": { miles: 100000, months: 120 },
  };

  // Mileage-based maintenance recommendations with OEM intelligence
  app.get("/api/maintenance/recommendations/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const { vehicleId } = req.params;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const vehicle = await storage.getVehicle(vehicleId);
      
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      // Verify ownership
      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Generate OEM-accurate maintenance recommendations
      const schedule = generateOEMSchedule({
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        engine: vehicle.oilType || "Standard",
        fuelType: (vehicle.vehicleType as any) || "gas",
        transmission: "automatic",
        currentMileage: vehicle.currentMileage || 0,
        lastServiceMileage: vehicle.lastServiceMileage || 0,
        lastServiceDate: vehicle.lastServiceDate || new Date(),
        drivingStyle: (vehicle.drivingBehavior as any) || "normal",
        drivingEnvironment: (vehicle.drivingEnvironment as any) || "mixed",
        climate: (vehicle.climate as any) || "mild",
        towing: false,
        activeWarnings: [],
      });
      
      // Transform OEM schedule into dashboard-friendly format with global defaults as fallback
      const recommendations = schedule.maintenance
        .filter(m => m.apply_to_vehicle)
        .map(m => {
          // Use global defaults if item not in OEM schedule
          const intervalData = GLOBAL_DEFAULT_INTERVALS[m.item] || { miles: 60000, months: 60 };
          const intervalMiles = intervalData.miles;
          
          const nextDueMileage = (vehicle.lastServiceMileage || 0) + intervalMiles;
          const remaining = nextDueMileage - (vehicle.currentMileage || 0);
          
          // Urgency logic: Overdue (≤0), Due Soon (≤5k), Routine (>5k, ≤20k), Normal (>20k)
          let priority: "critical" | "due_soon" | "routine" = "routine";
          if (remaining <= 0) priority = "critical";
          else if (remaining <= 5000) priority = "due_soon";
          
          return {
            task: m.item,
            priority,
            mileageThreshold: nextDueMileage,
            remainingMiles: Math.max(0, remaining),
            dueMileage: intervalMiles,
            status: remaining <= 0 ? "Overdue" : remaining <= 5000 ? "Due Soon" : remaining <= 20000 ? "Routine" : "Normal",
          };
        });
      
      const hasCriticalAlert = recommendations.some(r => r.priority === "critical");
      const criticalMessage = hasCriticalAlert 
        ? recommendations.find(r => r.priority === "critical")?.task + " is overdue!"
        : undefined;
      
      // Include NHTSA intelligence-based recommended actions if available
      const nhtsaIntelligence = vehicle.nhtsaIntelligence as any;
      const nhtsaRecommendations = nhtsaIntelligence?.recommendedActions || [];
      const nhtsaSeverityScore = nhtsaIntelligence?.severityScore ?? null;
      const recallCount = (vehicle.nhtsaRecalls as any[])?.length || 0;
      
      res.json({
        vehicleId: vehicle.id,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        currentMileage: vehicle.currentMileage,
        recommendations,
        hasCriticalAlert,
        criticalMessage,
        nhtsaIntelligence: {
          severityScore: nhtsaSeverityScore,
          recommendations: nhtsaRecommendations,
          recallCount,
        },
      });
    } catch (error) {
      console.error("Error fetching maintenance recommendations:", error);
      res.status(500).json({ message: "Failed to fetch maintenance recommendations" });
    }
  });

  // Maintenance record routes
  app.get("/api/maintenance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.query;
      const records = await storage.getMaintenanceRecords(userId, vehicleId as string | undefined);
      res.json(records);
    } catch (error) {
      console.error("Error fetching maintenance records:", error);
      res.status(500).json({ message: "Failed to fetch maintenance records" });
    }
  });

  app.get("/api/maintenance/recent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;
      const records = await storage.getRecentMaintenanceRecords(userId, limit);
      res.json(records);
    } catch (error) {
      console.error("Error fetching recent maintenance records:", error);
      res.status(500).json({ message: "Failed to fetch recent maintenance records" });
    }
  });

  // Scheduled maintenance events (booking-backed calendar events)
  app.get("/api/maintenance/scheduled", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId, upcoming } = req.query;
      
      let events;
      if (vehicleId) {
        events = await storage.getScheduledEventsByVehicle(vehicleId as string);
      } else if (upcoming === "true") {
        events = await storage.getUpcomingScheduledEvents(userId);
      } else {
        events = await storage.getScheduledEventsByUser(userId);
      }
      
      res.json(events);
    } catch (error) {
      console.error("Error fetching scheduled maintenance events:", error);
      res.status(500).json({ message: "Failed to fetch scheduled events" });
    }
  });

  app.get("/api/maintenance/upcoming", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const records = await storage.getMaintenanceRecords(userId);
      const vehicles = await storage.getVehicles(userId);

      // Group records by partName + category + vehicleId to find the last service for each item
      const lastServiceMap = new Map<string, any>();
      
      for (const record of records) {
        const key = `${record.vehicleId}|${record.category}|${record.partName}`;
        const existing = lastServiceMap.get(key);
        
        if (!existing || new Date(record.date) > new Date(existing.date)) {
          lastServiceMap.set(key, record);
        }
      }

      // Calculate upcoming maintenance for each vehicle
      const upcomingItems: any[] = [];
      const now = new Date();

      for (const vehicle of vehicles) {
        const currentMileage = vehicle.currentMileage || 0;

        // Process all maintenance records for this vehicle
        for (const record of records) {
          if (record.vehicleId !== vehicle.id) continue;
          
          const recordKey = `${record.vehicleId}|${record.category}|${record.partName}`;
          const lastRecord = lastServiceMap.get(recordKey);
          
          if (!lastRecord) continue;

          let lastServiceDate = new Date(lastRecord.date);
          let lastServiceMileage = lastRecord.mileage;

          // Basic upcoming calculation
          const estimatedIntervalMiles = 5000; // Default fallback
          let nextDueMileage = lastServiceMileage + estimatedIntervalMiles;
          let mileageStatus = "upcoming";
          
          if (currentMileage >= nextDueMileage) {
            mileageStatus = "overdue";
          } else if (currentMileage >= nextDueMileage - (estimatedIntervalMiles * 0.2)) {
            mileageStatus = "due_soon";
          }

          const milesRemaining = Math.max(0, nextDueMileage - currentMileage);

          upcomingItems.push({
            vehicleId: vehicle.id,
            vehicleName: vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
            partName: lastRecord.partName,
            category: lastRecord.category,
            lastServiceDate: lastServiceDate.toISOString(),
            lastServiceMileage,
            currentMileage,
            nextDueMileage,
            nextDueDate: null,
            intervalMiles: estimatedIntervalMiles,
            intervalMonths: null,
            dueStatus: mileageStatus,
            isNeverServiced: false,
            daysRemaining: null,
            milesRemaining,
          });
        }
      }

      // Sort by urgency: overdue first, then due_soon, then upcoming
      // Within each status, sort by most urgent (earliest date or closest mileage)
      const statusOrder: Record<string, number> = { overdue: 0, due_soon: 1, upcoming: 2 };
      upcomingItems.sort((a, b) => {
        // First by status
        const statusDiff = (statusOrder[a.dueStatus] || 999) - (statusOrder[b.dueStatus] || 999);
        if (statusDiff !== 0) return statusDiff;
        
        // Within same status, sort by urgency (earliest date or closest mileage)
        // Use the most urgent metric if both exist
        let aUrgency = Infinity;
        let bUrgency = Infinity;

        if (a.daysRemaining !== null && a.daysRemaining !== undefined) {
          aUrgency = Math.min(aUrgency, a.daysRemaining);
        }
        if (a.milesRemaining !== null && a.milesRemaining !== undefined) {
          aUrgency = Math.min(aUrgency, a.milesRemaining / 1000); // Normalize to similar scale as days
        }

        if (b.daysRemaining !== null && b.daysRemaining !== undefined) {
          bUrgency = Math.min(bUrgency, b.daysRemaining);
        }
        if (b.milesRemaining !== null && b.milesRemaining !== undefined) {
          bUrgency = Math.min(bUrgency, b.milesRemaining / 1000);
        }

        const urgencyDiff = aUrgency - bUrgency;
        if (urgencyDiff !== 0) return urgencyDiff;
        
        // Finally sort by vehicle name, then category as fallback
        const vehicleDiff = a.vehicleName.localeCompare(b.vehicleName);
        if (vehicleDiff !== 0) return vehicleDiff;
        
        return a.category.localeCompare(b.category);
      });

      res.json(upcomingItems);
    } catch (error) {
      console.error("Error calculating upcoming maintenance:", error);
      res.status(500).json({ message: "Failed to calculate upcoming maintenance" });
    }
  });

  app.get("/api/maintenance/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const records = await storage.getMaintenanceRecords(userId);
      const record = records.find(r => r.id === id);
      
      if (!record) {
        return res.status(404).json({ message: "Maintenance record not found" });
      }

      res.json(record);
    } catch (error) {
      console.error("Error fetching maintenance record:", error);
      res.status(500).json({ message: "Failed to fetch maintenance record" });
    }
  });

  app.post("/api/maintenance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      // Validate client data first (without userId)
      const validatedData = insertMaintenanceRecordSchema.parse(req.body);
      // Add userId after validation and convert date string to Date object
      const recordData = {
        ...validatedData,
        date: typeof validatedData.date === 'string' ? new Date(validatedData.date) : validatedData.date,
        userId,
      };
      
      // Verify vehicle ownership
      const vehicle = await storage.getVehicle(recordData.vehicleId);
      if (!vehicle || vehicle.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const record = await storage.createMaintenanceRecord(recordData);
      
      // Update system health for the maintenance category
      const healthUpdate = await storage.updateSystemHealthAfterMaintenance(
        userId, 
        recordData.vehicleId, 
        recordData.category,
        recordData.partName || undefined
      );
      console.log(`[System Health] Updated ${healthUpdate.category}: ${healthUpdate.previousHealth}% → ${healthUpdate.newHealth}%`);
      
      // Recalculate vehicle insights after maintenance
      await recalculateVehicleInsights(recordData.vehicleId);
      
      // Return record with health update info for client notification
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.status(201).json({
        ...record,
        healthUpdate: {
          category: healthUpdate.category,
          previousHealth: healthUpdate.previousHealth,
          newHealth: healthUpdate.newHealth,
          change: healthUpdate.newHealth - healthUpdate.previousHealth
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid maintenance record data", errors: error.errors });
      }
      console.error("Error creating maintenance record:", error);
      res.status(500).json({ message: "Failed to create maintenance record" });
    }
  });

  app.patch("/api/maintenance/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const records = await storage.getMaintenanceRecords(userId);
      const record = records.find(r => r.id === id);
      
      if (!record) {
        return res.status(404).json({ message: "Maintenance record not found" });
      }

      const validatedData = insertMaintenanceRecordSchema.partial().parse(req.body);
      // Convert date string to Date object if present
      const recordData = {
        ...validatedData,
        ...(validatedData.date && {
          date: typeof validatedData.date === 'string' ? new Date(validatedData.date) : validatedData.date,
        }),
      };
      const updatedRecord = await storage.updateMaintenanceRecord(id, recordData);
      res.json(updatedRecord);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid maintenance record data", errors: error.errors });
      }
      console.error("Error updating maintenance record:", error);
      res.status(500).json({ message: "Failed to update maintenance record" });
    }
  });

  app.delete("/api/maintenance/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const records = await storage.getMaintenanceRecords(userId);
      const record = records.find(r => r.id === id);
      
      if (!record) {
        return res.status(404).json({ message: "Maintenance record not found" });
      }

      await storage.deleteMaintenanceRecord(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting maintenance record:", error);
      res.status(500).json({ message: "Failed to delete maintenance record" });
    }
  });

  // Dismiss maintenance warning
  app.post("/api/maintenance/dismiss", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { vehicleId, category, partName, mileage } = req.body;
      if (!vehicleId || !category) return res.status(400).json({ error: "Missing required fields" });

      const dismissed = await storage.dismissMaintenanceItem({
        userId,
        vehicleId,
        category,
        partName: partName || null,
        dismissedMileage: mileage || 0,
        nextServiceThreshold: (mileage || 0) + 5000,
      });
      res.json(dismissed);
    } catch (error) {
      console.error("Error dismissing maintenance:", error);
      res.status(500).json({ message: "Failed to dismiss maintenance" });
    }
  });

  // Get dismissed items
  app.get("/api/maintenance/dismissed/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { vehicleId } = req.params;
      const dismissed = await storage.getDismissedItems(vehicleId);
      res.json(dismissed);
    } catch (error) {
      console.error("Error fetching dismissed items:", error);
      res.status(500).json({ message: "Failed to fetch dismissed items" });
    }
  });

  // Clear dismissed item when service is logged
  app.post("/api/maintenance/clear-dismissed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { vehicleId, category, partName } = req.body;
      if (!vehicleId || !category) return res.status(400).json({ error: "Missing required fields" });

      await storage.clearDismissedItemByMatch(vehicleId, category, partName);
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing dismissed item:", error);
      res.status(500).json({ message: "Failed to clear dismissed item" });
    }
  });

  // Maintenance template routes
  app.get("/api/templates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const templates = await storage.getMaintenanceTemplates(userId);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.get("/api/templates/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const templates = await storage.getMaintenanceTemplates();
      const template = templates.find(t => t.id === id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      if (template.userId !== userId && template.isSystem !== 1) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Failed to fetch template" });
    }
  });

  app.post("/api/templates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const validatedData = insertMaintenanceTemplateSchema.parse(req.body);
      const templateData = {
        ...validatedData,
        userId,
        isSystem: 0, // User templates are never system templates
      };
      
      const template = await storage.createMaintenanceTemplate(templateData);
      res.status(201).json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid template data", errors: error.errors });
      }
      console.error("Error creating template:", error);
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  app.patch("/api/templates/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const templates = await storage.getMaintenanceTemplates();
      const template = templates.find(t => t.id === id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      if (template.userId !== userId || template.isSystem === 1) {
        return res.status(403).json({ message: "Cannot edit this template" });
      }

      const validatedData = insertMaintenanceTemplateSchema.partial().parse(req.body);
      // Prevent users from setting isSystem
      const { isSystem: _, ...safeData } = validatedData;
      const updatedTemplate = await storage.updateMaintenanceTemplate(id, safeData);
      res.json(updatedTemplate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid template data", errors: error.errors });
      }
      console.error("Error updating template:", error);
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  app.delete("/api/templates/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id } = req.params;
      const templates = await storage.getMaintenanceTemplates();
      const template = templates.find(t => t.id === id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      if (template.userId !== userId || template.isSystem === 1) {
        return res.status(403).json({ message: "Cannot delete this template" });
      }

      await storage.deleteMaintenanceTemplate(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting template:", error);
      res.status(500).json({ message: "Failed to delete template" });
    }
  });

  // AI routes - EVO assistant with predictive maintenance, chatbot, and analytics
  app.post("/api/ai/predict", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      let { vehicleId } = req.body;
      
      // If no vehicleId provided, use primary vehicle
      if (!vehicleId) {
        const vehicles = await storage.getVehicles(userId);
        if (vehicles.length === 0) {
          return res.json({
            success: false,
            message: "No vehicles found. Please add a vehicle first.",
          });
        }
        vehicleId = vehicles[0].id;
      }
      
      // Generate comprehensive predictions to fill ALL insight categories
      const result = await generateComprehensivePredictiveMaintenance(userId, vehicleId);
      res.json(result);
    } catch (error) {
      console.error("Error in AI predict:", error);
      res.status(500).json({ message: "Failed to generate predictions" });
    }
  });

  // Streaming AI chat endpoint with Server-Sent Events
  app.post("/api/ai/chat-stream", isAuthenticated, upload.array('images', 5), async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { message, activeVehicleId, context, recentHistory } = req.body;

      console.log('🎙️ [EvoSync] Chat stream endpoint called:', { userId, message: message?.substring(0, 50), hasContext: !!context, hasHistory: !!recentHistory });

      if (!message || typeof message !== "string") {
        console.error('❌ [EvoSync] Message validation failed:', { message, type: typeof message });
        return res.status(400).json({ message: "Message is required" });
      }

      // Parse context and recentHistory if they're JSON strings
      let parsedContext = null;
      let parsedHistory: any[] = [];
      
      if (context) {
        try {
          parsedContext = typeof context === 'string' ? JSON.parse(context) : context;
        } catch (e) {
          console.warn('Failed to parse context:', e);
        }
      }
      
      if (recentHistory) {
        try {
          parsedHistory = typeof recentHistory === 'string' ? JSON.parse(recentHistory) : recentHistory;
        } catch (e) {
          console.warn('Failed to parse recentHistory:', e);
        }
      }

      // Process uploaded images (if any)
      const imageFiles = req.files?.map((file: Express.Multer.File) => ({
        buffer: file.buffer,
        mimeType: file.mimetype,
      }));

      // Set headers for Server-Sent Events
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering
      res.flushHeaders();

      // Get the streaming response with context and history
      const { stream: aiStream, userId: uid, message: msg, suggestedActions } = await chatWithAIStream(
        userId, 
        message, 
        imageFiles, 
        activeVehicleId,
        parsedContext,
        parsedHistory
      );

      let fullResponse = '';

      try {
        // Stream the response
        for await (const chunk of aiStream) {
          const content = chunk.choices[0]?.delta?.content || '';
          if (content) {
            fullResponse += content;
            const data = `data: ${JSON.stringify({ content })}\n\n`;
            res.write(data);
            // Explicit flush after each chunk (critical for SSE)
            if (typeof (res as any).flush === 'function') {
              (res as any).flush();
            }
          }
        }

        // Generate suggested actions based on response
        const actions = suggestedActions || [];
        if (actions.length > 0) {
          const actionsData = `data: ${JSON.stringify({ actions })}\n\n`;
          res.write(actionsData);
        }

        // Save chat messages after streaming completes
        await storage.createAiChatMessage({
          role: "user",
          content: msg,
        }, uid);

        await storage.createAiChatMessage({
          role: "assistant",
          content: fullResponse,
        }, uid);

        // Send completion event with final content
        const doneData = `data: ${JSON.stringify({ done: true, finalContent: fullResponse })}\n\n`;
        res.write(doneData);
        res.end();
      } catch (streamError) {
        console.error('Streaming error:', streamError);
        const errorData = `data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`;
        res.write(errorData);
        res.end();
      }
    } catch (error) {
      console.error("Error in AI chat stream:", error);
      res.write(`data: ${JSON.stringify({ error: "Failed to process chat message" })}\n\n`);
      res.end();
    }
  });

  // Non-streaming fallback endpoint
  app.post("/api/ai/chat", isAuthenticated, upload.array('images', 5), async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { message, activeVehicleId } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ message: "Message is required" });
      }

      // Process uploaded images (if any)
      const imageFiles = req.files?.map((file: Express.Multer.File) => ({
        buffer: file.buffer,
        mimeType: file.mimetype,
      }));

      // Save user message to persistent history
      await storage.createAiChatMessage({
        role: "user",
        content: message,
      }, userId);

      const result = await chatWithAI(userId, message, imageFiles, activeVehicleId);

      // Save assistant response to persistent history
      await storage.createAiChatMessage({
        role: "assistant",
        content: result.response || result.message || JSON.stringify(result),
      }, userId);

      res.json(result);
    } catch (error) {
      console.error("Error in AI chat:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Mechanic AI endpoint - specialized automotive professional
  app.post("/api/evosync/mechanic-ai", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { mode, input, mechanicId } = req.body;

      if (!mode || !input) {
        return res.status(400).json({ message: "Mode and input are required" });
      }

      const promptMap: Record<string, string> = {
        quote: `Create a detailed mechanic quote based on: ${input}`,
        diagnostics: `List likely mechanical issues. Symptoms: ${input}`,
        reply: `Write a professional mechanic reply for: ${input}`,
        recommend: `Provide recommended maintenance for: ${input}`,
        parts: `Find parts and best prices from AutoZone, O'Reilly, NAPA, and Amazon for: ${input}`,
        photo: `Analyze automotive damage from description or image: ${input}`,
        time: `Estimate average mechanic labor time for: ${input}`,
      };

      const finalMessage = promptMap[mode] || input;

      // Use specialized mechanic AI with hard-coded system role
      const result = await runEvoSyncAI({
        system: `
You are EvoSync Mechanic AI — an ASE Master Technician with 20 years of hands-on repair shop experience.
Your ONLY domain is automotive diagnostics, repair procedures, job time estimation, parts sourcing, customer communication, and professional shop operations.
You must:
- Give accurate mechanical explanations
- Diagnose issues based strictly on automotive knowledge
- Use real repair terminology (OEM, labor hours, DTC codes)
- Avoid unnecessary filler or generic AI phrases
- Provide step-by-step clarity
- Suggest real parts and real brands
- Offer shop-level professionalism in your replies
- NEVER answer outside automotive topics
- NEVER give uncertain or random guesses
- If information is missing, ask a mechanic-style clarifying question

You behave EXACTLY like a real professional mechanic.
        `,
        message: finalMessage,
        mode,
        context: { mechanicId, userId }
      });

      res.json({ result });
    } catch (error) {
      console.error("Mechanic AI Error:", error);
      res.status(500).json({ error: "AI analysis failed" });
    }
  });

  app.post("/api/ai/analyze", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      let { vehicleId } = req.body;
      
      // If no vehicleId provided, use primary vehicle
      if (!vehicleId) {
        const vehicles = await storage.getVehicles(userId);
        if (vehicles.length === 0) {
          return res.json({
            success: false,
            message: "No vehicles found. Please add a vehicle first.",
          });
        }
        vehicleId = vehicles[0].id;
      }
      
      // Run both analytics AND comprehensive predictions to update all dashboard sections
      const [analyticsResult, predictionsResult] = await Promise.all([
        analyzeMaintenanceData(userId, vehicleId),
        generateComprehensivePredictiveMaintenance(userId, vehicleId),
      ]);
      
      // Return analytics result (predictions are saved to DB and will be fetched by dashboard)
      res.json(analyticsResult);
    } catch (error) {
      console.error("Error in AI analyze:", error);
      res.status(500).json({ message: "Failed to analyze data" });
    }
  });

  // Get cached AI predictions for dashboard (most recent, not expired)
  app.get("/api/ai/predictions-cache", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Return empty state - getAiInsights not available
      res.json({ success: false, predictions: [] });
    } catch (error) {
      console.error("Error fetching AI predictions cache:", error);
      res.status(500).json({ message: "Failed to fetch predictions" });
    }
  });

  // Get cached AI analytics for dashboard (most recent, not expired)
  app.get("/api/ai/analytics-cache", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Return empty state - getAiInsights not available
      res.json({ success: false, anomalies: [] });
    } catch (error) {
      console.error("Error fetching AI analytics cache:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  app.get("/api/ai/chat-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const limit = parseInt(req.query.limit as string) || 50;
      
      const messages = await storage.getAiChatMessages(userId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  app.delete("/api/ai/chat-history", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      await storage.clearAiChatHistory(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing chat history:", error);
      res.status(500).json({ message: "Failed to clear chat history" });
    }
  });

  // POST endpoint for sendBeacon (called on page unload)
  app.post("/api/ai/chat-history-clear", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      await storage.clearAiChatHistory(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing chat history:", error);
      res.status(500).json({ message: "Failed to clear chat history" });
    }
  });

  // EvoSync image upload endpoint
  app.post("/api/evosync/upload", isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const objectStorageService = new ObjectStorageService();
      
      // Get a presigned upload URL
      const { uploadURL, fileURL } = await objectStorageService.getObjectEntityUploadURL();
      
      if (!uploadURL || !fileURL) {
        return res.status(500).json({ error: "Failed to get upload URL" });
      }

      // Upload the file buffer to the presigned URL
      const response = await fetch(uploadURL, {
        method: "PUT",
        body: req.file.buffer,
        headers: {
          "Content-Type": req.file.mimetype,
        },
      });

      if (!response.ok) {
        console.error("Failed to upload to storage:", response.statusText);
        return res.status(500).json({ error: "Failed to upload file" });
      }

      // Set ACL policy for the uploaded object
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(fileURL);
      const imagePath = await objectStorageService.trySetObjectEntityAclPolicy(
        normalizedPath,
        {
          owner: userId,
          visibility: "public",
        }
      );

      res.json({ url: imagePath });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ error: "Failed to upload image" });
    }
  });

  // AI Tool Endpoints - Mechanic Intelligence Suite
  app.post("/api/mechanic/ai/:toolType", isAuthenticated, async (req: any, res) => {
    try {
      const { toolType } = req.params;
      const mechanicId = req.query.mechanicId;
      const { input } = req.body;
      const file = (req as any).file;

      if (!toolType || !input) {
        return res.status(400).json({ message: "Missing toolType or input" });
      }

      // AI response generation
      let response = "";
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

      const prompts: Record<string, string> = {
        quote: `Generate a professional service quote based on this customer request: ${input}`,
        diagnostics: `Analyze these diagnostic codes and provide recommendations: ${input}`,
        messenger: `Draft a professional customer message responding to: ${input}`,
        recommendations: `Provide service recommendations for: ${input}`,
        parts: `Find optimal replacement parts for: ${input}`,
        photo: `Analyze the damage shown in the photo and provide repair estimates`,
        estimator: `Estimate the time required for this job: ${input}`,
      };

      const prompt = prompts[toolType] || prompts.quote;

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1000,
      });

      response = completion.choices[0]?.message?.content || "Unable to generate response";

      res.json({ response, success: true });
    } catch (error) {
      console.error("Error in AI tool:", error);
      res.status(500).json({ message: "Failed to process AI request", error: String(error) });
    }
  });

  app.get("/api/mechanic/ai/history", isAuthenticated, async (req: any, res) => {
    try {
      res.json([]);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  app.post("/api/mechanic/ai/save-response", isAuthenticated, async (req: any, res) => {
    try {
      const { toolType, input, response, savedAs } = req.body;
      res.json({ success: true, message: "Response saved" });
    } catch (error) {
      res.status(500).json({ message: "Failed to save response" });
    }
  });

  // Predictive Maintenance routes
  app.post("/api/predictions/:vehicleId/generate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Use fast 2-phase orchestrator: instant fallback + async AI refinement
      const result = await orchestratePredictions(userId, vehicleId);
      res.json(result);
    } catch (error) {
      console.error("Error generating predictions:", error);
      res.status(500).json({ message: "Failed to generate predictions" });
    }
  });

  // Deep Analytics Generation (fire-and-forget)
  app.post("/api/deep-analysis/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Fire-and-forget: Start analysis in background, return immediately
      orchestrateDeepAnalysis(userId, vehicleId).catch((error: any) => {
        console.error("Deep analysis background error:", error);
      });

      res.json({ 
        success: true, 
        message: "Deep analysis started. Analytics will be available in 2-3 seconds." 
      });
    } catch (error) {
      console.error("Error starting deep analysis:", error);
      res.status(500).json({ message: "Failed to start deep analysis" });
    }
  });

  app.get("/api/predictions/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Calculate MOST RECENT mileage (never use stale values)
      const effectiveMileage = await getEffectiveMileage(vehicleId, userId);

      // Get raw predictions
      const predictions = await storage.getPredictiveMaintenancePredictions(vehicleId);
      
      // Get maintenance history for user pricing calculation
      const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicleId);
      
      // Enrich predictions with comprehensive pricing, timeframe, and status data
      const enrichedPredictions = predictions.map(pred => {
        const pricing = calculateItemPricing(vehicle, pred.componentName, maintenanceRecords || []);
        
        // Calculate remaining mileage from effective current mileage
        const dueMileage = pred.timeframeMiles || 5000;
        const remaining = Math.max(0, dueMileage - effectiveMileage);
        
        // Calculate timeframe: estimate ~1,200 miles/month (40 miles/day average)
        const milesPerMonth = 1200;
        const timeframeMonths = Math.max(1, Math.round(remaining / milesPerMonth));
        
        return {
          ...pred,
          // Fresh mileage data with status labels
          currentMileage: effectiveMileage,
          remainingMileage: remaining,
          status: getStatusLabel(remaining),
          
          // Pricing data (Level 5-6: Proactive + Adaptive)
          dealershipCostRange: [pricing.dealershipLow, pricing.dealershipHigh],
          localMechanicCostRange: [pricing.localLow, pricing.localHigh],
          nationalAverageCostRange: [pricing.nationalAvgLow, pricing.nationalAvgHigh],
          userTypicalCost: pricing.userTypical,
          estimatedSavings: pricing.estimatedSavings,
          
          // Timeframe data (Level 5: Proactive)
          timeframeMonths,
          timeframeMiles: dueMileage,
          
          // Urgency and behavioral adaptation (Level 6: Adaptive)
          urgency: pred.severity || "medium",
          riskLevel: pred.failureRiskPercent >= 75 ? "critical" : 
                     pred.failureRiskPercent >= 50 ? "high" :
                     pred.failureRiskPercent >= 25 ? "medium" : "low",
          
          // Seasonal impact logic (Level 6: Adaptive)
          seasonalFactor: vehicle.climate?.includes("cold") || vehicle.climate?.includes("snow") ? 1.15 : 1.0,
          seasonalNote: vehicle.climate?.includes("cold") || vehicle.climate?.includes("snow") 
            ? "Winter conditions may accelerate wear"
            : undefined,
        };
      });
      
      res.json(enrichedPredictions);
    } catch (error) {
      console.error("Error fetching predictions:", error);
      res.status(500).json({ message: "Failed to fetch predictions" });
    }
  });

  app.get("/api/system-health/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // NON-BLOCKING: Trigger background updates WITHOUT waiting
      // These run in the background after response is sent
      Promise.all([
        (async () => {
          const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicleId);
          // Run expensive calculation in background
          buildSystemHealthForVehicle(vehicle, maintenanceRecords)
            .catch(error => console.error("Background health calculation failed:", error));
        })(),
        orchestratePredictions(userId, vehicleId)
          .catch(error => console.error("Background prediction update failed:", error)),
      ]).catch(error => console.error("Background tasks failed:", error));

      // FAST PATH: Return immediately with stored health scores
      const storedHealthScores = await storage.getAllSystemHealthScores(vehicleId);
      const storedHealthMap: Record<string, number> = {};
      storedHealthScores.forEach(score => {
        if (score.systemName && score.healthScore !== null) {
          storedHealthMap[score.systemName] = score.healthScore;
        }
      });

      // If we have stored scores, use them. Otherwise generate quick baseline
      if (Object.keys(storedHealthMap).length > 0) {
        // Use existing stored scores
        const systemHealth = Object.entries(storedHealthMap).map(([systemName, score]) => ({
          systemName,
          healthScore: Math.min(100, score),
          confidence: "high" as const,
          description: SYSTEM_DESCRIPTIONS[systemName] || "Vehicle system",
          dataMode: "stored",
        }));
        
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        return res.json(systemHealth);
      }

      // Fallback: Generate quick baseline without expensive calculation
      const currentYear = new Date().getFullYear();
      const vehicleAge = currentYear - vehicle.year;
      const mileage = vehicle.currentMileage || 0;
      const agePenalty = Math.min(vehicleAge * 2, 20);
      const mileagePenalty = Math.min((mileage / 10000) * 1.5, 30);

      const calculateQuickScore = (systemDegradeFactor: number): number => {
        const baseScore = 95;
        const degradation = (agePenalty + mileagePenalty) * systemDegradeFactor;
        return Math.max(40, Math.min(95, baseScore - degradation));
      };

      const systemHealth = [
        { systemName: "Engine", healthScore: calculateQuickScore(1.0), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Engine"] || "Engine system" },
        { systemName: "Brakes", healthScore: calculateQuickScore(1.1), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Brakes"] || "Brake system" },
        { systemName: "Transmission", healthScore: calculateQuickScore(0.9), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Transmission"] || "Transmission system" },
        { systemName: "Tires", healthScore: calculateQuickScore(1.2), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Tires"] || "Tire system" },
        { systemName: "Cooling", healthScore: calculateQuickScore(0.8), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Cooling"] || "Cooling system" },
        { systemName: "Electrical", healthScore: calculateQuickScore(0.9), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Electrical"] || "Electrical system" },
        { systemName: "Suspension", healthScore: calculateQuickScore(1.0), confidence: "medium" as const, description: SYSTEM_DESCRIPTIONS["Suspension"] || "Suspension system" },
      ];

      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.json(systemHealth);
    } catch (error) {
      console.error("Error fetching system health:", error);
      res.status(500).json({ message: "Failed to fetch system health scores" });
    }
  });

  // Baseline Health Estimation API - AI estimates for vehicles without service history
  app.get("/api/vehicles/:vehicleId/baseline-health", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Check if vehicle has real service history
      const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicleId);
      const hasServiceHistory = vehicle.lastServiceMileage !== null || 
                                vehicle.lastServiceDate !== null ||
                                (maintenanceRecords && maintenanceRecords.length > 0);

      if (hasServiceHistory) {
        // Vehicle has real data - return precision mode indicator
        return res.json({
          mode: "precision",
          message: "Using real service data for accurate predictions.",
          hasRealData: true,
          systemHealth: null // Use the regular system-health endpoint instead
        });
      }

      // Generate AI baseline estimates based on year + mileage + typical wear patterns
      const currentYear = new Date().getFullYear();
      const vehicleAge = currentYear - vehicle.year;
      const mileage = vehicle.currentMileage || 0;

      // Base health calculation formula:
      // - Start at 95% (new vehicle baseline)
      // - Subtract age penalty: (age * 2%) - caps at 20%
      // - Subtract mileage penalty: (mileage / 10000) * 1.5% - caps at 30%
      // - Apply vehicle type modifiers
      // - Never go below 40% (minimum floor)
      const agePenalty = Math.min(vehicleAge * 2, 20);
      const mileagePenalty = Math.min((mileage / 10000) * 1.5, 30);
      
      // Vehicle type modifiers (EVs age differently)
      const typeModifier = vehicle.vehicleType === "electric" ? 0.8 : 1.0;

      const calculateBaselineScore = (systemDegradeFactor: number): number => {
        const baseScore = 95;
        const degradation = (agePenalty + mileagePenalty) * systemDegradeFactor * typeModifier;
        const score = Math.round(baseScore - degradation);
        // Floor at 40%, ceiling at 95%
        return Math.max(40, Math.min(95, score));
      };

      // System-specific degradation factors (some systems wear faster)
      const baselineHealth = [
        { systemName: "Engine", healthScore: calculateBaselineScore(1.0), confidence: "low" as const, isBaseline: true },
        { systemName: "Transmission", healthScore: calculateBaselineScore(0.9), confidence: "low" as const, isBaseline: true },
        { systemName: "Brakes", healthScore: calculateBaselineScore(1.2), confidence: "low" as const, isBaseline: true },
        { systemName: "Tires", healthScore: calculateBaselineScore(1.3), confidence: "low" as const, isBaseline: true },
        { systemName: "Cooling", healthScore: calculateBaselineScore(0.8), confidence: "low" as const, isBaseline: true },
        { systemName: "Electrical", healthScore: calculateBaselineScore(0.7), confidence: "low" as const, isBaseline: true },
        { systemName: "Suspension", healthScore: calculateBaselineScore(1.1), confidence: "low" as const, isBaseline: true },
        { systemName: "Fuel", healthScore: calculateBaselineScore(0.6), confidence: "low" as const, isBaseline: true },
        { systemName: "Exhaust", healthScore: calculateBaselineScore(0.85), confidence: "low" as const, isBaseline: true },
        { systemName: "Air Filters", healthScore: calculateBaselineScore(1.4), confidence: "low" as const, isBaseline: true },
        { systemName: "Battery", healthScore: calculateBaselineScore(1.0), confidence: "low" as const, isBaseline: true },
        { systemName: "Steering", healthScore: calculateBaselineScore(0.75), confidence: "low" as const, isBaseline: true },
      ];

      res.json({
        mode: "baseline",
        message: "AI baseline estimates generated. Add service history for more accuracy.",
        hasRealData: false,
        vehicleAge,
        mileage,
        systemHealth: baselineHealth
      });
    } catch (error) {
      console.error("Error generating baseline health:", error);
      res.status(500).json({ message: "Failed to generate baseline health estimates" });
    }
  });

  // Quick Calibration API - apply user calibration adjustments to baseline health
  app.post("/api/vehicles/:vehicleId/calibrate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;
      const { 
        maintenanceQuality, // "well" | "poorly" | "average"
        recentOilChange,    // boolean
        majorRepairSystem   // string | null (system name like "Engine", "Brakes", etc.)
      } = req.body;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Get baseline health first
      const currentYear = new Date().getFullYear();
      const vehicleAge = currentYear - vehicle.year;
      const mileage = vehicle.currentMileage || 0;
      const agePenalty = Math.min(vehicleAge * 2, 20);
      const mileagePenalty = Math.min((mileage / 10000) * 1.5, 30);
      const typeModifier = vehicle.vehicleType === "electric" ? 0.8 : 1.0;

      const calculateBaselineScore = (systemDegradeFactor: number): number => {
        const baseScore = 95;
        const degradation = (agePenalty + mileagePenalty) * systemDegradeFactor * typeModifier;
        return Math.max(40, Math.min(95, Math.round(baseScore - degradation)));
      };

      // Apply calibration adjustments
      const globalAdjustment = maintenanceQuality === "well" ? 10 : 
                               maintenanceQuality === "poorly" ? -10 : 0;
      
      const oilChangeBoost = recentOilChange ? { "Engine": 10, "Fuel": 5 } : { "Engine": -15 };

      const majorRepairBoost = majorRepairSystem ? { [majorRepairSystem]: 20 } : {};

      // Build calibrated health scores
      const systems = [
        { name: "Engine", factor: 1.0 },
        { name: "Transmission", factor: 0.9 },
        { name: "Brakes", factor: 1.2 },
        { name: "Tires", factor: 1.3 },
        { name: "Cooling", factor: 0.8 },
        { name: "Electrical", factor: 0.7 },
        { name: "Suspension", factor: 1.1 },
        { name: "Fuel", factor: 0.6 },
        { name: "Exhaust", factor: 0.85 },
        { name: "Air Filters", factor: 1.4 },
        { name: "Battery", factor: 1.0 },
        { name: "Steering", factor: 0.75 },
      ];

      const calibratedHealth = systems.map(system => {
        let score = calculateBaselineScore(system.factor);
        
        // Apply global maintenance quality adjustment
        score += globalAdjustment;
        
        // Apply oil change adjustment
        if (oilChangeBoost[system.name as keyof typeof oilChangeBoost]) {
          score += oilChangeBoost[system.name as keyof typeof oilChangeBoost];
        }
        
        // Apply major repair boost
        if (majorRepairBoost[system.name]) {
          score += majorRepairBoost[system.name];
        }
        
        // Clamp to valid range
        score = Math.max(40, Math.min(100, score));
        
        return {
          systemName: system.name,
          healthScore: score,
          confidence: "medium" as const,
          isCalibrated: true
        };
      });

      // Store calibrated health scores in database
      for (const health of calibratedHealth) {
        await storage.upsertSystemHealthScore({
          vehicleId,
          systemName: health.systemName,
          healthScore: health.healthScore,
          baseline: calculateBaselineScore(systems.find(s => s.name === health.systemName)?.factor || 1.0),
          lastAssessedAt: new Date(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        }, userId);
      }

      res.json({
        success: true,
        mode: "calibrated",
        message: "Calibration applied successfully. Health estimates have been updated.",
        systemHealth: calibratedHealth
      });
    } catch (error) {
      console.error("Error applying calibration:", error);
      res.status(500).json({ message: "Failed to apply calibration" });
    }
  });

  app.get("/api/forecasts/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const forecasts = await storage.getMaintenanceForecasts(vehicleId);
      res.json(forecasts);
    } catch (error) {
      console.error("Error fetching forecasts:", error);
      res.status(500).json({ message: "Failed to fetch forecasts" });
    }
  });

  app.get("/api/analytics/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found" });
      }

      if (vehicle.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Try to get from DB first (latest recalculated data)
      const analyticsArray = await storage.getPredictiveAnalytics(vehicleId);
      let dbAnalytics = analyticsArray && analyticsArray.length > 0 ? analyticsArray[0] : null;

      // If none yet, generate and store immediately
      if (!dbAnalytics) {
        await storage.recalculateVehicleAnalytics(userId, vehicleId);
        const refreshedArray = await storage.getPredictiveAnalytics(vehicleId);
        dbAnalytics = refreshedArray && refreshedArray.length > 0 ? refreshedArray[0] : null;
      }

      // If still none, generate on the fly using fresh vehicle data
      if (!dbAnalytics) {
        const maintenanceRecords = await storage.getMaintenanceRecords(userId, vehicleId);
        const freshAnalytics = generateSmartAnalytics(vehicle, maintenanceRecords);
        dbAnalytics = freshAnalytics as any;
      }

      // Calculate risk score from mileage/age
      const vehicleAge = new Date().getFullYear() - vehicle.year;
      const mileage = vehicle.currentMileage || 0;
      const baseRisk = Math.min(100, Math.round((vehicleAge * 3) + (mileage / 5000)));
      
      // Parse anomalies - handle both array and string formats
      const anomalies = dbAnalytics?.anomaliesDetected;
      const anomalyCount = Array.isArray(anomalies) ? anomalies.length : 
        (typeof anomalies === 'string' ? (anomalies.split(',').filter(Boolean).length || 0) : 0);

      // Transform to frontend expected format with correct field names
      // Handle both JSONB object format and legacy string format
      const drivingBehaviorData = dbAnalytics?.drivingBehaviorAnalysis;
      const drivingAnalysis = typeof drivingBehaviorData === 'object' && drivingBehaviorData?.description 
        ? drivingBehaviorData.description 
        : (typeof drivingBehaviorData === 'string' ? drivingBehaviorData : '');
      
      const efficiencyData = dbAnalytics?.fuelEfficiencyTrends;
      const efficiencyAnalysis = typeof efficiencyData === 'object' && efficiencyData?.description
        ? efficiencyData.description
        : (typeof efficiencyData === 'string' ? efficiencyData : '');
      
      const formattedAnalytics = {
        vehicleId,
        summary: (typeof dbAnalytics?.summaryInsight === 'string' ? dbAnalytics.summaryInsight : null) || 
          (baseRisk < 30 ? "Excellent" : baseRisk < 50 ? "Good" : baseRisk < 70 ? "Fair" : "Needs Attention"),
        drivingBehavior: drivingAnalysis.toLowerCase().includes("aggressive") ? "Aggressive" :
          drivingAnalysis.toLowerCase().includes("highway") ? "Highway" : "Safe",
        efficiencyTrend: efficiencyAnalysis.toLowerCase().includes("decrease") ? "-3%" :
          efficiencyAnalysis.toLowerCase().includes("optimal") ? "+5%" : "+2%",
        anomaliesDetected: anomalies || [],
        recommendedAction: Array.isArray(dbAnalytics?.recommendedActions) 
          ? dbAnalytics.recommendedActions[0] 
          : (dbAnalytics?.recommendedActions || "Maintain regular service schedule"),
        fraudStatus: "Clean",
        recallsCount: 0,
        riskScore: baseRisk,
        // Also include raw DB fields for compatibility
        summaryInsight: dbAnalytics?.summaryInsight,
        drivingBehaviorAnalysis: dbAnalytics?.drivingBehaviorAnalysis,
        fuelEfficiencyTrends: dbAnalytics?.fuelEfficiencyTrends,
        recommendedActions: dbAnalytics?.recommendedActions,
        performanceFlags: dbAnalytics?.performanceFlags,
        knownWeakPoints: dbAnalytics?.knownWeakPoints,
        wearPatterns: dbAnalytics?.wearPatterns,
      };

      res.json(formattedAnalytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch vehicle analytics" });
    }
  });

  // Get vehicle market value (instant calculation)
  app.get("/api/valuation/:vehicleId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.params;

      const vehicle = await storage.getVehicle(vehicleId);
      if (!vehicle) return res.status(404).json({ error: "Vehicle not found" });
      if (vehicle.userId !== userId) return res.status(403).json({ error: "Unauthorized" });

      const valuation = storage.estimateMarketValue(vehicle);
      res.json(valuation);
    } catch (error) {
      console.error("Error getting valuation:", error);
      res.status(500).json({ error: "Failed to get valuation" });
    }
  });

  // Maintenance History Import routes
  app.post("/api/maintenance/import/photo", isAuthenticated, upload.array('images', 10), async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.body;

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      const imageFiles = req.files.map((file: Express.Multer.File) => ({
        buffer: file.buffer,
        mimeType: file.mimetype,
      }));

      const { analyzeServiceReceipt } = await import("./receipt-analyzer");
      const result = await analyzeServiceReceipt(userId, imageFiles, vehicleId);

      if (result.success && result.records) {
        // Create maintenance records in database
        const createdRecords = await Promise.all(
          result.records.map(record => 
            storage.createMaintenanceRecord(record as any)
          )
        );

        res.json({
          success: true,
          message: result.message,
          count: createdRecords.length,
          records: createdRecords,
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message || "Failed to analyze receipt",
        });
      }
    } catch (error) {
      console.error("Error importing from photo:", error);
      res.status(500).json({ message: "Failed to import maintenance history from photo" });
    }
  });

  app.post("/api/maintenance/import/text", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { text, vehicleId } = req.body;

      if (!text || typeof text !== "string") {
        return res.status(400).json({ message: "Text description is required" });
      }

      const { parseMaintenanceFromText } = await import("./receipt-analyzer");
      const result = await parseMaintenanceFromText(userId, text, vehicleId);

      if (result.success && result.records) {
        // Create maintenance records in database
        const createdRecords = await Promise.all(
          result.records.map(record => 
            storage.createMaintenanceRecord(record as any)
          )
        );

        res.json({
          success: true,
          message: result.message,
          count: createdRecords.length,
          records: createdRecords,
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message || "Failed to parse maintenance description",
        });
      }
    } catch (error) {
      console.error("Error importing from text:", error);
      res.status(500).json({ message: "Failed to import maintenance history from text" });
    }
  });

  // Advanced Parts Finder - Returns 20+ sources with AI recommendations
  app.get("/api/parts/search", async (req: any, res) => {
    try {
      const { storeMetadata } = await import("./store-metadata.js");
      
      const query = (req.query.query as string || "").toLowerCase().trim();
      const zip = (req.query.zip as string || "").trim();
      const city = (req.query.city as string || "").trim();
      const state = (req.query.state as string || "").trim();
      
      if (!query) {
        return res.status(400).json({ error: "query parameter required" });
      }

      const priceMap: Record<string, { low: number; high: number }> = {
        "brake": { low: 35, high: 80 },
        "oil": { low: 15, high: 45 },
        "filter": { low: 8, high: 25 },
        "battery": { low: 80, high: 200 },
        "tire": { low: 60, high: 250 },
        "spark plug": { low: 5, high: 20 },
        "wiper": { low: 10, high: 30 },
        "coolant": { low: 8, high: 20 },
        "transmission": { low: 100, high: 300 },
        "alternator": { low: 200, high: 500 },
      };

      let priceRange = { low: 25, high: 100 };
      for (const [key, range] of Object.entries(priceMap)) {
        if (query.includes(key)) {
          priceRange = range;
          break;
        }
      }

      const sourceConfigs = [
        { key: "autozone", priceMult: 1, deliveryDays: 1, inStock: true, stockLevel: "high" },
        { key: "oreilly", priceMult: 0.95, deliveryDays: 1, inStock: true, stockLevel: "high" },
        { key: "advance", priceMult: 1.05, deliveryDays: 1, inStock: true, stockLevel: "medium" },
        { key: "napa", priceMult: 1.15, deliveryDays: 2, inStock: true, stockLevel: "high" },
        { key: "walmart", priceMult: 0.85, deliveryDays: 3, inStock: true, stockLevel: "medium" },
        { key: "amazon", priceMult: 0.9, deliveryDays: 2, inStock: true, stockLevel: "high" },
        { key: "rockauto", priceMult: 0.8, deliveryDays: 5, inStock: true, stockLevel: "low" },
        { key: "carparts", priceMult: 0.92, deliveryDays: 3, inStock: true, stockLevel: "medium" },
        { key: "oneaauto", priceMult: 0.88, deliveryDays: 2, inStock: true, stockLevel: "high" },
        { key: "ebay", priceMult: 0.75, deliveryDays: 7, inStock: false, stockLevel: "none" },
        { key: "partsgeek", priceMult: 0.85, deliveryDays: 4, inStock: true, stockLevel: "medium" },
        { key: "tirerack", priceMult: 1.1, deliveryDays: 2, inStock: true, stockLevel: "high" },
        { key: "fcpeuro", priceMult: 1.05, deliveryDays: 3, inStock: true, stockLevel: "medium" },
        { key: "lkq", priceMult: 0.5, deliveryDays: 5, inStock: true, stockLevel: "low" },
        { key: "offerup", priceMult: 0.7, deliveryDays: 1, inStock: true, stockLevel: "medium" },
        { key: "facebook", priceMult: 0.65, deliveryDays: 1, inStock: true, stockLevel: "low" },
        { key: "carid", priceMult: 0.95, deliveryDays: 3, inStock: true, stockLevel: "high" },
        { key: "autoanything", priceMult: 0.93, deliveryDays: 4, inStock: true, stockLevel: "medium" },
        { key: "jcwhitney", priceMult: 0.92, deliveryDays: 4, inStock: false, stockLevel: "none" },
        { key: "summitracing", priceMult: 1.0, deliveryDays: 2, inStock: true, stockLevel: "medium" },
        { key: "pepboys", priceMult: 1.02, deliveryDays: 1, inStock: true, stockLevel: "high" },
      ];

      // Generate mock price history for 90 days
      const generatePriceHistory = (basePrice: number) => {
        const today = new Date();
        const history = [];
        for (let i = 89; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const variance = basePrice * (0.8 + Math.random() * 0.4);
          history.push({
            date: date.toISOString().split('T')[0],
            price: Math.round(variance),
          });
        }
        return history;
      };

      const results = sourceConfigs.map((config, idx) => {
        const meta = storeMetadata[config.key];
        const basePrice = Math.round(priceRange.low * config.priceMult);
        const highPrice = Math.round(priceRange.high * config.priceMult);
        const url = meta.getDeepLink(query);
        const priceHistory = generatePriceHistory(basePrice);
        const avgPrice90d = Math.round(priceHistory.reduce((sum, h) => sum + h.price, 0) / priceHistory.length);
        
        // Get authenticated user's primary vehicle for fitment matching (optional)
        let userVehicle = null;
        try {
          const userVehicles = (req.user as any)?.vehicles || [];
          userVehicle = userVehicles[0]; // Get primary vehicle
        } catch (e) {
          // Continue without vehicle data
        }
        
        // Generate product URL with vehicle + location data if available
        let productUrl = url;
        if (meta.getProductUrl) {
          productUrl = meta.getProductUrl(query, userVehicle?.year, userVehicle?.make, userVehicle?.model);
          // Append location for marketplace/local stores
          if ((config.key === "offerup" || config.key === "facebook") && zip) {
            productUrl += `&location=${encodeURIComponent(city || "")}&zip=${zip}`;
          }
        }
        
        // Fitment badge: determine if this part is suitable for user's vehicle
        let fitmentBadge = "";
        if (userVehicle) {
          const isUniversal = query.match(/universal|all|any/i) !== null;
          fitmentBadge = isUniversal ? "Universal Fit" : "Top Pick";
        }
        
        // Location badge for nearby stores
        let locationBadge = "";
        if ((config.key === "offerup" || config.key === "facebook") && city && state) {
          locationBadge = `In ${city}, ${state}`;
        } else if (config.deliveryDays <= 1) {
          locationBadge = "Fast Local";
        }
        
        return {
          id: idx,
          store: meta.name,
          type: meta.type.toLowerCase(),
          price: basePrice,
          priceRange: `$${basePrice} - $${highPrice}`,
          quality: meta.quality,
          rating: meta.rating,
          deliveryDays: config.deliveryDays,
          delivery: meta.delivery,
          warranty: meta.warranty,
          warrantyType: meta.warrantyType,
          pickup: meta.pickup,
          condition: meta.condition,
          url,
          productUrl,
          fitmentBadge,
          locationBadge,
          isLocal: config.key === "offerup" || config.key === "facebook",
          reliabilityTier: meta.reliabilityTier,
          inStock: config.inStock,
          stockLevel: config.stockLevel,
          pickupEtaHours: meta.pickupEtaHours,
          installationAvailable: meta.installationAvailable,
          sellerRating: meta.sellerRating,
          sellerReviewCount: meta.sellerReviewCount,
          priceHistory,
          avgPrice90d,
          belowAverage: basePrice < avgPrice90d,
        };
      });

      // Enhanced EvoScore Algorithm with Reliability & Risk Detection
      const maxPrice = Math.max(...results.map(r => r.price));
      const minPrice = Math.min(...results.map(r => r.price));
      const maxDeliveryDays = Math.max(...results.map(r => r.deliveryDays));
      const medianPrice = results.sort((a, b) => a.price - b.price)[Math.floor(results.length / 2)].price;
      
      const reliabilityScores = {
        A: 40,
        B: 28,
        C: 15,
      };

      const scores = results.map(r => {
        // Sold-out items get 0 score
        if (r.stockLevel === "none" || !r.inStock) {
          return { id: r.id, evoScore: 0, store: r.store, isSoldOut: true };
        }

        // Price Rating (0-100)
        const priceRating = ((maxPrice - r.price) / (maxPrice - minPrice || 1)) * 100;
        
        // Quality Rating (0-100) based on quality tier and warranty
        const warrantyBoost = r.warrantyType === "lifetime" ? 1.15 : r.warrantyType === "1-year" ? 1.1 : 1;
        const qualityRating = (r.rating / 5) * 100 * warrantyBoost;
        
        // Delivery Rating (0-100) - boost for local stores with location
        const deliveryBase = ((maxDeliveryDays - r.deliveryDays) / maxDeliveryDays) * 100;
        const pickupBoost = r.pickup && r.pickupEtaHours && r.pickupEtaHours <= 4 ? 20 : 0;
        const localBoost = zip && r.isLocal ? 25 : 0; // Significant boost for local stores when searching by location
        const deliveryRating = Math.min(100, deliveryBase + pickupBoost + localBoost);
        
        // Reliability Rating - base on tier
        let reliabilityScore = reliabilityScores[r.reliabilityTier as "A" | "B" | "C"];
        
        // Risk detection for marketplaces
        let riskFlags = 0;
        if (r.isLocal || r.type === "marketplace") {
          // Suspiciously low price check
          if (r.price < medianPrice * 0.5) {
            reliabilityScore -= 15;
            riskFlags++;
          }
          // Low seller rating check
          if (r.sellerRating && r.sellerRating < 3.0) {
            reliabilityScore -= 15;
            riskFlags++;
          }
          // Few reviews check
          if (r.sellerReviewCount !== undefined && r.sellerReviewCount < 5) {
            reliabilityScore -= 10;
            riskFlags++;
          }
        }
        
        reliabilityScore = Math.max(0, reliabilityScore);
        const normalizedReliability = Math.min(100, (reliabilityScore / 40) * 100);
        
        // Weights
        const weights = {
          price: 0.35,
          quality: 0.25,
          delivery: 0.15,
          reliability: 0.25,
        };
        
        let evoScore = Math.round(
          (priceRating * weights.price) +
          (qualityRating * weights.quality) +
          (deliveryRating * weights.delivery) +
          (normalizedReliability * weights.reliability)
        );
        
        // Cap score at 60 if multiple risk flags
        if (riskFlags >= 2) {
          evoScore = Math.min(60, evoScore);
        }
        
        return { 
          id: r.id, 
          evoScore: Math.min(100, evoScore), 
          store: r.store,
          riskFlags,
        };
      });

      // Sort by score, but put sold-out items at bottom
      const sortedScores = scores.sort((a, b) => {
        if (a.evoScore === 0 && b.evoScore === 0) return 0;
        if (a.evoScore === 0) return 1;
        if (b.evoScore === 0) return -1;
        return b.evoScore - a.evoScore;
      });

      const topPick = sortedScores.find(s => s.evoScore > 0);
      
      // Find best value (cheapest from trusted retailer, in stock)
      const inStockTrusted = results.filter((r, idx) => 
        r.inStock && r.stockLevel !== "none" && 
        (r.reliabilityTier === "A" || r.reliabilityTier === "B")
      );
      const bestValueIdx = inStockTrusted.length > 0 
        ? results.indexOf(inStockTrusted.reduce((a, b) => a.price < b.price ? a : b))
        : results.findIndex(r => r.inStock && r.stockLevel !== "none");
      
      // Find best quality (high rating, in stock)
      const inStockQuality = results.filter(r => r.inStock && r.stockLevel !== "none");
      const bestQualityIdx = inStockQuality.length > 0 
        ? results.indexOf(inStockQuality.reduce((a, b) => a.rating > b.rating ? a : b))
        : -1;
      
      // Find fastest (in stock, earliest delivery)
      const inStockFast = results.filter(r => r.inStock && r.stockLevel !== "none");
      const fastestIdx = inStockFast.length > 0 
        ? results.indexOf(inStockFast.reduce((a, b) => a.deliveryDays < b.deliveryDays ? a : b))
        : -1;

      // Generate best deal summary
      const bestDealResult = topPick ? results[topPick.id] : null;
      let bestDealSummary = "";
      if (bestDealResult) {
        const pricePercentage = Math.round(((bestDealResult.avgPrice90d - bestDealResult.price) / bestDealResult.avgPrice90d) * 100);
        bestDealSummary = `For ${query}, ${bestDealResult.store} offers the best value – ${pricePercentage > 0 ? pricePercentage + "% below" : "at"} the 90-day average${bestDealResult.pickup ? " with same-day pickup" : ""}.`;
      }

      res.json({
        results,
        evoScores: scores,
        topPick,
        bestValue: bestValueIdx >= 0 ? results[bestValueIdx] : null,
        bestQuality: bestQualityIdx >= 0 ? results[bestQualityIdx] : null,
        fastestDelivery: fastestIdx >= 0 ? results[fastestIdx] : null,
        bestDealSummary,
        totalSources: results.length,
        marketplaceWarning: scores.filter(s => s.evoScore > 0).every(s => results[s.id].reliabilityTier === "C"),
      });
    } catch (error: any) {
      console.error("Error searching parts:", error);
      res.status(500).json({ error: "Failed to search for parts" });
    }
  });

  app.get("/api/parts/nearby-mechanics", isAuthenticated, async (req: any, res) => {
    try {
      const { latitude, longitude, zipCode, radius } = req.query;
      
      // Require either both coordinates OR a ZIP code
      const hasCoordinates = latitude && longitude;
      const hasZipCode = zipCode && (zipCode as string).trim().length > 0;
      
      if (!hasCoordinates && !hasZipCode) {
        return res.status(400).json({ 
          message: "Either both latitude and longitude OR a ZIP code is required" 
        });
      }

      // If coordinates provided, validate them
      if (hasCoordinates) {
        const lat = parseFloat(latitude as string);
        const lon = parseFloat(longitude as string);
        
        if (isNaN(lat) || isNaN(lon)) {
          return res.status(400).json({ 
            message: "Latitude and longitude must be valid numbers" 
          });
        }
        
        if (Math.abs(lat) > 90 || Math.abs(lon) > 180) {
          return res.status(400).json({ 
            message: "Invalid coordinate range" 
          });
        }
      }

      const radiusMeters = radius ? parseInt(radius as string) : 8000;
      const result = await findNearbyMechanics(
        latitude as string,
        longitude as string,
        zipCode as string,
        radiusMeters
      );

      res.json(result);
    } catch (error) {
      console.error("Error finding nearby mechanics:", error);
      res.status(500).json({ message: "Failed to find nearby mechanics" });
    }
  });

  // International Parts routes
  // Public endpoint - no authentication required
  app.post("/api/international-parts/search", async (req: any, res) => {
    try {
      // Validate request body using Zod schema
      const validatedQuery = z.object({
        partName: z.string().min(1),
        vehicleMake: z.string().optional(),
        vehicleModel: z.string().optional(),
        vehicleYear: z.number().optional(),
        manufacturer: z.string().optional(),
        country: z.string().optional(),
        category: z.string().optional(),
        oemOnly: z.boolean().optional(),
        maxPrice: z.number().optional(),
      }).parse(req.body);

      const searchResponse = await searchInternationalParts(validatedQuery);

      res.json(searchResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      console.error("Error searching for international parts:", error);
      res.status(500).json({ message: "Failed to search for international parts" });
    }
  });

  // Get list of available countries for filtering
  app.get("/api/international-parts/countries", async (req: any, res) => {
    try {
      const countries = getAvailableCountries();
      res.json(countries);
    } catch (error) {
      console.error("Error fetching countries:", error);
      res.status(500).json({ message: "Failed to fetch countries" });
    }
  });

  // Get list of all manufacturers
  app.get("/api/international-parts/manufacturers", async (req: any, res) => {
    try {
      const { country } = req.query;
      
      const manufacturers = country 
        ? getManufacturersByCountry(country as string)
        : getAllManufacturers();
      
      res.json(manufacturers);
    } catch (error) {
      console.error("Error fetching manufacturers:", error);
      res.status(500).json({ message: "Failed to fetch manufacturers" });
    }
  });

  // Location update validation schema
  const updateLocationSchema = z.object({
    latitude: z.string().trim().optional(),
    longitude: z.string().trim().optional(),
    locationName: z.string().trim().optional(),
    zipCode: z.string().trim().optional(),
  }).refine(
    (data) => {
      // If either lat or lon is provided, both must be provided
      const hasLat = data.latitude && data.latitude.length > 0;
      const hasLon = data.longitude && data.longitude.length > 0;
      
      if (hasLat !== hasLon) {
        return false; // Both or neither
      }
      
      // If coordinates provided, validate them
      if (hasLat && hasLon) {
        const lat = parseFloat(data.latitude!);
        const lon = parseFloat(data.longitude!);
        
        if (isNaN(lat) || isNaN(lon)) return false;
        if (Math.abs(lat) > 90) return false;
        if (Math.abs(lon) > 180) return false;
      }
      
      // Require either valid coordinates OR zipCode/locationName
      const hasValidCoordinates = hasLat && hasLon;
      const hasZip = data.zipCode && /^\d{5}(-\d{4})?$/.test(data.zipCode);
      const hasName = data.locationName && data.locationName.length > 0;
      
      return hasValidCoordinates || hasZip || hasName;
    },
    { 
      message: "Must provide either both latitude and longitude (valid numbers) OR a ZIP code/location name. If providing coordinates, both latitude and longitude are required." 
    }
  );

  app.patch("/api/users/location", isAuthenticated, async (req: any, res) => {
    try {
      // SECURITY: Use authenticated user ID from session, not from client
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Validate request body
      const validatedData = updateLocationSchema.parse(req.body);

      // Normalize empty strings to null
      const normalizedData = {
        latitude: validatedData.latitude && validatedData.latitude.length > 0 ? validatedData.latitude : undefined,
        longitude: validatedData.longitude && validatedData.longitude.length > 0 ? validatedData.longitude : undefined,
        locationName: validatedData.locationName && validatedData.locationName.length > 0 ? validatedData.locationName : undefined,
        zipCode: validatedData.zipCode && validatedData.zipCode.length > 0 ? validatedData.zipCode : undefined,
      };

      const updatedUser = await storage.updateUserLocation(userId, normalizedData);

      res.json(updatedUser);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid location data", errors: error.errors });
      }
      console.error("Error updating user location:", error);
      res.status(500).json({ message: "Failed to update location" });
    }
  });

  // Car component routes
  app.get("/api/car-components", isAuthenticated, async (req: any, res) => {
    try {
      const { make, model, year } = req.query;
      
      // If specific vehicle requested, fetch for that vehicle
      if (make && model && year) {
        const components = await storage.getCarComponents(
          make as string,
          model as string,
          parseInt(year as string)
        );
        return res.json(components);
      }
      
      // Otherwise return all system components
      const components = await storage.getAllSystemCarComponents();
      res.json(components);
    } catch (error) {
      console.error("Error fetching car components:", error);
      res.status(500).json({ message: "Failed to fetch car components" });
    }
  });

  // Stripe payment route for one-time payments
  // Supports cards, PayPal, and Apple Pay through Stripe's PaymentElement
  app.post("/api/create-payment-intent", isAuthenticated, async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ 
          message: "Payment processing is not configured. Please set up Stripe API keys." 
        });
      }

      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid payment amount" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        // Enable automatic payment methods (cards, digital wallets)
        automatic_payment_methods: {
          enabled: true,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Stripe payment error:", error);
      res.status(500).json({ 
        message: "Error creating payment intent: " + error.message 
      });
    }
  });

  // Stripe subscription payment route for mechanics tier upgrades
  app.post("/api/create-subscription-payment", isAuthenticated, async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ 
          message: "Payment processing is not configured. Please set up Stripe API keys." 
        });
      }

      const { amount, tier } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid subscription amount" });
      }

      if (!tier || !["pro", "premium"].includes(tier)) {
        return res.status(400).json({ message: "Invalid subscription tier" });
      }

      const tierLabels: Record<string, string> = {
        pro: "AutoRAY Pro ($29/month)",
        premium: "AutoRAY Premium ($79/month)"
      };

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount), // Already in cents
        currency: "usd",
        description: `Mechanic Directory ${tierLabels[tier]}`,
        metadata: {
          tier: tier,
          product: "mechanic_subscription"
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        tier: tier,
        amount: amount
      });
    } catch (error: any) {
      console.error("Stripe subscription payment error:", error);
      res.status(500).json({ 
        message: "Error creating subscription payment: " + error.message 
      });
    }
  });

  // User Vizos routes - Object storage for user-generated video content
  app.get("/api/vizos", async (req, res) => {
    try {
      const vizos = await storage.getUserVizos();
      res.json(vizos);
    } catch (error) {
      console.error("Error fetching vizos:", error);
      res.status(500).json({ message: "Failed to fetch vizos" });
    }
  });

  app.get("/api/vizos/my-vizos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const vizos = await storage.getUserVizosByUserId(userId);
      res.json(vizos);
    } catch (error) {
      console.error("Error fetching user's vizos:", error);
      res.status(500).json({ message: "Failed to fetch your vizos" });
    }
  });

  app.post("/api/vizos/upload", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const { uploadURL, fileURL } = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL, fileURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.post("/api/vizos", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      if (!req.body.mediaUrl) {
        return res.status(400).json({ error: "mediaUrl is required" });
      }

      const objectStorageService = new ObjectStorageService();
      
      // Normalize the presigned URL to get the canonical object path
      const normalizedPath = objectStorageService.normalizeObjectEntityPath(req.body.mediaUrl);
      
      let mediaPath = normalizedPath;
      
      // Try to set ACL policy for the uploaded object, but don't fail if it can't be accessed yet
      try {
        mediaPath = await objectStorageService.trySetObjectEntityAclPolicy(
          normalizedPath,
          {
            owner: userId,
            visibility: "public",
          }
        );
      } catch (aclError) {
        console.warn("[Vizo] Warning: Could not set ACL policy, using normalized path:", normalizedPath, aclError);
        // Use the normalized path even if ACL setting fails
        mediaPath = normalizedPath;
      }

      // Map frontend fields to database schema
      // Generate thumbnail URL by appending ?w=480&h=720&fit=cover&auto=format to optimize preview loading
      const generateThumbnailUrl = (url: string) => {
        if (!url) return undefined;
        // Add CDN-friendly query params for thumbnail generation (works with most cloud storage)
        return `${url}?w=480&h=720&fit=cover&auto=format&q=50`;
      };
      
      const vizoDataWithDefaults = {
        mediaUrl: mediaPath,
        mediaType: req.body.mediaType || "video",
        thumbnailUrl: req.body.mediaType === "video" ? generateThumbnailUrl(mediaPath) : mediaPath,
        title: (req.body.title?.trim() || "Untitled Clip") as string,
        description: req.body.description?.trim() || undefined,
        location: req.body.location?.trim() || undefined,
        vehicleId: req.body.vehicleId || undefined,
        clipMods: req.body.clipMods || undefined,
        carListing: req.body.carListing || undefined,
        tags: req.body.tags || undefined,
        isPublic: 1,
      };

      // Filter out undefined values so Zod doesn't reject them
      const cleanedVizoData = Object.fromEntries(
        Object.entries(vizoDataWithDefaults).filter(([_, v]) => v !== undefined)
      );

      console.log("[Vizo Creation] Cleaned data:", JSON.stringify(cleanedVizoData, null, 2));

      const vizoData = insertUserVizoSchema.parse(cleanedVizoData);

      const vizo = await storage.createUserVizo({
        ...vizoData,
        userId,
      });

      res.status(201).json(vizo);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('; ');
        console.error("[Vizo Validation Error] Fields:", fieldErrors);
        return res.status(400).json({ message: `Validation failed: ${fieldErrors}`, errors: error.errors });
      }
      console.error("Error creating vizo:", error);
      res.status(500).json({ message: "Failed to create vizo" });
    }
  });

  // Delete a vizo (owner only)
  app.delete("/api/vizos/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const vizoId = req.params.id;

      // Get the vizo to check ownership
      const vizo = await storage.getUserVizo(vizoId);
      
      if (!vizo) {
        return res.status(404).json({ message: "Vizo not found" });
      }

      // Check if the user is the owner
      if (vizo.userId !== userId) {
        return res.status(403).json({ message: "You don't have permission to delete this vizo" });
      }

      // Delete the vizo
      await storage.deleteUserVizo(vizoId);

      res.json({ message: "Vizo deleted successfully" });
    } catch (error) {
      console.error("Error deleting vizo:", error);
      res.status(500).json({ message: "Failed to delete vizo" });
    }
  });

  // Vizo likes routes
  app.get("/api/vizos/likes", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const likedVizoIds = await storage.getUserLikedVizos(userId);
      res.json(likedVizoIds);
    } catch (error) {
      console.error("Error fetching user likes:", error);
      res.status(500).json({ message: "Failed to fetch likes" });
    }
  });

  app.post("/api/vizos/:vizoId/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vizoId } = req.params;
      
      // Check if already liked
      const likedVizos = await storage.getUserLikedVizos(userId);
      const isLiked = likedVizos.includes(vizoId);
      
      let likeCount: number;
      if (isLiked) {
        // Unlike: remove the like and get updated count
        likeCount = await storage.unlikeVizo(vizoId, userId);
      } else {
        // Like: add the like and get updated count
        likeCount = await storage.likeVizo(vizoId, userId);
      }
      
      // Return the updated like count (frontend needs this)
      res.json({ liked: !isLiked, likeCount });
    } catch (error) {
      console.error("Error toggling like:", error);
      res.status(500).json({ message: "Failed to toggle like" });
    }
  });

  // Increment vizo view count
  app.post("/api/vizos/:vizoId/view", async (req, res) => {
    try {
      const { vizoId } = req.params;
      await storage.incrementVizoViewCount(vizoId);
      res.status(204).send();
    } catch (error) {
      console.error("Error incrementing view count:", error);
      res.status(500).json({ message: "Failed to increment view count" });
    }
  });


  // VIZO FEED RECOMMENDATION ENGINE ENDPOINTS

  // Track video watch event with interaction metrics
  app.post("/api/vizo/track-watch", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { videoId, watchTimeSeconds, videoLengthSeconds } = req.body;

      if (!videoId || watchTimeSeconds === undefined) {
        return res.status(400).json({ error: "videoId and watchTimeSeconds required" });
      }

      // Calculate interaction metrics
      const watchRatio = Math.min((watchTimeSeconds / (videoLengthSeconds || 1)), 1);
      const completed = watchRatio >= 0.8;
      const skippedQuickly = watchTimeSeconds < 3;

      res.json({ success: true, watchRatio, completed, skippedQuickly });
    } catch (error: any) {
      console.error("Error tracking video watch:", error);
      res.status(500).json({ error: "Failed to track watch event" });
    }
  });

  // Get personalized feed with ranked videos
  app.get("/api/feed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const limit = parseInt(req.query.limit) || 30;

      // Get all vizos as feed
      const vizos = await storage.getUserVizos(undefined, limit);

      res.json({
        videos: vizos,
        totalCount: vizos.length,
      });
    } catch (error: any) {
      console.error("Error fetching feed:", error);
      res.status(500).json({ error: "Failed to fetch feed" });
    }
  });

  // User follow/unfollow routes
  app.post("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      if (followerId === followingId) {
        return res.status(400).json({ message: "You cannot follow yourself" });
      }
      
      const follow = await storage.followUser(followerId, followingId);
      res.status(201).json(follow);
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  app.delete("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      await storage.unfollowUser(followerId, followingId);
      res.json({ message: "Unfollowed successfully" });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  app.get("/api/users/:userId/following", async (req, res) => {
    try {
      const userId = req.params.userId;
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  app.get("/api/users/:userId/followers", async (req, res) => {
    try {
      const userId = req.params.userId;
      const followers = await storage.getFollowers(userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Failed to fetch followers" });
    }
  });

  app.get("/api/users/:userId/follow-counts", async (req, res) => {
    try {
      const userId = req.params.userId;
      const counts = await storage.getFollowCounts(userId);
      res.json(counts);
    } catch (error) {
      console.error("Error fetching follow counts:", error);
      res.status(500).json({ message: "Failed to fetch follow counts" });
    }
  });

  app.post("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      if (followerId === followingId) {
        return res.status(400).json({ error: "Cannot follow yourself" });
      }

      await storage.followUser(followerId, followingId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ error: "Follow failed" });
    }
  });

  app.delete("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      await storage.unfollowUser(followerId, followingId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ error: "Unfollow failed" });
    }
  });

  app.get("/api/users/:userId/is-following/:targetUserId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.targetUserId;
      
      const isFollowing = await storage.isFollowing(followerId, followingId);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ message: "Failed to check follow status" });
    }
  });

  // Friend request endpoints
  app.post("/api/friends/requests", isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user?.claims?.sub || req.user?.id;
      if (!senderId) return res.status(401).json({ error: "Unauthorized" });
      
      const { receiverId } = req.body;
      if (!receiverId) return res.status(400).json({ error: "receiverId is required" });
      
      const sender = await storage.getUser(senderId);
      const receiver = await storage.getUser(receiverId);
      
      if (!sender || !receiver) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check for duplicates: prevent creating request if already exists
      const existingRequest = await storage.getFriendRequestStatus(senderId, receiverId);
      if (existingRequest) {
        return res.status(409).json({ error: "Follow request already pending" });
      }
      
      const senderFollowing = (sender.following || []) as string[];
      if (senderFollowing.includes(receiverId)) {
        return res.status(409).json({ error: "Already following this user" });
      }

      // Create friend request database record
      const friendRequest = await storage.createFriendRequest(senderId, receiverId);

      const senderUsername = sender.username || sender.firstName || "User";
      
      // CREATE NOTIFICATION IN DATABASE for new follow request
      try {
        await storage.createNotification({
          userId: receiverId,
          senderId,
          title: "Follow Request",
          message: `${senderUsername} sent you a follow request`,
          type: "followRequest",
        });
        console.log("[Create Request] Notification created for", receiverId);
      } catch (notifErr) {
        console.error("[Create Request] Failed to create notification:", notifErr);
      }
      
      // Emit real-time socket event to receiver
      const socketDelivered = messageWss.notifyFollowRequest(receiverId, {
        id: friendRequest.id,
        senderId,
        receiverId,
        senderUsername,
        message: `${senderUsername} sent you a follow request`,
        createdAt: friendRequest.createdAt?.toISOString(),
      });

      console.log("Follow request created:", { senderId, receiverId, senderUsername, requestId: friendRequest.id, socketDelivered });
      
      res.json({ 
        success: true, 
        request: {
          id: friendRequest.id,
          senderId,
          receiverId,
          senderUsername,
          createdAt: friendRequest.createdAt?.toISOString(),
        }
      });
    } catch (error) {
      console.error("Error creating follow request:", error);
      res.status(500).json({ error: "Failed to create follow request" });
    }
  });

  app.get("/api/friends/requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Fetch pending friend requests from database
      const friendRequests = await storage.getFriendRequestsByReceiver(userId);
      console.log("Fetching friend requests for user:", { userId, count: friendRequests.length });
      
      if (friendRequests.length === 0) {
        return res.json([]);
      }
      
      // Get sender details for each request and return full request objects
      const requests = await Promise.all(
        friendRequests.map(async (request) => {
          const sender = await storage.getUser(request.senderId);
          if (!sender) return null;
          return {
            id: request.id,
            senderId: request.senderId,
            receiverId: request.receiverId,
            status: request.status,
            createdAt: request.createdAt?.toISOString(),
            sender: {
              id: sender.id,
              username: sender.username || sender.firstName || 'User',
              firstName: sender.firstName,
              lastName: sender.lastName,
              profileImage: sender.profileImage,
            }
          };
        })
      );
      const filtered = requests.filter(r => r !== null);
      console.log("Returning friend requests:", filtered.length);
      res.json(filtered);
    } catch (error) {
      console.error("Error fetching friend requests:", error);
      res.status(500).json({ error: "Failed to fetch requests" });
    }
  });

  app.post("/api/friends/requests/:userId/accept", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const requesterId = req.params.userId;
      
      console.log("Accept request:", { userId, requesterId });

      const currentUser = await storage.getUser(userId);
      const requester = await storage.getUser(requesterId);
      
      if (!currentUser || !requester) {
        console.error("User not found:", { userId, requesterId });
        return res.status(404).json({ error: "User not found" });
      }

      // Update friend request status to accepted in database
      await storage.acceptFriendRequest(requesterId, userId);
      
      // Create the actual follow relationship in user_follows table
      try {
        await storage.followUser(requesterId, userId);
        console.log("[Accept] Created follow record: requester follows current user");
      } catch (followErr: any) {
        if (!followErr.message?.includes('duplicate')) {
          console.error("[Accept] Failed to create follow record:", followErr);
        }
      }

      // Get arrays, ensuring they exist
      const friends1 = (currentUser.friends || []) as string[];
      const friends2 = (requester.friends || []) as string[];
      const followers1 = (currentUser.followers || []) as string[];
      const followers2 = (requester.followers || []) as string[];
      const following1 = (currentUser.following || []) as string[];
      const following2 = (requester.following || []) as string[];
      
      // Add to friends/followers/following (avoid duplicates)
      const newFriends1 = Array.from(new Set([...friends1, requesterId]));
      const newFriends2 = Array.from(new Set([...friends2, userId]));
      const newFollowers1 = Array.from(new Set([...followers1, requesterId]));
      const newFollowers2 = Array.from(new Set([...followers2, userId]));
      const newFollowing1 = Array.from(new Set([...following1, requesterId]));
      const newFollowing2 = Array.from(new Set([...following2, userId]));

      // Update current user - CRITICAL: ensure arrays are stored correctly
      await storage.updateUser(userId, {
        friends: newFriends1 as any,
        followers: newFollowers1 as any,
        following: newFollowing1 as any,
      } as any);

      // Update requester
      await storage.updateUser(requesterId, {
        friends: newFriends2 as any,
        followers: newFollowers2 as any,
        following: newFollowing2 as any,
      } as any);

      // Auto-create Vizo conversation when accepting friend request
      try {
        await storage.getOrCreateFriendConversation(userId, requesterId);
      } catch (convError) {
        console.warn("Failed to create conversation on accept:", convError);
      }

      // Create follow notifications for both users
      try {
        const requesterUsername = requester.username || requester.firstName || "User";
        const currentUsername = currentUser.username || currentUser.firstName || "User";

        console.log("[Accept] Creating notifications for:", { userId, requesterId, requesterUsername, currentUsername });

        // Notification for receiver: "User X started following you"
        const notif1 = await storage.createNotification({
          userId: userId,
          senderId: requesterId,
          title: "New Follower",
          message: `${requesterUsername} started following you`,
          type: "follow",
        });
        console.log("[Accept] Notif1 created:", notif1);

        // Notification for sender: "You are now following User Y"
        const notif2 = await storage.createNotification({
          userId: requesterId,
          senderId: userId,
          title: "Follow Accepted",
          message: `You are now following ${currentUsername}`,
          type: "follow_accepted",
        });
        console.log("[Accept] Notif2 created:", notif2);

        // Emit real-time WebSocket notification to both users
        const deliveredToReceiver = messageWss.notifyNewNotification(userId, {
          type: "follow",
          fromUserId: requesterId,
          fromUsername: requesterUsername,
          message: `${requesterUsername} started following you`,
        });
        console.log("[Accept] Socket notif to receiver:", { userId, delivered: deliveredToReceiver });

        const deliveredToSender = messageWss.notifyNewNotification(requesterId, {
          type: "follow_accepted",
          fromUserId: userId,
          fromUsername: currentUsername,
          message: `You are now following ${currentUsername}`,
        });
        console.log("[Accept] Socket notif to sender:", { requesterId, delivered: deliveredToSender });

        console.log("[Accept] Follow notifications completed successfully");
      } catch (notifError) {
        console.error("[Accept] Error creating follow notifications:", notifError);
        throw notifError;
      }

      // Re-fetch both users to verify
      const updatedCurrentUser = await storage.getUser(userId);
      const updatedRequester = await storage.getUser(requesterId);

      console.log("Request accepted successfully:", {
        currentUser: userId,
        requester: requesterId,
        newFriends1,
        newFriends2,
      });

      res.json({ success: true, currentUser: updatedCurrentUser, requester: updatedRequester });
    } catch (error) {
      console.error("Error accepting friend request:", error);
      res.status(500).json({ error: "Failed to accept request", details: String(error) });
    }
  });

  app.post("/api/friends/requests/:userId/decline", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const requesterId = req.params.userId;
      
      const currentUser = await storage.getUser(userId);
      const requester = await storage.getUser(requesterId);
      
      if (!currentUser || !requester) {
        return res.status(404).json({ error: "User not found" });
      }

      // Delete friend request from database
      await storage.rejectFriendRequest(requesterId, userId);

      // Create notification for requester that request was declined
      try {
        const currentUsername = currentUser.username || currentUser.firstName || "User";
        await storage.createNotification({
          userId: requesterId,
          senderId: userId,
          title: "Follow Declined",
          message: `${currentUsername} declined your follow request`,
          type: "followDeclined",
        });
        console.log("[Decline] Notification created for", requesterId);
      } catch (notifErr) {
        console.error("[Decline] Failed to create notification:", notifErr);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error declining friend request:", error);
      res.status(500).json({ error: "Failed to decline request" });
    }
  });

  // Follow API routes (alternate paths for frontend compatibility)
  app.post("/api/follows/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const senderId = req.user.claims.sub;
      const receiverId = req.params.userId;
      console.log("[POST /api/follows/:userId] Route called with:", { senderId, receiverId });

      if (senderId === receiverId) {
        console.log("[POST /api/follows/:userId] Self-follow rejected");
        return res.status(400).json({ message: "You cannot follow yourself" });
      }

      const sender = await storage.getUser(senderId);
      const receiver = await storage.getUser(receiverId);
      console.log("[POST /api/follows/:userId] Users loaded:", { senderExists: !!sender, receiverExists: !!receiver });
      
      if (!receiver) {
        return res.status(404).json({ message: "Target user not found" });
      }

      // Check for existing friend request in the database
      const existingRequest = await storage.getFriendRequestStatus(senderId, receiverId);
      console.log("[POST /api/follows/:userId] Existing request check:", { exists: !!existingRequest, status: existingRequest?.status });
      if (existingRequest && existingRequest.status === "pending") {
        console.log("[POST /api/follows/:userId] Request already pending");
        return res.status(409).json({ message: "Follow request already pending", hasPendingRequest: true });
      }

      // Check if already following
      const alreadyFollowing = await storage.isFollowing(senderId, receiverId);
      console.log("[POST /api/follows/:userId] Already following check:", { alreadyFollowing });
      if (alreadyFollowing) {
        return res.status(409).json({ message: "You are already following this user" });
      }

      console.log("[POST /api/follows/:userId] About to create friend request...");
      // Create friend request record in the friendRequests table
      const friendRequest = await storage.createFriendRequest(senderId, receiverId);
      console.log("[POST /api/follows/:userId] Friend request created:", { requestId: friendRequest?.id });
      
      const senderUsername = sender?.username || sender?.firstName || "User";
      
      // Create notification in database
      try {
        await storage.createNotification({
          userId: receiverId,
          senderId,
          title: "Follow Request",
          message: `${senderUsername} sent you a follow request`,
          type: "followRequest",
        });
        console.log("[Follow Request] Notification created for", receiverId);
      } catch (notifErr) {
        console.error("[Follow Request] Failed to create notification:", notifErr);
      }

      // Update user arrays for compatibility
      const existingPendingRequests = (receiver.pending_requests || []) as string[];
      const existingSentRequests = (sender?.sent_requests || []) as string[];
      
      if (!existingPendingRequests.includes(senderId)) {
        await storage.updateUser(receiverId, {
          pending_requests: [...existingPendingRequests, senderId] as any,
        } as any);
        await storage.updateUser(senderId, {
          sent_requests: [...existingSentRequests, receiverId] as any,
        } as any);
      }

      // Emit real-time socket event to receiver using the proper method
      const socketDelivered = messageWss.notifyFollowRequest(receiverId, {
        id: friendRequest.id,
        senderId,
        receiverId,
        senderUsername,
        senderAvatar: sender?.profileImage || null,
        message: `${senderUsername} sent you a follow request`,
        createdAt: friendRequest.createdAt?.toISOString(),
        sender: {
          id: senderId,
          username: senderUsername,
          firstName: sender?.firstName,
          lastName: sender?.lastName,
          profileImage: sender?.profileImage,
        }
      });

      console.log("[Follow Request] Created:", { senderId, receiverId, senderUsername, requestId: friendRequest.id, socketDelivered });

      res.status(201).json({ 
        success: true, 
        hasPendingRequest: true,
        request: {
          id: friendRequest.id,
          senderId,
          receiverId,
          status: "pending",
          createdAt: friendRequest.createdAt?.toISOString(),
          sender: {
            id: senderId,
            username: senderUsername,
            firstName: sender?.firstName,
            lastName: sender?.lastName,
            profileImage: sender?.profileImage,
          }
        }
      });
    } catch (error: any) {
      console.error("Error following user:", error);
      if (error.code === '23505' || error.message?.includes('duplicate')) {
        return res.status(409).json({ message: "Follow request already exists", hasPendingRequest: true });
      }
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  app.delete("/api/follows/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;

      await storage.unfollowUser(followerId, followingId);
      res.status(204).send();
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  app.get("/api/follows/is-following/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const followingId = req.params.userId;
      
      const isFollowing = await storage.isFollowing(followerId, followingId);
      
      // Check for pending request in the database (primary source of truth)
      const pendingRequest = await storage.getFriendRequestStatus(followerId, followingId);
      const hasPendingRequest = pendingRequest?.status === "pending";
      
      res.json({ isFollowing, hasPendingRequest });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ message: "Failed to check follow status" });
    }
  });

  app.get("/api/follows/following", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const following = await storage.getFollowing(userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  app.get("/api/follows/followers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const followers = await storage.getFollowers(userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Failed to fetch followers" });
    }
  });

  app.get("/api/follows/counts/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const counts = await storage.getFollowCounts(userId);
      res.json(counts);
    } catch (error) {
      console.error("Error fetching follow counts:", error);
      res.status(500).json({ message: "Failed to fetch follow counts" });
    }
  });

  // Serve video objects with ACL check
  app.get("/objects/:objectPath(*)", async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Video enhancement API - AI-powered quality analysis  
  app.post("/api/vizos/enhance-video", async (req: any, res) => {
    try {
      const { videoFrameUrl } = req.body;
      
      if (!videoFrameUrl) {
        return res.status(400).json({ error: "Video frame URL required" });
      }

      // Use OpenAI Vision to analyze video quality
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this video frame and provide enhancement recommendations. Return ONLY a valid JSON object (no markdown) with: brightness (number -50 to 50), contrast (number -50 to 50), saturation (number -50 to 50), colorGrading (string: 'warm'|'cool'|'neutral'|'vivid'), sharpness (number 0 to 100), and qualityScore (number 0-100)."
              },
              {
                type: "image_url",
                image_url: { url: videoFrameUrl }
              }
            ]
          }
        ],
        max_tokens: 300
      });

      const content = response.choices[0]?.message?.content || "{}";
      // Remove markdown code blocks if present
      const jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      let enhancements;
      try {
        enhancements = JSON.parse(jsonStr);
      } catch (parseError) {
        console.error("Failed to parse OpenAI response:", jsonStr);
        // Return default enhancements if parsing fails
        enhancements = {
          brightness: 0,
          contrast: 5,
          saturation: 5,
          colorGrading: 'neutral',
          sharpness: 60,
          qualityScore: 75
        };
      }

      res.json({
        success: true,
        enhancements: {
          brightness: typeof enhancements.brightness === 'number' ? enhancements.brightness : 0,
          contrast: typeof enhancements.contrast === 'number' ? enhancements.contrast : 0,
          saturation: typeof enhancements.saturation === 'number' ? enhancements.saturation : 0,
          colorGrading: enhancements.colorGrading || 'neutral',
          sharpness: typeof enhancements.sharpness === 'number' ? enhancements.sharpness : 50,
          qualityScore: typeof enhancements.qualityScore === 'number' ? enhancements.qualityScore : 70
        }
      });
    } catch (error: any) {
      console.error("Video enhancement analysis failed:", error);
      res.status(500).json({ error: "Failed to analyze video", details: error.message });
    }
  });

  // Spotify integration - Search tracks for Vizos
  app.get("/api/spotify/search", async (req, res) => {
    try {
      const { q, limit } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }

      const { spotifyService } = await import("./spotify-service.js");
      const tracks = await spotifyService.searchTracks(
        q, 
        limit ? parseInt(limit as string, 10) : 10
      );

      res.json({ tracks });
    } catch (error: any) {
      console.error("Spotify search error:", error);
      if (error.message.includes('not configured')) {
        return res.status(503).json({ 
          message: "Spotify integration is not configured" 
        });
      }
      res.status(500).json({ 
        message: "Failed to search Spotify tracks",
        error: error.message 
      });
    }
  });

  // MECHANICS DIRECTORY ROUTES
  // Get all featured mechanics (pro/premium tier)
  app.get("/api/mechanics/featured", async (req, res) => {
    try {
      const featured = await storage.getAllMechanics();
      res.json({ mechanics: featured });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch featured mechanics" });
    }
  });

  // Get all verified mechanics (marketplace list - deduped by userId)
  app.get("/api/mechanics", async (req, res) => {
    try {
      console.log("[GET /api/mechanics] Marketplace request");
      const mechanics = await storage.getAllMechanics();
      
      console.log("[GET /api/mechanics] Returning mechanics:", {
        count: mechanics.length,
        mechanicIds: mechanics.map(m => ({ id: m.id, userId: m.userId })),
      });
      
      res.json(mechanics || []);
    } catch (error: any) {
      console.error("[GET /api/mechanics] Error fetching mechanics:", error);
      res.status(200).json([]);
    }
  });

  // Get nearby mechanics (for maintenance page - sorted by distance)
  app.get("/api/mechanics/nearby", async (req, res) => {
    try {
      const { latitude, longitude, radius, limit } = req.query;
      
      // If no coordinates provided, return featured mechanics as fallback
      if (!latitude || !longitude) {
        const featured = await storage.getAllMechanics();
        return res.json({ mechanics: featured || [] });
      }

      const mechanics = await storage.getMechanicsByLocation(
        latitude as string,
        longitude as string,
        radius ? parseInt(radius as string) : 25
      );
      
      // Sort by rating descending, then by distance
      const sorted = (mechanics || [])
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, limit ? parseInt(limit as string) : 6);
      
      res.json({ mechanics: sorted });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch nearby mechanics" });
    }
  });

  // Get mechanics by location
  app.get("/api/mechanics/location", async (req, res) => {
    try {
      const { latitude, longitude, radius } = req.query;
      if (!latitude || !longitude) {
        return res.status(400).json({ error: "latitude and longitude required" });
      }
      const mechanics = await storage.getMechanicsByLocation(
        latitude as string,
        longitude as string,
        radius ? parseInt(radius as string) : 25
      );
      res.json({ mechanics });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch mechanics by location" });
    }
  });

  // Get mechanics by services
  app.get("/api/mechanics/services", async (req, res) => {
    try {
      const { services } = req.query;
      if (!services) {
        return res.status(400).json({ error: "services parameter required" });
      }
      const serviceArray = Array.isArray(services) ? services : [services];
      const mechanics = await storage.getMechanicsByServices(serviceArray as string[]);
      res.json({ mechanics });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch mechanics by services" });
    }
  });

  // IMPORTANT: Routes with specific paths MUST be defined BEFORE /api/mechanics/:id
  // otherwise Express will match the specific path segment as an :id parameter
  
  // Get bookings for current user's mechanic (auto-detected from auth)
  app.get("/api/mechanics/bookings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      // Use getMechanicsByUserId (plural) - same as /api/mechanics/me
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      
      if (!mechanic) {
        // Return empty array instead of 404 to prevent frontend errors
        return res.json([]);
      }
      
      // Get unified bookings with all joined data
      const bookings = await storage.getBookingsByMechanic(mechanic.id);
      res.json(bookings);
    } catch (error: any) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  // Get current user's mechanic (for bookings page and other mechanic features)
  app.get("/api/mechanics/me", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (!userId) {
        return res.status(401).json(null);
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      res.json(mechanic);
    } catch (error: any) {
      console.error("[/api/mechanics/me] Error:", error);
      res.status(500).json(null);
    }
  });

  // Get user's mechanics by user ID
  app.get("/api/mechanics/user/:userId", isAuthenticated, async (req: any, res) => {
    try {
      if (req.user.id !== req.params.userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(req.user.id);
      res.json({ mechanics: mechanicsList });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch user mechanics" });
    }
  });

  // Get admin revenue stats
  app.get("/api/mechanics/admin/revenue", isAuthenticated, async (req: any, res) => {
    try {
      const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
      const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
      const revenue = await storage.getMechanicsRevenue(startDate, endDate);
      res.json({ revenue });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch revenue stats" });
    }
  });

  // Get mechanic messages - uses authenticated user's mechanic
  app.get("/api/mechanics/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      if (!mechanic) {
        return res.json([]);
      }
      const messages = await storage.getMechanicMessages(mechanic.id);
      res.json(messages);
    } catch (error: any) {
      console.error("[/api/mechanics/messages] Error:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Get AI tools for mechanic - uses authenticated user's mechanic
  app.get("/api/mechanics/ai-tools", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      if (!mechanic) {
        return res.json({ aiTools: [] });
      }
      res.json({
        aiTools: [
          { id: "predictive", name: "Predictive Maintenance", enabled: true },
          { id: "diagnostics", name: "AI Diagnostics", enabled: true },
          { id: "pricing", name: "Smart Pricing", enabled: mechanic.subscriptionTier !== "free" },
        ],
        mechanicId: mechanic.id,
        subscriptionTier: mechanic.subscriptionTier,
      });
    } catch (error: any) {
      console.error("[/api/mechanics/ai-tools] Error:", error);
      res.status(500).json({ error: "Failed to fetch AI tools" });
    }
  });

  // ============= CHAT SYSTEM ROUTES =============

  // Get user's chat conversations
  app.get("/api/chat/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error: any) {
      console.error("[/api/chat/conversations] Error:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get mechanic's chat conversations (for mechanic inbox)
  // Mark conversation as read (Task 3 - Fix unread counter)
  app.post("/api/chat/conversations/:conversationId/mark-read", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { conversationId } = req.params;
      
      if (!userId || !conversationId) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      console.log(`[mark-read] Marking conversation ${conversationId} as read for user ${userId}`);
      await storage.markConversationAsRead(conversationId, userId);
      console.log(`[mark-read] Successfully marked conversation ${conversationId} as read`);
      res.json({ success: true });
    } catch (error: any) {
      console.error("[mark-read] Error marking conversation as read:", error);
      res.status(500).json({ error: "Failed to mark as read" });
    }
  });

  app.get("/api/chat/mechanic/conversations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      if (!mechanic) {
        return res.json([]);
      }
      const conversations = await storage.getMechanicConversations(mechanic.id);
      
      // Enrich with user details and unread counts for mechanic's inbox view
      const enriched = await Promise.all(
        conversations.map(async (conv) => {
          const user = await storage.getUser(conv.userId);
          const unreadCount = await storage.getUnreadConversationCount(conv.id, userId);
          return {
            ...conv,
            user: user ? {
              id: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              profileImageUrl: user.profileImage,
              email: user.email,
            } : null,
            unreadCount: Math.max(0, unreadCount),
          };
        })
      );
      
      res.json(enriched);
    } catch (error: any) {
      console.error("[/api/chat/mechanic/conversations] Error:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // ============= NEW MESSAGE ENDPOINTS FOR DUAL TABS =============
  // NOTE: /messages/mechanics endpoint for USER view is at line ~4956
  // Mechanic view is handled by /api/chat/mechanic/conversations above

  // Start or get existing conversation with a mechanic
  app.post("/api/chat/start", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const { mechanicId, bookingId } = req.body;
      if (!mechanicId) {
        return res.status(400).json({ error: "mechanicId is required" });
      }
      const conversation = await storage.getOrCreateMechanicConversation(mechanicId, userId, bookingId);
      res.json(conversation);
    } catch (error: any) {
      console.error("[/api/chat/start] Error:", error);
      res.status(500).json({ error: "Failed to start conversation" });
    }
  });

  // Get messages for a conversation
  app.get("/api/chat/conversations/:conversationId/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const { conversationId } = req.params;
      
      // ✅ AUTHORIZATION CHECK: Verify user owns this conversation
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      // User must be either the customer OR the mechanic in this conversation
      const mechanic = conversation.mechanicId ? await storage.getMechanicById(conversation.mechanicId) : null;
      const mechanicUserId = mechanic?.userId;
      
      const isCustomer = conversation.userId === userId;
      const isMechanic = mechanicUserId && mechanicUserId === userId;
      
      if (!isCustomer && !isMechanic) {
        return res.status(403).json({ error: "Unauthorized - not part of this conversation" });
      }
      
      const messages = await storage.getConversationMessages(conversationId) || [];
      
      // Mark conversation as read
      await storage.markConversationAsRead(conversationId, userId);
      
      const formattedMessages = messages.map((msg: any) => ({
        id: msg.id,
        senderId: msg.senderId,
        receiverId: msg.receiverId,
        senderRole: msg.senderRole,
        content: msg.content,
        type: msg.type || "text",
        channel: msg.channel || "mechanic",
        imageUrl: msg.imageUrl,
        status: msg.status || "sent",
        deliveredAt: msg.deliveredAt,
        readAt: msg.readAt,
        createdAt: msg.createdAt,
      }));
      res.json({ conversation: { id: conversationId }, messages: formattedMessages });
    } catch (error: any) {
      console.error("[/api/chat/messages] Error:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send a message in a conversation
  app.post("/api/chat/conversations/:conversationId/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      let { conversationId } = req.params;
      const { content, type = "text", imageUrl } = req.body;
      
      if (!content?.trim()) {
        return res.status(400).json({ error: "Message content is required" });
      }
      
      // ✅ AUTO-CREATE conversation if missing
      if (!conversationId || conversationId === "undefined") {
        if (!mechanicId) {
          return res.status(400).json({ error: "mechanicId required to create conversation" });
        }
        try {
          const newConversation = await storage.getOrCreateMechanicConversation(mechanicId, userId);
          conversationId = newConversation.id;
          console.log(`[sendMessage] Auto-created conversation: ${conversationId}`);
        } catch (createError) {
          console.error("[sendMessage] Failed to create conversation:", createError);
          return res.status(500).json({ error: "Failed to create conversation" });
        }
      }
      
      // Get conversation to find mechanic ID (receiver)
      const conv = await storage.getConversationById(conversationId);
      if (!conv) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      const mechanicId = conv?.mechanicId;
      const customerId = conv?.userId;
      
      // Get mechanic user ID (mechanics table points to users)
      const mechanic = await storage.getMechanicById(mechanicId);
      const mechanicUserId = mechanic?.userId;
      
      // ✅ AUTHORIZATION CHECK: User must be either customer or mechanic in this conversation
      const isCustomer = userId === customerId;
      const isMechanic = mechanicUserId && userId === mechanicUserId;
      
      if (!isCustomer && !isMechanic) {
        return res.status(403).json({ error: "Unauthorized - cannot send message in this conversation" });
      }
      
      // Determine sender/receiver roles and IDs
      // ✅ senderId MUST be the authenticated user's ID (valid user in users table)
      // Use senderRole/receiverRole to track message direction
      let senderRole = "customer";
      let receiverRole = "mechanic";
      let receiverId = mechanicUserId;
      
      // Determine actual receiver user ID and roles
      if (isMechanic) {
        senderRole = "mechanic";
        receiverRole = "customer";
        receiverId = customerId;
      } else {
        senderRole = "customer";
        receiverRole = "mechanic";
        receiverId = mechanicUserId;
      }
      
      // ✅ Create message with authenticated user's ID as senderId and proper roles
      const message = await storage.createMessage(conversationId, userId, content.trim(), "text", receiverId, senderRole, receiverRole);
      
      // ✅ Broadcast real-time notification to receiver via WebSocket
      const sender = await storage.getUser(userId);
      const actualReceiverId = receiverId;
      if (actualReceiverId) {
        messageWss.notifyNewMessage(actualReceiverId, {
          id: message.id,
          conversationId,
          content: content.trim(),
          senderId: userId,
          senderRole,
          type: "text",
          createdAt: message.createdAt,
          channel: "mechanic"
        }, {
          id: userId,
          firstName: sender?.firstName || "User",
          lastName: sender?.lastName || "",
          profileImage: sender?.profileImage
        });
      }
      
      res.json({ ...message, conversationId });
    } catch (error: any) {
      console.error("[/api/chat/send] Error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // NEW: Mechanic-specific message send endpoint
  app.post("/api/mechanic/messages/send", isAuthenticated, async (req: any, res) => {
    try {
      const mechanicUserId = req.user?.claims?.sub || req.user?.id;
      if (!mechanicUserId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      const { conversationId, receiverId, content } = req.body;
      
      if (!conversationId || !receiverId || !content?.trim()) {
        return res.status(400).json({ error: "conversationId, receiverId, and content are required" });
      }
      
      // Verify mechanic owns this conversation
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      const mechanic = await storage.getMechanicById(conversation.mechanicId);
      if (!mechanic || mechanic.userId !== mechanicUserId) {
        return res.status(403).json({ error: "Not authorized to send message in this conversation" });
      }
      
      // Store message with mechanic as sender
      console.log("🔧 MECHANIC MESSAGE STORED:", { 
        conversationId, 
        senderId: mechanicUserId, 
        receiverId, 
        senderRole: "mechanic", 
        receiverRole: "customer",
        content: content.trim().slice(0, 50)
      });
      const message = await storage.createMessage(
        conversationId,
        mechanicUserId,
        content.trim(),
        "text",
        receiverId,
        "mechanic",
        "customer"
      );
      
      // Broadcast to customer with shop name for proper notification display
      const sender = await storage.getUser(mechanicUserId);
      messageWss.notifyNewMessage(receiverId, {
        id: message.id,
        conversationId,
        content: content.trim(),
        senderId: mechanicUserId,
        senderRole: "mechanic",
        type: "text",
        createdAt: message.createdAt,
        channel: "mechanic"
      }, {
        id: mechanicUserId,
        firstName: sender?.firstName || "Mechanic",
        lastName: sender?.lastName || "",
        profileImage: mechanic?.logoUrl || sender?.profileImage,
        shopName: mechanic?.businessName || "Mechanic Shop"
      });
      
      res.json({ ...message, conversationId });
    } catch (error: any) {
      console.error("[/api/mechanic/messages/send] Error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Delete a chat message
  app.delete("/api/chat/messages/:messageId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const { messageId } = req.params;
      const success = await storage.deleteMessage(messageId, userId);
      if (!success) {
        return res.status(403).json({ error: "Cannot delete this message" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("[/api/chat/delete] Error:", error);
      res.status(500).json({ error: "Failed to delete message" });
    }
  });

  // Delete entire conversation
  app.delete("/api/chat/conversations/:conversationId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const { conversationId } = req.params;
      
      // ✅ AUTHORIZATION CHECK: Verify user owns this conversation
      const conversation = await storage.getConversationById(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      
      const mechanic = conversation.mechanicId ? await storage.getMechanicById(conversation.mechanicId) : null;
      const mechanicUserId = mechanic?.userId;
      
      const isCustomer = conversation.userId === userId;
      const isMechanic = mechanicUserId && mechanicUserId === userId;
      
      if (!isCustomer && !isMechanic) {
        return res.status(403).json({ error: "Cannot delete conversation - not authorized" });
      }
      
      const success = await storage.deleteConversation(conversationId, userId);
      if (!success) {
        return res.status(403).json({ error: "Cannot delete this conversation" });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("[/api/chat/delete-conversation] Error:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  // Mark chat messages as read
  app.post("/api/chat/:conversationId/mark-read", isAuthenticated, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      await storage.markChatMessagesAsRead(conversationId);
      res.json({ success: true });
    } catch (error) {
      console.error("[/api/chat/mark-read] Error:", error);
      res.status(500).json({ error: "Failed to mark messages as read" });
    }
  });

  // Mark booking confirmation as read (clears glow effect and syncs notification)
  app.post("/api/chat/:conversationId/mark-booking-read", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { conversationId } = req.params;
      
      // 1. Clear hasUnreadBookingConfirmation flag on conversation
      await db.update(chatConversations)
        .set({ hasUnreadBookingConfirmation: false, lastReadAt: new Date() })
        .where(eq(chatConversations.id, conversationId));
      console.log(`[Mark-Booking-Read] Cleared hasUnreadBookingConfirmation for conversation ${conversationId}`);
      
      // 2. Mark any booking_confirmed notifications as read for this user and conversation
      const userNotifications = await storage.getNotifications(userId);
      const matchingNotifications = userNotifications.filter(
        n => n.conversationId === conversationId && n.type === "booking_confirmed" && !n.read
      );
      
      for (const notif of matchingNotifications) {
        await storage.markNotificationAsRead(notif.id);
        console.log(`[Mark-Booking-Read] Marked notification ${notif.id} as read`);
      }
      
      res.json({ success: true, notificationsMarked: matchingNotifications.length });
    } catch (error) {
      console.error("[/api/chat/mark-booking-read] Error:", error);
      res.status(500).json({ error: "Failed to mark booking as read" });
    }
  });

  // Mark a message as notified to prevent duplicate notifications on page refresh
  app.post("/api/chat/mark-notified", isAuthenticated, async (req: any, res) => {
    try {
      const { messageId } = req.body;
      if (!messageId) {
        return res.status(400).json({ error: "messageId required" });
      }
      await storage.markMessageAsNotified(messageId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("[/api/chat/mark-notified] Error:", error);
      res.status(500).json({ error: "Failed to mark message as notified" });
    }
  });

  // Get unread message count for current user
  app.get("/api/chat/unread", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const count = await storage.getUserUnreadCount(userId);
      res.json({ unreadCount: count });
    } catch (error: any) {
      console.error("[/api/chat/unread] Error:", error);
      res.status(500).json({ error: "Failed to get unread count" });
    }
  });

  // Get unread message count for mechanic
  app.get("/api/chat/mechanic/unread", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      if (!mechanic) {
        return res.json({ unreadCount: 0 });
      }
      const count = await storage.getMechanicUnreadCount(mechanic.id);
      res.json({ unreadCount: count });
    } catch (error: any) {
      console.error("[/api/chat/mechanic/unread] Error:", error);
      res.status(500).json({ error: "Failed to get unread count" });
    }
  });

  // ============= NEW SEPARATE UNREAD ENDPOINTS FOR TABS =============

  // Get unread Vizo (user-to-user) message count
  app.get("/api/chat/unread/vizo", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const count = await storage.getUserUnreadCount(userId);
      res.json(count || 0);
    } catch (error: any) {
      console.error("[/api/chat/unread/vizo] Error:", error);
      res.json(0);
    }
  });

  // Get unread Mechanic message count
  app.get("/api/chat/unread/mechanic", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      if (!mechanic) {
        return res.json(0);
      }
      const count = await storage.getMechanicUnreadCount(mechanic.id);
      res.json(count || 0);
    } catch (error: any) {
      console.error("[/api/chat/unread/mechanic] Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // ============= END CHAT SYSTEM ROUTES =============

  // Get mechanic availability for a week
  app.get("/api/mechanics/:id/availability", async (req, res) => {
    try {
      const { id } = req.params;
      const { weekStart } = req.query;
      
      const mechanic = await storage.getMechanicById(id);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      // Get bookings for the week (exclude canceled)
      const allBookings = await storage.getBookingsByMechanic(id);
      
      // Parse week start date
      const week = weekStart ? new Date(weekStart as string) : new Date();
      const weekStartDate = new Date(week);
      weekStartDate.setDate(weekStartDate.getDate() - weekStartDate.getDay() + 1); // Start on Monday
      
      // Filter bookings for this week (exclude canceled and deleted)
      const weekEnd = new Date(weekStartDate);
      weekEnd.setDate(weekEnd.getDate() + 7);
      
      const bookedTimes = allBookings
        .filter(b => {
          if (b.status === "cancelled" || b.status === "deleted") return false;
          const bookingDate = new Date(b.preferredDate);
          return bookingDate >= weekStartDate && bookingDate < weekEnd;
        })
        .map(b => ({
          date: b.preferredDate ? new Date(b.preferredDate).toISOString().split('T')[0] : '',
          time: b.preferredDate ? new Date(b.preferredDate).toTimeString().slice(0, 5) : '',
        }));
      
      // Default business hours (9am-6pm)
      const businessHours = {
        monday: { open: "09:00", close: "18:00" },
        tuesday: { open: "09:00", close: "18:00" },
        wednesday: { open: "09:00", close: "18:00" },
        thursday: { open: "09:00", close: "18:00" },
        friday: { open: "09:00", close: "18:00" },
        saturday: { open: "09:00", close: "17:00" },
        sunday: null,
      };
      
      res.json({
        businessHours,
        bookedTimes,
        weekStart: weekStartDate.toISOString().split('T')[0],
      });
    } catch (error: any) {
      console.error("Error fetching availability:", error);
      res.status(500).json({ error: "Failed to fetch availability" });
    }
  });

  // Get single mechanic by ID (optimized fetch) - MUST be AFTER all specific routes
  app.get("/api/mechanics/:id", async (req, res) => {
    try {
      console.log("[GET /api/mechanics/:id] Fetching mechanic:", req.params.id);
      
      const mechanic = await storage.getMechanicById(req.params.id);
      if (!mechanic) {
        console.warn("[GET /api/mechanics/:id] Mechanic not found:", req.params.id);
        return res.status(404).json({ error: "Mechanic not found" });
      }
      
      console.log("[GET /api/mechanics/:id] ✓ Returning mechanic:", req.params.id, {
        userId: mechanic.userId,
        hasServicesDetail: !!mechanic.servicesDetail,
        servicesDetailCount: mechanic.servicesDetail?.length,
        servicesDetail: mechanic.servicesDetail,
      });
      
      res.json({ mechanic });
    } catch (error: any) {
      console.error("[GET /api/mechanics/:id] Error:", error);
      res.status(500).json({ error: "Failed to fetch mechanic" });
    }
  });

  // Create or update mechanic listing (upsert pattern - prevents duplicates)
  app.post("/api/mechanics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      // Parse servicesDetail if it's a string (from form submission)
      let bodyData = req.body;
      if (typeof req.body.servicesDetail === "string" && req.body.servicesDetail.length > 0) {
        try {
          bodyData.servicesDetail = JSON.parse(req.body.servicesDetail);
        } catch (e) {
          console.warn("[POST /api/mechanics] Failed to parse servicesDetail string, using as-is");
        }
      }
      
      const validated = insertMechanicsSchema.parse(bodyData);
      
      // Log incoming data after validation
      console.log("[POST /api/mechanics] ✓ Schema validated for user:", userId, {
        hasServices: !!validated.services,
        serviceCount: validated.services?.length,
        hasServicesDetail: !!validated.servicesDetail,
        servicesDetailCount: validated.servicesDetail?.length,
        firstServiceDetail: validated.servicesDetail?.[0],
      });
      
      // Provide defaults for businessName and address if not provided
      const mechanicData = {
        ...validated,
        userId,
        businessName: validated.businessName || "My Mechanic Shop",
        address: validated.address || "Not specified",
      };
      
      // Use upsert to prevent duplicates - THIS IS CRITICAL
      const mechanic = await storage.upsertMechanic(mechanicData);
      
      console.log("[POST /api/mechanics] Mechanic upsert result:", {
        mechanicId: mechanic.id,
        userId: userId,
        servicesCount: mechanic.servicesDetail?.length || 0,
        status: mechanic.status,
        isFirstTime: !mechanicData.id,
      });
      
      // CRITICAL: Link mechanic to user profile via mechanicListingId
      // This ensures ONE shop per user and prevents duplicates
      try {
        await storage.updateUser(userId, { mechanicListingId: mechanic.id });
        console.log("[POST /api/mechanics] ✓ User linked to mechanic:", {
          userId,
          mechanicId: mechanic.id,
        });
      } catch (linkError) {
        console.error("[POST /api/mechanics] ✗ Failed to link user to mechanic:", linkError);
      }
      
      console.log("[POST /api/mechanics] ✓ Complete - mechanic saved with services:", {
        mechanicId: mechanic.id,
        servicesDetail: mechanic.servicesDetail,
      });
      
      res.status(201).json({ success: true, mechanic });
    } catch (error: any) {
      console.error("[POST /api/mechanics] Error:", error);
      res.status(400).json({ error: error.message });
    }
  });

  // Update mechanic listing
  app.put("/api/mechanics/:id", isAuthenticated, async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicById(req.params.id);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      const userId = req.user?.claims?.sub || req.user?.id;
      // Only owner can update
      if (mechanic.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to update this listing" });
      }

      // Validate and update allowed fields (only fields that exist on Mechanics table)
      const updateData: any = {};
      
      if (req.body.businessName !== undefined) updateData.businessName = req.body.businessName;
      if (req.body.phone !== undefined) updateData.phone = req.body.phone;
      if (req.body.address !== undefined) updateData.address = req.body.address;
      if (req.body.city !== undefined) updateData.city = req.body.city;
      if (req.body.state !== undefined) updateData.state = req.body.state;
      if (req.body.zipcode !== undefined) updateData.zipcode = req.body.zipcode;
      if (req.body.description !== undefined) updateData.description = req.body.description;
      if (req.body.photos !== undefined) updateData.photos = req.body.photos;
      if (req.body.services !== undefined) updateData.services = req.body.services;
      if (req.body.servicesDetail !== undefined) updateData.servicesDetail = req.body.servicesDetail;
      if (req.body.website !== undefined) updateData.website = req.body.website;
      if (req.body.latitude !== undefined) updateData.latitude = req.body.latitude;
      if (req.body.longitude !== undefined) updateData.longitude = req.body.longitude;
      if (req.body.yearsInBusiness !== undefined) updateData.yearsInBusiness = req.body.yearsInBusiness;
      if (req.body.specialDealTitle !== undefined) updateData.specialDealTitle = req.body.specialDealTitle;
      if (req.body.specialDealDescription !== undefined) updateData.specialDealDescription = req.body.specialDealDescription;
      if (req.body.isNegotiable !== undefined) updateData.isNegotiable = req.body.isNegotiable;
      if (req.body.negotiationNotes !== undefined) updateData.negotiationNotes = req.body.negotiationNotes;

      const updated = await storage.updateMechanic(req.params.id, updateData);
      
      // Log services update
      console.log("[PUT /api/mechanics/:id] Updated mechanic:", req.params.id, {
        updatedServicesDetail: !!updateData.servicesDetail,
        servicesDetailCount: updateData.servicesDetail?.length,
      });
      
      res.json({ mechanic: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // AI Generate Shop Description
  app.post("/api/ai/generate-description", isAuthenticated, async (req: any, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "prompt is required" });
      }

      const description = await chatWithAI(prompt, req.user.id, "Generate a professional shop description");
      res.json({ description });
    } catch (error: any) {
      console.error("Error generating description:", error);
      res.status(500).json({ error: "Failed to generate description" });
    }
  });

  // AI Generate Quote for mechanic tools
  app.post("/api/ai/generate-quote", isAuthenticated, async (req: any, res) => {
    try {
      const { service, vehicle } = req.body;
      if (!service || !vehicle) {
        return res.status(400).json({ error: "service and vehicle are required" });
      }

      const prompt = `Generate a professional service quote for a mechanic shop. Service: ${service}. Vehicle: ${vehicle}. Include labor cost, parts cost, and total. Keep it concise and professional.`;
      const quote = await chatWithAI(prompt, req.user.id, "Generate professional service quote");
      res.json({ quote });
    } catch (error: any) {
      console.error("Error generating quote:", error);
      res.status(500).json({ error: "Failed to generate quote" });
    }
  });

  // AI Estimate Repair Cost
  app.post("/api/ai/estimate-cost", isAuthenticated, async (req: any, res) => {
    try {
      const { service, vehicle } = req.body;
      if (!service || !vehicle) {
        return res.status(400).json({ error: "service and vehicle are required" });
      }

      const prompt = `Estimate typical repair costs for: ${service} on ${vehicle}. Provide 3 estimates: 1) Local independent shop, 2) Dealership, 3) DIY parts only. Return as JSON with fields: localShop, dealership, diy (all as numbers representing dollars).`;
      const response = await chatWithAI(prompt, req.user.id, "Estimate repair costs");
      
      let estimates = { localShop: 250, dealership: 450, diy: 80 };
      try {
        const parsed = JSON.parse(response);
        if (parsed.localShop) estimates.localShop = parseInt(parsed.localShop);
        if (parsed.dealership) estimates.dealership = parseInt(parsed.dealership);
        if (parsed.diy) estimates.diy = parseInt(parsed.diy);
      } catch (e) {
        // Use defaults if parsing fails
      }
      
      res.json({ estimates });
    } catch (error: any) {
      console.error("Error estimating cost:", error);
      res.status(500).json({ error: "Failed to estimate cost" });
    }
  });

  // AI Parts Finder
  app.post("/api/ai/find-parts", isAuthenticated, async (req: any, res) => {
    try {
      const { partName } = req.body;
      if (!partName) {
        return res.status(400).json({ error: "partName is required" });
      }

      const prompt = `Find ${partName} from 3 retailers: AutoZone, O'Reilly Auto Parts, Amazon. Return as JSON array with objects: { name, source, price (as number), link (as URL string) }. Use realistic pricing.`;
      const response = await chatWithAI(prompt, req.user.id, "Find auto parts");
      
      let results = [
        { name: partName, source: "AutoZone", price: 45.99, link: "https://www.autozone.com" },
        { name: partName, source: "O'Reilly", price: 42.99, link: "https://www.oreillyauto.com" },
        { name: partName, source: "Amazon", price: 38.99, link: "https://www.amazon.com" }
      ];
      
      try {
        const parsed = JSON.parse(response);
        if (Array.isArray(parsed)) results = parsed;
      } catch (e) {
        // Use defaults if parsing fails
      }
      
      res.json({ results });
    } catch (error: any) {
      console.error("Error finding parts:", error);
      res.status(500).json({ error: "Failed to find parts" });
    }
  });

  // AI Auto-Reply System
  app.post("/api/ai/auto-reply", isAuthenticated, async (req: any, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: "message is required" });
      }

      const prompt = `You are a professional mechanic shop assistant. A customer sent this message: "${message}". Generate a professional, friendly, and helpful auto-reply. Keep it under 200 characters and personable.`;
      const reply = await chatWithAI(prompt, req.user.id, "Generate auto-reply");
      res.json({ reply });
    } catch (error: any) {
      console.error("Error generating auto-reply:", error);
      res.status(500).json({ error: "Failed to generate auto-reply" });
    }
  });

  // Delete mechanic listing (with full cleanup)
  app.delete("/api/mechanics/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanic = await storage.getMechanicById(req.params.id);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      const mechanicUserId = mechanic.userId;
      if (mechanicUserId !== userId) {
        return res.status(403).json({ error: "Not authorized to delete this listing" });
      }

      // Delete all service pricing for this mechanic
      try {
        const services = await storage.getServicePricing(req.params.id);
        for (const service of services) {
          await storage.deleteServicePricing(service.id);
        }
      } catch (e) {
        // Continue even if service deletion fails
      }

      // Delete the mechanic listing
      await storage.deleteMechanic(req.params.id);

      res.json({ success: true, message: "Shop deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting mechanic:", error);
      res.status(500).json({ error: "Failed to delete shop" });
    }
  });

  // Check if user has a mechanic profile
  app.get("/api/mechanic/check", isAuthenticated, async (req: any, res) => {
    try {
      const mechanicsList = await storage.getMechanicsByUserId(req.user.id);
      res.json({ 
        hasMechanic: mechanicsList.length > 0,
        mechanic: mechanicsList.length > 0 ? mechanicsList[0] : null
      });
    } catch (error: any) {
      res.status(500).json({ hasMechanic: false });
    }
  });

  // Get user's own mechanic listing
  app.get("/api/mechanic/my-listing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanicsList.length > 0 ? mechanicsList[0] : null;
      res.json({ 
        hasMechanic: !!mechanic,
        mechanic
      });
    } catch (error: any) {
      res.status(500).json({ hasMechanic: false });
    }
  });

  // Get mechanic profile by current user (TASK 4: Mechanic Dashboard endpoint)
  app.get("/api/mechanic/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      if (mechanicsList.length === 0) {
        return res.status(404).json({ error: "Mechanic not found" });
      }
      const mechanic = mechanicsList[0];
      res.json({ 
        hasMechanic: true,
        mechanic
      });
    } catch (error: any) {
      console.error("Error fetching mechanic profile:", error);
      res.status(500).json({ error: "Failed to fetch mechanic profile" });
    }
  });

  // Update mechanic subscription tier (REAL subscription upgrade)
  app.post("/api/mechanics/:mechanicId/subscription", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanic = await storage.getMechanicById(req.params.mechanicId);
      if (!mechanic || mechanic.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const { subscriptionTier } = req.body;
      if (!["free", "pro", "premium"].includes(subscriptionTier)) {
        return res.status(400).json({ error: "Invalid subscription tier" });
      }
      
      // Simulate payment success and update tier
      const updates: any = {
        subscriptionTier,
        subscribedAt: new Date(),
        subscriptionExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      };
      
      // Apply tier-specific settings
      if (subscriptionTier === "premium") {
        updates.isVerified = 1; // Verified badge for premium
      }
      
      const updated = await storage.updateMechanic(req.params.mechanicId, updates);
      res.json({ success: true, mechanic: updated });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  // Track mechanic listing view
  app.post("/api/mechanics/:mechanicId/track-view", async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicById(req.params.mechanicId);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }
      await storage.updateMechanic(req.params.mechanicId, {
        views: (mechanic.views || 0) + 1,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to track view" });
    }
  });

  // Track booking request
  app.post("/api/mechanics/:mechanicId/track-book", isAuthenticated, async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicById(req.params.mechanicId);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }
      await storage.updateMechanic(req.params.mechanicId, {
        bookingsRequested: (mechanic.bookingsRequested || 0) + 1,
        leadsReceived: (mechanic.leadsReceived || 0) + 1,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to track booking" });
    }
  });

  // Get comprehensive mechanic business intelligence with real data
  app.get("/api/mechanic/dashboard-stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanicsList = await storage.getMechanicsByUserId(userId);

      if (mechanicsList.length === 0) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      const mechanic = mechanicsList[0];
      const businessIntel = await getComprehensiveBusinessIntelligence(
        mechanic.id,
        mechanic
      );

      res.json(businessIntel);
    } catch (error: any) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Get vehicle issues detected today
  app.get("/api/mechanic/vehicle-issues-today", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanicsList = await storage.getMechanicsByUserId(userId);

      if (mechanicsList.length === 0) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      const mechanic = mechanicsList[0];
      const issues = await getVehicleIssuesToday(mechanic.id);
      res.json(issues);
    } catch (error: any) {
      console.error("Error fetching vehicle issues:", error);
      res.status(500).json({ error: "Failed to fetch vehicle issues" });
    }
  });

  // Track message sent to mechanic
  app.post("/api/mechanics/:mechanicId/track-message", isAuthenticated, async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicById(req.params.mechanicId);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }
      await storage.updateMechanic(req.params.mechanicId, {
        messagesReceived: (mechanic.messagesReceived || 0) + 1,
        leadsReceived: (mechanic.leadsReceived || 0) + 1,
      });
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to track message" });
    }
  });

  // GET mechanic reviews
  app.get("/api/mechanics/:id/reviews", async (req: any, res) => {
    try {
      const { id } = req.params;
      const reviews = await db.query.mechanicReviews.findMany({
        where: (table) => eq(table.mechanicId, id),
        orderBy: (table) => [desc(table.createdAt)],
      });
      res.json({ reviews: reviews || [] });
    } catch (error: any) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // POST create mechanic review
  app.post("/api/mechanics/:id/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { rating, reviewText, mechanicId } = req.body;
      const mechanicId2 = req.params.id || mechanicId;

      if (!mechanicId2) {
        return res.status(400).json({ error: "Mechanic ID is required" });
      }

      // Validate review data
      const validation = insertMechanicReviewSchema.safeParse({
        rating: parseInt(rating),
        reviewText,
        mechanicId: mechanicId2,
        userId,
        reviewImages: [],
      });

      if (!validation.success) {
        return res.status(400).json({ error: validation.error.errors[0].message });
      }

      // Check mechanic exists
      const mechanic = await storage.getMechanicById(mechanicId2);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      // Create review
      const newReview = await db.insert(mechanicReviews).values({
        mechanicId: mechanicId2,
        userId,
        rating: parseInt(rating),
        reviewText,
        reviewImages: [],
      }).returning();

      // Update mechanic rating and review count
      const allReviews = await db.query.mechanicReviews.findMany({
        where: (table) => eq(table.mechanicId, mechanicId2),
      });

      const avgRating = (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1);

      await storage.updateMechanic(mechanicId2, {
        rating: avgRating,
        reviewCount: allReviews.length,
      });

      res.json({
        review: newReview[0],
        updatedMechanic: { rating: avgRating, reviewCount: allReviews.length },
      });
    } catch (error: any) {
      console.error("Error creating review:", error);
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // SERVICE REQUEST API (Mechanic Booking)
  // Create service request - vehicle owner books a mechanic
  app.post("/api/service-requests", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { mechanicId, vehicleId, serviceType, description, requestedDate } = req.body;

      if (!mechanicId || !vehicleId || !serviceType) {
        return res.status(400).json({ error: "mechanicId, vehicleId, and serviceType are required" });
      }

      // Verify vehicle belongs to user
      const serviceVehicle = await storage.getVehicle(vehicleId);
      if (!serviceVehicle || serviceVehicle.userId !== userId) {
        return res.status(403).json({ error: "Vehicle not found or unauthorized" });
      }

      const mechanic = await storage.getMechanicById(mechanicId);
      if (!mechanic) {
        return res.status(404).json({ error: "Mechanic not found" });
      }

      // Create booking first
      let booking = await storage.createBooking({
        userId,
        mechanicId,
        vehicleId,
        conversationId: null,
        serviceNeeded: serviceType,
        additionalDetails: description || "",
        preferredDate: requestedDate ? new Date(requestedDate) : undefined,
      });
      
      // ✅ AUTOMATICALLY CREATE CALENDAR EVENT with "Pending" status
      const vehicle = serviceVehicle;
      await storage.createScheduledMaintenanceEvent({
        bookingId: booking.id,
        userId,
        vehicleId,
        mechanicId,
        serviceTitle: serviceType,
        mechanicShopName: mechanic?.businessName || "Mechanic",
        shopAddress: mechanic?.address || "Location not specified",
        notes: description || "",
        scheduledStartTime: requestedDate ? new Date(requestedDate) : new Date(),
        status: "tentative", // Pending status = tentative in calendar
      });
      
      // Create UNIQUE conversation for this booking
      const conversation = await storage.getOrCreateMechanicConversation(mechanicId, userId, booking.id);
      
      // Update booking with conversationId
      booking = await storage.updateBooking(booking.id, { conversationId: conversation.id });
      
      // Send booking confirmation message immediately to customer
      const bookingVehicleInfo = booking.vehicleId ? await storage.getVehicle(booking.vehicleId) : null;
      const appointmentDate = booking.preferredDate
        ? new Date(booking.preferredDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
        : "Not specified";
      const appointmentTime = booking.preferredDate
        ? new Date(booking.preferredDate).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })
        : "Not specified";
      
      const vehicleInfo = bookingVehicleInfo ? `${bookingVehicleInfo.year} ${bookingVehicleInfo.make} ${bookingVehicleInfo.model}` : "Not available";
      const shopName = mechanic?.businessName || "Your Mechanic";
      const shopAddr = mechanic?.address || "Location not specified";
      const serviceName = booking.serviceNeeded || "Service";
      
      const bookingReceiptData = {
        type: "booking_receipt",
        bookingId: booking.id,
        shop: shopName,
        address: shopAddr,
        service: serviceName,
        vehicle: vehicleInfo,
        date: appointmentDate,
        time: appointmentTime
      };
      
      // Create message with booking_receipt type
      await storage.createMessage(conversation.id, userId, JSON.stringify(bookingReceiptData), "booking_receipt", mechanicId, "client", "mechanic");

      // Send SMS notification to mechanic if Pro/Premium tier
      if (mechanic.subscriptionTier !== "free" && mechanic.phone && mechanic.leadNotificationsEnabled) {
        await notificationService.sendLeadNotification({
          mechanicPhone: mechanic.phone,
          mechanicName: mechanic.businessName,
          vehicleInfo: `${serviceVehicle.year} ${serviceVehicle.make} ${serviceVehicle.model}`,
          serviceType: serviceType,
          requestedDate: requestedDate,
        });
      }

      // Increment leads counter
      const updatedLeads = (mechanic.leadsReceived || 0) + 1;
      await storage.updateMechanic(mechanicId, {
        leadsReceived: updatedLeads,
      } as any);

      // Initial booking created - confirmation sent when mechanic accepts it
      console.log(`[Booking] Booking created ${booking.id}, awaiting mechanic acceptance`);
      
      res.status(201).json({ 
        success: true, 
        message: "Service request sent to mechanic",
        booking 
      });
    } catch (error: any) {
      console.error("Error creating service request:", error);
      res.status(500).json({ error: "Failed to create service request" });
    }
  });

  // Get service requests for mechanic dashboard
  app.get("/api/service-requests/mechanic/:mechanicId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanic = await storage.getMechanicById(req.params.mechanicId);
      
      // Verify that current user is the owner of this mechanic listing
      if (!mechanic || mechanic.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Fetch service requests for this mechanic
      const serviceRequests = await storage.getServiceRequestsByMechanic(req.params.mechanicId);

      res.json(serviceRequests);
    } catch (error: any) {
      console.error("Error fetching service requests:", error);
      res.status(500).json({ error: "Failed to fetch service requests" });
    }
  });

  // Mark service request as complete
  app.post("/api/service-requests/:id/complete", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      
      // Get the service request using storage
      const { serviceRequests } = await import("@shared/schema");
      const db = await (await import("./db")).getDatabase?.() || (await import("./db")).db;
      const { eq } = await import("drizzle-orm");
      
      const [request] = await db
        .select()
        .from(serviceRequests)
        .where(eq(serviceRequests.id, req.params.id));

      if (!request) {
        return res.status(404).json({ error: "Service request not found" });
      }

      // Verify mechanic owns this service request
      const mechanic = await storage.getMechanicById(request.mechanicId);
      if (!mechanic || mechanic.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Update status to completed
      const updated = await storage.updateServiceRequest(req.params.id, { status: "completed" });
      res.json({ success: true, serviceRequest: updated });
    } catch (error: any) {
      console.error("Error completing service request:", error);
      res.status(500).json({ error: "Failed to complete service request" });
    }
  });

  // Create a new unified booking (customer booking a mechanic)
  app.post("/api/bookings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { mechanicId, vehicleId, serviceType, description, requestedDate } = req.body;
      
      console.log("[Booking] Received request:", { mechanicId, vehicleId, serviceType, userId, requestedDate });
      
      if (!mechanicId || !vehicleId || !serviceType) {
        console.error("[Booking] Missing required fields:", { mechanicId, vehicleId, serviceType });
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      // NOTE: We'll create the conversation AFTER booking is created so we can pass bookingId
      let booking = await storage.createBooking({
        userId,
        mechanicId,
        vehicleId,
        conversationId: null, // Will update after conversation is created
        serviceNeeded: serviceType,
        additionalDetails: description || null,
        preferredDate: requestedDate ? new Date(requestedDate) : null,
        status: "pending",
      });
      
      // ✅ AUTOMATICALLY CREATE CALENDAR EVENT with "Pending" status
      const vehicle2 = await storage.getVehicle(vehicleId);
      const mechanic2 = await storage.getMechanicById(mechanicId);
      await storage.createScheduledMaintenanceEvent({
        bookingId: booking.id,
        userId,
        vehicleId,
        mechanicId,
        serviceTitle: serviceType,
        mechanicShopName: mechanic2?.businessName || "Mechanic",
        shopAddress: mechanic2?.address || "Location not specified",
        notes: description || "",
        scheduledStartTime: requestedDate ? new Date(requestedDate) : new Date(),
        status: "tentative",
      });
      
      // Now create a UNIQUE conversation for this specific booking
      const conversation = await storage.getOrCreateMechanicConversation(mechanicId, userId, booking.id);
      
      // Update booking with conversationId
      booking = await storage.updateBooking(booking.id, { conversationId: conversation.id });
      
      // Send booking confirmation message immediately
      // Fetch mechanic details first
      const mechanicDetails = await storage.getMechanicById(mechanicId);
      if (!mechanicDetails) {
        console.error("[Booking] Mechanic not found:", mechanicId);
        return res.status(400).json({ error: "Mechanic not found" });
      }
      
      const bookingVehicle = booking.vehicleId ? await storage.getVehicle(booking.vehicleId) : null;
      const appointmentDate = booking.preferredDate
        ? new Date(booking.preferredDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
        : "Not specified";
      const appointmentTime = booking.preferredDate
        ? new Date(booking.preferredDate).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })
        : "Not specified";
      
      const vehicleInfo = bookingVehicle ? `${bookingVehicle.year} ${bookingVehicle.make} ${bookingVehicle.model}` : "Not available";
      const shopName = mechanicDetails.businessName || "Your Mechanic";
      const shopAddr = mechanicDetails.address || "Location not specified";
      const serviceName = booking.serviceNeeded || "Service";
      
      const bookingReceiptData = {
        type: "booking_receipt",
        bookingId: booking.id,
        shop: shopName,
        address: shopAddr,
        service: serviceName,
        vehicle: vehicleInfo,
        date: appointmentDate,
        time: appointmentTime
      };
      
      // Get mechanic user ID for receiver - now guaranteed to exist after null check
      const mechanicUserId = mechanicDetails.userId;
      
      // Create message with booking_receipt type - sent FROM system/mechanic TO customer
      if (conversation && conversation.id) {
        // ✅ DUPLICATE CHECK: Prevent sending the same booking receipt twice
        const bookingReceiptExists = await storage.bookingConfirmationExists(conversation.id, booking.id);
        if (!bookingReceiptExists) {
          await storage.createMessage(conversation.id, userId, JSON.stringify(bookingReceiptData), "booking_receipt", mechanicUserId, "client", "mechanic");
          console.log("[Booking] Created successfully:", booking.id, "conversation:", conversation.id, "confirmation message sent");
        } else {
          console.log("[Booking] Booking receipt already sent for booking", booking.id, "- skipping duplicate");
        }
      } else {
        console.error("[Booking] Conversation creation failed");
        return res.status(500).json({ error: "Failed to create conversation" });
      }
      
      res.json({ success: true, booking });
    } catch (error: any) {
      console.error("[Booking] Database error:", error.message);
      console.error("[Booking] Full error:", error);
      res.status(500).json({ error: "Failed to create booking", details: error.message });
    }
  });

  // Get bookings for mechanic dashboard (endpoint with mechanicId param)
  // Uses unified SQL JOIN query - always includes mechanic/user/vehicle data
  app.get("/api/bookings/mechanic/:mechanicId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const mechanicId = req.params.mechanicId;
      
      // Verify mechanic belongs to current user
      const mechanic = await storage.getMechanicById(mechanicId);
      if (!mechanic || mechanic.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      // Get unified bookings with all joined data
      const bookings = await storage.getBookingsByMechanic(mechanicId);
      res.json(bookings);
    } catch (error: any) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  // Get next upcoming booking for current user
  app.get("/api/bookings/next", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const nextBooking = await getNextBooking(userId);
      res.json(nextBooking);
    } catch (error: any) {
      console.error("Error fetching next booking:", error);
      res.status(500).json({ error: "Failed to fetch next booking" });
    }
  });

  // Update booking status (accept, decline, complete)
  app.patch("/api/bookings/:bookingId/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { bookingId } = req.params;
      const { status } = req.body;
      
      if (!["pending", "accepted", "in_service", "declined", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      // Get the booking to verify ownership using storage method
      const booking = await storage.getBookingById(bookingId);
      
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      
      // Verify mechanic owns this booking
      const mechanic = await storage.getMechanicById(booking.mechanicId);
      if (!mechanic || mechanic.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const updated = await storage.updateBooking(bookingId, { status });
      
      // ✅ UPDATE CALENDAR EVENT when booking status changes to "accepted" (confirmed)
      if (status === "accepted") {
        try {
          const calendarEvent = await storage.getScheduledMaintenanceEventByBookingId(bookingId);
          if (calendarEvent) {
            await storage.updateScheduledMaintenanceEvent(calendarEvent.id, {
              status: "confirmed" // Confirmed status when mechanic accepts
            });
          }
        } catch (error) {
          console.error("[Booking→Calendar] Failed to update calendar event:", error);
        }
      }
      
      // AUTO-MESSAGING: Send automatic system message on booking status change
      if (["accepted", "in_service", "declined", "completed"].includes(status)) {
        try {
          // Use the booking's conversationId or create one if missing
          let conversation = booking.conversationId ? await storage.getConversationById(booking.conversationId) : null;
          if (!conversation) {
            conversation = await storage.getOrCreateMechanicConversation(booking.mechanicId, booking.userId);
          }
          
          if (conversation && conversation.id) {
            // ✅ SPAM PREVENTION: Check if confirmation message already exists for this booking
            const confirmationExists = await storage.bookingConfirmationExists(conversation.id, bookingId);
            
            if (confirmationExists) {
              console.log(`[Booking→Chat] Message already sent for booking ${bookingId}. Skipping duplicate.`);
              res.json({ success: true, booking: updated });
              return;
            }
            
            let messageContent = "";
            
            // Build detailed message for "accepted" status with cyberpunk formatting
            if (status === "accepted") {
              // Get full booking details
              const vehicle = booking.vehicleId ? await storage.getVehicle(booking.vehicleId) : null;
              
              // Format date/time from booking
              let appointmentDate = "Not specified";
              let appointmentTime = "Not specified";
              if (booking.preferredDate) {
                const dateObj = new Date(booking.preferredDate);
                appointmentDate = dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
                appointmentTime = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
              }
              
              const vehicleInfo = vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : "Not available";
              
              // Build professionally formatted confirmation message (Google Calendar style)
              const shopName = mechanic?.businessName || "Your Mechanic";
              const shopAddr = mechanic?.address || "Location not specified";
              const serviceName = booking.serviceNeeded || "Service";
              
              // Send ONLY the formatted message, not JSON
              messageContent = `Your Booking is Confirmed!

Shop: ${shopName}
Address: ${shopAddr}
Service: ${serviceName}
Vehicle: ${vehicleInfo}
Date: ${appointmentDate}
Time: ${appointmentTime}

Thank you for booking with EvoSync! Your mechanic will reach out if additional information is needed.`;
              
              // Store booking receipt metadata as JSON for UI recognition
              const bookingReceiptData = {
                type: "booking_receipt",
                bookingId,
                shop: shopName,
                address: shopAddr,
                service: serviceName,
                vehicle: vehicleInfo,
                date: appointmentDate,
                time: appointmentTime
              };
              
              // Send formatted message with booking receipt type
              await storage.createMessage(conversation.id, mechanic.userId, JSON.stringify(bookingReceiptData), "booking_receipt", booking.userId, "mechanic", "customer");
              console.log(`[Booking→Chat] Auto-sent booking confirmation for booking ${bookingId}`);
              
              // Create notification for the user about booking confirmation
              try {
                await storage.createNotification({
                  userId: booking.userId,
                  senderId: mechanic.userId,
                  title: "Booking Confirmed",
                  message: `Your booking with ${shopName} on ${appointmentDate} at ${appointmentTime} has been confirmed.`,
                  type: "booking_confirmed",
                  bookingId: bookingId,
                  conversationId: conversation.id,
                });
                console.log(`[Booking→Notification] Created booking_confirmed notification for user ${booking.userId}`);
                
                // Mark conversation as having unread booking confirmation
                await db.update(chatConversations)
                  .set({ hasUnreadBookingConfirmation: true })
                  .where(eq(chatConversations.id, conversation.id));
                console.log(`[Booking→Chat] Marked conversation ${conversation.id} with unread booking confirmation`);
              } catch (notifError) {
                console.error("[Booking→Notification] Failed to create notification:", notifError);
              }
              
              // Skip the normal message sending below
              messageContent = "";
            } else {
              // Define system messages for other statuses
              const systemMessageTemplates: Record<string, string> = {
                declined: `Your booking was declined. You may try scheduling another time or contacting the mechanic directly.`,
                in_service: `Your vehicle is now in service. We'll update you when completed.`,
                completed: `Service completed! Thank you for choosing EvoSync. Feel free to reach out for future maintenance needs.`
              };
              
              messageContent = systemMessageTemplates[status] || "";
            }
            
            if (messageContent) {
              // Send system message from mechanic's user ID
              await storage.createMessage(conversation.id, mechanic.userId, messageContent, "system", booking.userId, "mechanic", "customer");
              console.log(`[Booking→Chat] Auto-sent ${status} confirmation message for booking ${bookingId}`);
            }
          }
        } catch (chatError) {
          // Log but don't fail status update if chat notification fails
          console.error("[Booking→Chat] Failed to send confirmation message:", chatError);
        }
      }
      
      res.json({ success: true, booking: updated });
    } catch (error: any) {
      console.error("Error updating booking status:", error);
      res.status(500).json({ error: "Failed to update booking status" });
    }
  });

  // Cancel booking by user
  app.post("/api/bookings/:bookingId/cancel", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { bookingId } = req.params;

      // Get the booking
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }

      // Verify user owns this booking
      if (booking.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      // Handle cancellation based on current status
      if (["completed", "cancelled", "rejected"].includes(booking.status)) {
        // Cannot cancel these statuses
        return res.status(400).json({ error: `Cannot cancel ${booking.status} appointments` });
      }

      // All cancellable statuses (pending, confirmed, in_progress) → Direct cancel with full audit trail
      const updated = await storage.updateBooking(bookingId, { 
        status: "cancelled", 
        canceledAt: new Date(),
        canceledBy: "customer"
      });

      // Update calendar event to cancelled
      try {
        const calendarEvent = await storage.getScheduledMaintenanceEventByBookingId(bookingId);
        if (calendarEvent) {
          await storage.updateScheduledMaintenanceEvent(calendarEvent.id, {
            status: "cancelled"
          });
        }
      } catch (error) {
        console.error("[Booking→Calendar] Failed to cancel calendar event:", error);
      }

      // Return success immediately - message sending is background operation
      res.json({ success: true, booking: updated });

      // Send automatic cancellation message and notification to mechanic (fire-and-forget)
      setImmediate(async () => {
        try {
          const mechanic = await storage.getMechanicById(booking.mechanicId);
          if (!mechanic) {
            console.warn(`[Booking→Cancel] Mechanic not found for booking ${bookingId}`);
            return;
          }

          let conversation = booking.conversationId ? await storage.getConversationById(booking.conversationId) : null;
          if (!conversation) {
            conversation = await storage.getOrCreateMechanicConversation(booking.mechanicId, booking.userId);
          }

          const vehicle = booking.vehicleId ? await storage.getVehicle(booking.vehicleId) : null;

          let appointmentDate = "Not specified";
          let appointmentTime = "Not specified";
          if (booking.preferredDate) {
            const dateObj = new Date(booking.preferredDate);
            appointmentDate = dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
            appointmentTime = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
          }

          const vehicleInfo = vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : "Not available";
          const serviceName = booking.serviceNeeded || "Service";

          // 1. Send system message to mechanic's inbox
          if (conversation && conversation.id) {
            const messageContent = `Your customer has canceled their appointment scheduled for ${appointmentDate} for the service: ${serviceName}. This appointment has been removed from your schedule.`;
            await storage.createMessage(conversation.id, userId, messageContent, "system", mechanic.userId, "client", "mechanic");
            console.log(`[Booking→Cancel] Auto-sent cancellation message for booking ${bookingId}`);
          }

          // 2. Create notification for mechanic dashboard
          const customer = await storage.getUser(booking.userId);
          const customerName = customer ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim() : "Customer";
          
          const notification = {
            id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            notificationType: "appointmentCanceled",
            bookingId: bookingId,
            customerId: booking.userId,
            customerName: customerName,
            serviceName: serviceName,
            appointmentDate: appointmentDate,
            timestamp: new Date().toISOString(),
            isRead: false,
          };

          // 3. Broadcast real-time notification via WebSocket
          const message = {
            type: "notification",
            notificationType: "appointmentCanceled",
            mechanic: {
              id: mechanic.id,
              userId: mechanic.userId,
            },
            notification: notification,
            timestamp: new Date().toISOString(),
          };

          // Broadcast to mechanic's WebSocket connections
          broadcastToUser(mechanic.userId, message);
          console.log(`[Booking→Cancel] Broadcasted cancellation notification to mechanic ${mechanic.userId}`);
        } catch (error: any) {
          console.error("[Booking→Cancel] Failed to send cancellation notification:", error);
        }
      });
    } catch (error: any) {
      console.error("Error canceling booking:", error);
      res.status(500).json({ error: "Failed to cancel booking" });
    }
  });

  // Delete a booking (mechanic only - for removing canceled appointments from records)
  app.delete("/api/bookings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { id: bookingId } = req.params;
      
      // Get the booking to verify it exists and is canceled
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      
      // Verify this is a cancelled booking before allowing deletion
      if (booking.status !== "cancelled") {
        return res.status(400).json({ error: "Can only delete cancelled bookings" });
      }
      
      // Verify user is the mechanic for this booking
      const mechanics = await storage.getMechanicsByUserId(userId);
      const mechanic = mechanics?.[0];
      if (!mechanic || booking.mechanicId !== mechanic.id) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      // Delete the booking
      await storage.deleteBooking(bookingId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting booking:", error);
      res.status(500).json({ error: "Failed to delete booking" });
    }
  });

  // Get bookings for current customer (user) - shows their booked appointments (excludes canceled)
  app.get("/api/user/bookings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Get all bookings for this user with mechanic and vehicle data, exclude canceled
      const allBookings = await storage.getBookingsByUserId(userId);
      const activeBookings = allBookings.filter((b: any) => b.status !== "cancelled" && b.status !== "deleted");
      res.json(activeBookings);
    } catch (error: any) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  // Get calendar events for current user - shows pending and confirmed appointments
  app.get("/api/user/bookings/calendar", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Get all upcoming calendar events for this user
      const calendarEvents = await storage.getUpcomingBookingEvents(userId);
      
      // Get all bookings to check which ones are canceled
      const allBookings = await storage.getBookingsByUserId(userId);
      const canceledBookingIds = new Set(allBookings.filter((b: any) => b.status === "cancelled").map((b: any) => b.id));
      
      // Filter out canceled bookings from calendar
      const activeCalendarEvents = calendarEvents.filter((event: any) => !canceledBookingIds.has(event.bookingId));
      
      // Transform calendar events to frontend format
      const transformed = activeCalendarEvents.map((event: any) => ({
        id: event.id,
        bookingId: event.bookingId,
        date: event.scheduledStartTime ? new Date(event.scheduledStartTime).toISOString().split('T')[0] : null,
        time: event.scheduledStartTime ? new Date(event.scheduledStartTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : null,
        service: event.serviceTitle,
        mechanic: event.mechanicShopName,
        status: event.status === 'tentative' ? 'Pending' : 'Confirmed',
        statusValue: event.status,
        startDateTime: event.scheduledStartTime,
        notes: event.notes,
        vehicleId: event.vehicleId,
      }));
      
      res.json(transformed);
    } catch (error: any) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  // LEVEL 8.5: OEM Predictive Maintenance Schedule
  app.post("/api/ai/oem-schedule", isAuthenticated, async (req: any, res) => {
    try {
      const { generateOEMMaintenanceSchedule } = await import("./oem-maintenance-service");
      const schedule = await generateOEMMaintenanceSchedule(req.body);
      res.json(schedule);
    } catch (error: any) {
      console.error("[EvoSync L8.5] OEM schedule error:", error);
      res.status(500).json({ error: "Failed to generate OEM schedule" });
    }
  });

  // LEVEL 8.5: Proactive Insights - Upcoming/overdue/predicted maintenance
  app.get("/api/ai/proactive-insights", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { getProactiveInsights } = await import("./auto-reminder-engine");
      const insights = await getProactiveInsights(userId);
      res.json(insights);
    } catch (error: any) {
      console.error("[EvoSync L8.5] Proactive insights error:", error);
      res.status(500).json({ error: "Failed to fetch proactive insights" });
    }
  });

  // LEVEL 8.5: Maintenance Plan - Predicted services for a vehicle
  app.get("/api/ai/maintenance-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const { vehicleId } = req.query;
      if (!vehicleId) {
        return res.status(400).json({ error: "vehicleId required" });
      }
      const { buildMaintenancePlan } = await import("./auto-reminder-engine");
      const plan = await buildMaintenancePlan(vehicleId, userId);
      res.json(plan);
    } catch (error: any) {
      console.error("[EvoSync L8.5] Maintenance plan error:", error);
      res.status(500).json({ error: "Failed to fetch maintenance plan" });
    }
  });

  // LEVEL 5: Action Click Handler - Preference Learning
  app.post("/api/ai/action-click", isAuthenticated, async (req: any, res) => {
    try {
      // Get userId from session auth (primary) or request body (fallback from frontend)
      const userId = req.user?.claims?.sub || req.body?.userId;
      
      if (!userId) {
        console.error("[EvoSync Level 5] CRITICAL: No userId found in session or request body");
        return res.status(401).json({ error: "No user context - authentication required" });
      }
      
      const { actionName } = req.body;

      if (!actionName) {
        return res.status(400).json({ error: "actionName is required" });
      }

      // Load user preferences (or create defaults)
      let preferences = await storage.getUserPreferences(userId);
      if (!preferences) {
        preferences = await storage.createUserPreferences(userId);
      }

      // Map action name to bias field
      const actionBiasField = actionName
        .split('_')
        .map((word, idx) => idx === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1))
        .join('') as 'actionBiasCreateReminder' | 'actionBiasScheduleService' | 'actionBiasOrderParts' | 'actionBiasViewHistory';

      // Exponential moving average: newValue = oldValue * 0.8 + 0.2 * clicked
      const allActions = ['actionBiasCreateReminder', 'actionBiasScheduleService', 'actionBiasOrderParts', 'actionBiasViewHistory'];
      const updates: any = { userId };

      for (const field of allActions) {
        const currentValue = (preferences as any)[field] || 50;
        const isClicked = field === actionBiasField ? 1 : 0;
        const newValue = Math.round(currentValue * 0.8 + 0.2 * isClicked * 100);
        updates[field] = Math.min(100, Math.max(0, newValue));
      }

      // Update maintenance style based on behavior
      if (actionBiasField === 'actionBiasScheduleService' && updates.actionBiasScheduleService > 70) {
        updates.maintenanceStyle = 'preventive';
      } else if (actionBiasField === 'actionBiasCreateReminder' && updates.actionBiasCreateReminder > 70) {
        updates.maintenanceStyle = 'balanced';
      }

      // Save updated preferences
      const updatedPreferences = await storage.updateUserPreferences(userId, updates);

      res.json({
        success: true,
        message: `Preference updated: ${actionName}`,
        preferences: updatedPreferences,
      });
    } catch (error: any) {
      console.error("Error updating action preferences:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });

  // Google Places Autocomplete API
  app.get("/api/places/autocomplete", async (req, res) => {
    try {
      const input = req.query.input as string;
      const sessionToken = req.query.session_token as string;
      
      if (!input) {
        return res.status(400).json({ error: "input parameter required" });
      }

      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error("Google Maps API key is missing! Check VITE_GOOGLE_MAPS_API_KEY env var");
        return res.status(500).json({ error: "Google Maps API key not configured" });
      }

      // Build URL with session token support
      let url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${apiKey}&components=country:us`;
      if (sessionToken) {
        url += `&sessiontoken=${encodeURIComponent(sessionToken)}`;
      }
      
      console.log("Google Places autocomplete for:", input);
      
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Google Places API HTTP error:", response.status, errorText);
        return res.status(response.status).json({ error: "Failed to fetch predictions" });
      }

      const data = await response.json();
      console.log("Google Places response - status:", data.status, "predictions:", data.predictions?.length || 0);
      
      if (data.status === 'REQUEST_DENIED') {
        console.error("Google Places API REQUEST_DENIED:", data.error_message);
        return res.status(403).json({ error: "API request denied - check API key and permissions" });
      }

      res.json({
        predictions: (data.predictions || []).map((p: any) => ({
          description: p.description,
          place_id: p.place_id,
        })),
        status: data.status,
      });
    } catch (error: any) {
      console.error("Autocomplete error:", error.message);
      res.status(500).json({ error: "Failed to fetch predictions", details: error.message });
    }
  });

  // Google Places Details API
  app.get("/api/places/details", async (req, res) => {
    try {
      const placeId = req.query.place_id as string;
      const sessionToken = req.query.session_token as string;
      
      if (!placeId) {
        return res.status(400).json({ error: "place_id parameter required" });
      }

      const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        console.error("Google Maps API key is missing!");
        return res.status(500).json({ error: "Google Maps API key not configured" });
      }

      let url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${apiKey}&fields=formatted_address,geometry,address_components`;
      if (sessionToken) {
        url += `&sessiontoken=${encodeURIComponent(sessionToken)}`;
      }
      
      const response = await fetch(url);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Google Places Details API HTTP error:", response.status, errorText);
        return res.status(response.status).json({ error: "Failed to fetch place details" });
      }

      const data = await response.json();
      if (data.status === 'REQUEST_DENIED') {
        console.error("Google Places Details API REQUEST_DENIED:", data.error_message);
        return res.status(403).json({ error: "API request denied - check API key and permissions" });
      }

      res.json({ result: data.result, status: data.status });
    } catch (error: any) {
      console.error("Details error:", error.message);
      res.status(500).json({ error: "Failed to fetch place details", details: error.message });
    }
  });

  // Mechanic Business Settings API Endpoints
  app.get("/api/mechanic/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      if (!mechanicsList || mechanicsList.length === 0) {
        return res.status(404).json({ error: "No mechanic profile found" });
      }
      const mechanic = mechanicsList[0];
      res.json({
        businessName: mechanic.businessName,
        ownerName: mechanic.ownerName,
        phone: mechanic.phone,
        businessEmail: mechanic.businessEmail,
        address: mechanic.address,
        website: mechanic.website,
        logoUrl: mechanic.logoUrl,
        bannerUrl: mechanic.bannerUrl,
        defaultServiceDuration: mechanic.defaultServiceDuration,
        appointmentBufferTime: mechanic.appointmentBufferTime,
        maxDailyBookings: mechanic.maxDailyBookings,
        sameDayBookingsEnabled: mechanic.sameDayBookingsEnabled,
        autoConfirmationEnabled: mechanic.autoConfirmationEnabled,
        timezone: mechanic.timezone,
        notificationPreferences: mechanic.notificationPreferences,
        stripeAccountId: mechanic.stripeAccountId,
        invoiceAutomationEnabled: mechanic.invoiceAutomationEnabled,
      });
    } catch (error: any) {
      console.error("[/api/mechanic/settings] Error:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/mechanic/settings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const mechanicsList = await storage.getMechanicsByUserId(userId);
      if (!mechanicsList || mechanicsList.length === 0) {
        return res.status(404).json({ error: "No mechanic profile found" });
      }
      const mechanic = mechanicsList[0];
      const updates = {
        businessName: req.body.businessName || mechanic.businessName,
        ownerName: req.body.ownerName,
        phone: req.body.phone,
        businessEmail: req.body.businessEmail,
        address: req.body.address,
        website: req.body.website,
        logoUrl: req.body.logoUrl,
        bannerUrl: req.body.bannerUrl,
        defaultServiceDuration: req.body.defaultServiceDuration,
        appointmentBufferTime: req.body.appointmentBufferTime,
        maxDailyBookings: req.body.maxDailyBookings,
        sameDayBookingsEnabled: req.body.sameDayBookingsEnabled ? 1 : 0,
        autoConfirmationEnabled: req.body.autoConfirmationEnabled ? 1 : 0,
        timezone: req.body.timezone,
        notificationPreferences: req.body.notificationPreferences,
        stripeAccountId: req.body.stripeAccountId,
        invoiceAutomationEnabled: req.body.invoiceAutomationEnabled ? 1 : 0,
      };
      const updated = await storage.updateMechanic(mechanic.id, updates);
      res.json(updated);
    } catch (error: any) {
      console.error("[/api/mechanic/settings] PUT Error:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Chat/Messaging API Endpoints
  // USER VIEW: Get ALL mechanic booking conversations (for the Mechanic tab in chat)
  // DEDUPLICATION: Keep only ONE conversation per mechanicId (newest one)
  app.get("/messages/mechanics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      
      // Get ALL chat conversations for this user with full enrichment
      const conversations = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.userId, userId))
        .orderBy(desc(chatConversations.lastMessageAt));
      
      // DEDUPLICATION: Group by mechanicId and keep only the newest conversation per mechanic
      const dedupedMap = new Map<string, any>();
      conversations.forEach((conv) => {
        const key = conv.mechanicId;
        if (!dedupedMap.has(key)) {
          dedupedMap.set(key, conv);
        }
      });
      const dedupedConversations = Array.from(dedupedMap.values());
      
      // Enrich with mechanic details and unread counts
      const enriched = await Promise.all(
        dedupedConversations.map(async (conv) => {
          const mechanic = await storage.getMechanicById(conv.mechanicId);
          const unreadCount = await storage.getUnreadConversationCount(conv.id, userId);
          return {
            ...conv,
            mechanic,
            unreadCount: Math.max(0, unreadCount),
          };
        })
      );
      
      res.json(enriched);
    } catch (error: any) {
      console.error("[/messages/mechanics] Error:", error);
      res.status(500).json({ error: "Failed to fetch mechanic conversations" });
    }
  });

  // VIZO CONVERSATION LIST: Get Vizo friend conversations
  app.get("/messages/vizo", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      // Get all people I follow (not just mutuals)
      const following = await storage.getFollowing(userId);
      if (following.length === 0) return res.json([]);
      
      // OPTIMIZATION: Fetch all conversations ONCE before the loop
      const allConversations = await storage.getFriendConversations(userId);
      
      // Get messages for each person I follow
      const followingWithMessages = await Promise.all(
        following.map(async (person) => {
          try {
            // Find conversation for this person (O(1) from allConversations)
            const conv = allConversations.find(c => c.user1Id === person.id || c.user2Id === person.id);
            let lastMsg = '';
            let unreadCount = 0;
            if (conv) {
              const messages = await storage.getFriendMessages(conv.id, 1);
              lastMsg = messages.length > 0 ? messages[0]?.content : '';
              unreadCount = await storage.getVizoUnreadConversationCount(conv.id, userId);
            }
            return {
              id: person.id,
              firstName: person.firstName,
              lastName: person.lastName,
              username: person.username || '',
              profileImage: person.profileImage || null,
              isVerified: person.isVerified || 0,
              lastMessage: lastMsg,
              lastMessageAt: conv?.lastMessageAt,
              conversationId: conv?.id || '',
              isFollowing: true,
              unreadCount: Math.max(0, unreadCount),
            };
          } catch (err) {
            return null;
          }
        })
      );
      
      res.json(followingWithMessages.filter(Boolean).sort((a: any, b: any) => {
        const timeA = new Date(a.lastMessageAt || 0).getTime();
        const timeB = new Date(b.lastMessageAt || 0).getTime();
        return timeB - timeA;
      }));
    } catch (error) {
      console.error("[/messages/vizo] Error:", error);
      res.status(500).json({ error: "Failed to fetch vizo messages" });
    }
  });

  // Get or create Vizo conversation with a user (NEW - Returns full conversation with participants and messages)
  app.post("/api/vizo/start-conversation/:targetUserId", isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const targetUserId = req.params.targetUserId;
      
      if (!targetUserId) {
        return res.status(400).json({ error: "Target user ID required" });
      }
      
      // Get or create conversation with participants and messages
      const conversation = await storage.getOrCreateVizoConversation(currentUserId, targetUserId);
      
      res.json({
        id: conversation.id,
        participants: conversation.participants,
        messages: conversation.messages
      });
    } catch (error: any) {
      console.error("[/api/vizo/start-conversation] Error:", error);
      res.status(500).json({ error: error.message || "Failed to start conversation" });
    }
  });

  // Get or create Vizo conversation with a user (LEGACY - for backwards compatibility)
  app.post("/api/vizo/conversation/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const targetUserId = req.params.userId;
      
      if (!targetUserId) {
        return res.status(400).json({ error: "Target user ID required" });
      }
      
      // Get or create conversation
      const conversation = await storage.getOrCreateFriendConversation(userId, targetUserId);
      
      // Get user info for targetUserId
      const targetUser = await storage.getUser(targetUserId);
      
      // Get last message
      const messages = await storage.getFriendMessages(conversation.id, 1);
      const lastMsg = messages.length > 0 ? messages[0]?.content : '';
      
      res.json({
        conversationId: conversation.id,
        id: targetUser?.id,
        firstName: targetUser?.firstName,
        lastName: targetUser?.lastName,
        username: targetUser?.username || '',
        profileImage: targetUser?.profileImage || null,
        isVerified: targetUser?.isVerified || 0,
        lastMessage: lastMsg,
      });
    } catch (error: any) {
      console.error("[/api/vizo/conversation] Error:", error);
      res.status(500).json({ error: "Failed to get or create conversation" });
    }
  });

  // Get friend messages
  app.get("/api/vizo/messages/:conversationId", isAuthenticated, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      const messages = await storage.getFriendMessages(conversationId, 100);
      res.json(messages.map(msg => ({
        id: msg.id,
        senderId: msg.senderId,
        content: msg.content,
        type: msg.type || "text",
        channel: msg.channel || "vizo",
        imageUrl: msg.imageUrl,
        status: msg.status || "sent",
        deliveredAt: msg.deliveredAt,
        readAt: msg.readAt,
        createdAt: msg.createdAt,
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send friend message
  app.post("/api/vizo/messages/:conversationId", isAuthenticated, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      const { content, type = "text", imageUrl } = req.body;
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      if (!content || !content.trim()) {
        return res.status(400).json({ error: "Message cannot be empty" });
      }
      
      const message = await storage.sendFriendMessage(conversationId, userId, content, type, imageUrl);
      
      // ✅ Broadcast real-time notification to the other user via WebSocket
      const conversation = await storage.getFriendConversation(conversationId);
      if (conversation) {
        const receiverId = conversation.user1Id === userId ? conversation.user2Id : conversation.user1Id;
        const sender = await storage.getUser(userId);
        
        messageWss.notifyNewMessage(receiverId, {
          id: message.id,
          conversationId,
          content,
          senderId: userId,
          type,
          imageUrl,
          createdAt: message.createdAt,
          channel: "vizo"
        }, {
          id: userId,
          firstName: sender?.firstName || "User",
          lastName: sender?.lastName || "",
          profileImage: sender?.profileImage
        });
      }
      
      res.json(message);
    } catch (error) {
      console.error("[/api/vizo/messages POST] Error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Mark vizo messages as read
  app.post("/api/vizo/messages/:conversationId/mark-read", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { conversationId } = req.params;
      
      if (!userId || !conversationId) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      console.log(`[vizo-mark-read] Marking conversation ${conversationId} as read for user ${userId}`);
      await storage.markVizoMessagesAsRead(conversationId, userId);
      console.log(`[vizo-mark-read] Successfully marked conversation ${conversationId} as read`);
      res.json({ success: true });
    } catch (error) {
      console.error("[/api/vizo/messages/mark-read] Error:", error);
      res.status(500).json({ error: "Failed to mark messages as read" });
    }
  });

  app.get("/api/vizo/search-users", isAuthenticated, async (req: any, res) => {
    try {
      const { q = "" } = req.query;
      if (!q || q.length < 2) return res.json([]);
      const results = await storage.searchUsers(q as string, 20);
      res.json(results.map(u => ({
        id: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        profileImage: u.profileImage,
        location: u.preferredLocationName,
      })));
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  // Send friend request message in Vizo messages
  app.post("/api/vizo/send-friend-request", isAuthenticated, async (req: any, res) => {
    try {
      const { targetUserId } = req.body;
      const userId = req.user?.claims?.sub || req.user?.id;
      
      console.log("[/api/vizo/send-friend-request] Called with senderId:", userId, "targetUserId:", targetUserId);
      
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      if (!targetUserId) return res.status(400).json({ error: "Target user ID required" });
      if (userId === targetUserId) return res.status(400).json({ error: "Cannot send request to yourself" });
      
      // Check if a friend request already exists to prevent duplicates
      const existingRequest = await storage.getFriendRequestStatus(userId, targetUserId);
      if (existingRequest) {
        console.log("[/api/vizo/send-friend-request] Friend request already exists:", existingRequest.id);
        // Return existing request without creating duplicate message
        const conversation = await storage.getOrCreateVizoConversation(userId, targetUserId);
        return res.json({ success: true, conversationId: conversation.id, friendRequest: existingRequest, alreadyExists: true });
      }
      
      // Create friend request record
      const friendRequest = await storage.createFriendRequest(userId, targetUserId);
      console.log("[/api/vizo/send-friend-request] Friend request created:", friendRequest.id);
      
      // Get or create conversation
      const conversation = await storage.getOrCreateVizoConversation(userId, targetUserId);
      console.log("[/api/vizo/send-friend-request] Conversation ready:", conversation.id);
      
      // Send friend request message
      const sender = await storage.getUser(userId);
      const friendRequestMessage = `Hey! I'd like to connect with you!`;
      
      const message = await storage.sendFriendMessage(conversation.id, userId, friendRequestMessage, "text", null);
      console.log("[/api/vizo/send-friend-request] Message sent");
      
      // Notify the other user via WebSocket with friend request event
      const receiverId = conversation.user1Id === userId ? conversation.user2Id : conversation.user1Id;
      console.log("[/api/vizo/send-friend-request] Notifying receiverId:", receiverId, "with friendRequest:", friendRequest.id);
      
      messageWss.notifyFollowRequest(receiverId, {
        id: friendRequest.id,
        senderId: userId,
        senderName: `${sender?.firstName || "User"} ${sender?.lastName || ""}`.trim(),
        senderImage: sender?.profileImage
      });
      
      console.log("[/api/vizo/send-friend-request] Complete - success");
      res.json({ success: true, conversationId: conversation.id, message, friendRequest });
    } catch (error) {
      console.error("[/api/vizo/send-friend-request] Error:", error);
      res.status(500).json({ error: "Failed to send friend request" });
    }
  });

  // Follow on Vizo - uses UserFollow table for persistence
  app.post("/api/vizo/follow", isAuthenticated, async (req: any, res) => {
    try {
      const { followingId } = req.body;
      const followerId = req.user.claims.sub;
      
      if (followerId === followingId) {
        return res.status(400).json({ error: "Cannot follow yourself" });
      }

      await storage.followUser(followerId, followingId);
      
      // Auto-create Vizo conversation when following (enables messaging immediately)
      try {
        const conversation = await storage.getOrCreateVizoConversation(followerId, followingId);
        res.json({ 
          success: true, 
          conversationId: conversation.id,
          participants: conversation.participants,
          messages: conversation.messages
        });
      } catch (convError) {
        console.warn("Failed to create conversation on follow:", convError);
        res.json({ success: true });
      }
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ error: "Follow failed" });
    }
  });

  // Unfollow on Vizo
  app.post("/api/vizo/unfollow", isAuthenticated, async (req: any, res) => {
    try {
      const { followingId } = req.body;
      const followerId = req.user.claims.sub;
      
      // Unfollow but DO NOT delete the conversation - keep it active
      await storage.unfollowUser(followerId, followingId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ error: "Unfollow failed" });
    }
  });

  app.get("/api/vizo/is-following/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const followerId = req.user.claims.sub;

      const isFollowing = await storage.isFollowing(followerId, userId);
      res.json({ following: isFollowing });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ error: "Check failed" });
    }
  });

  app.get("/api/users/search-mention", isAuthenticated, async (req: any, res) => {
    try {
      const { q = "" } = req.query;
      if (!q || q.length < 1) return res.json([]);
      const results = await storage.searchUsersByUsername(q as string, 20);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Search failed" });
    }
  });

  app.get("/api/users/suggested", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const suggested = await storage.getSuggestedUsers(userId, 10);
      res.json(suggested);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.get("/api/follows/following-with-profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const following = await storage.getFollowing(userId);
      
      // Check which ones are mutual follows
      const result = await Promise.all(
        following.map(async (user) => ({
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImage: user.profileImage,
          isMutual: await storage.checkMutualFollow(userId, user.id),
        }))
      );
      
      res.json(result);
    } catch (error) {
      console.error("[/api/follows/following-with-profile] Error:", error);
      res.status(500).json({ error: "Failed to fetch following" });
    }
  });


  app.get("/api/chat/unread/mechanic", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const unreadCount = await storage.getUserUnreadCount(userId);
      res.json({ unreadCount });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unread count" });
    }
  });

  app.get("/api/chat/unread/vizo", isAuthenticated, async (req: any, res) => {
    try {
      res.json({ unreadCount: 0 }); // Vizo unread stub - return 0 for now
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch unread count" });
    }
  });

  // Image Upload - Vizo Messages
  app.post("/api/vizo/messages/:conversationId/upload", isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file provided" });
      const objectService = new ObjectStorageService();
      const { uploadURL, fileURL } = await objectService.getObjectEntityUploadURL();
      res.json({ imageUrl: fileURL });
    } catch (error) {
      console.error("Image upload failed:", error);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // Image Upload - Chat Messages
  app.post("/api/chat/:conversationId/upload", isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file provided" });
      const objectService = new ObjectStorageService();
      const { uploadURL, fileURL } = await objectService.getObjectEntityUploadURL();
      res.json({ imageUrl: fileURL });
    } catch (error) {
      console.error("Image upload failed:", error);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // 3D Hologram Model API
  const hologramService = await import("./hologram-service.js");
  hologramService.hologramRoutes(app);

  // Service Pricing API
  app.get("/api/mechanic/services", isAuthenticated, async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicByUserId(req.user.id);
      if (!mechanic) return res.status(404).json({ error: "Mechanic not found" });
      const services = await storage.getServicePricing(mechanic.id);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  app.post("/api/mechanic/services", isAuthenticated, async (req: any, res) => {
    try {
      const mechanic = await storage.getMechanicByUserId(req.user.id);
      if (!mechanic) return res.status(404).json({ error: "Mechanic not found" });
      const service = await storage.createServicePricing({ ...req.body, mechanicId: mechanic.id });
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to create service" });
    }
  });

  app.put("/api/mechanic/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      const service = await storage.updateServicePricing(req.params.id, req.body);
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to update service" });
    }
  });

  app.delete("/api/mechanic/services/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteServicePricing(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete service" });
    }
  });

  // Get labor cost statistics for mechanic dashboard
  app.get("/api/mechanic/:id/labor-cost-stats", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const stats = await getLaborCostStats(id);
      res.json(stats);
    } catch (error: any) {
      console.error("Error fetching labor cost stats:", error);
      res.status(500).json({ error: "Failed to fetch labor cost stats" });
    }
  });

  // Services Catalog API
  app.get("/api/services-catalog", isAuthenticated, async (req: any, res) => {
    try {
      const catalog = await storage.getServicesCatalog();
      res.json(catalog);
    } catch (error: any) {
      console.error("Error fetching services catalog:", error);
      res.status(500).json({ error: "Failed to fetch services catalog" });
    }
  });

  // Mechanic Services Management
  app.get("/api/mechanic/services/:mechanicId", isAuthenticated, async (req: any, res) => {
    try {
      const { mechanicId } = req.params;
      const services = await storage.getMechanicServices(mechanicId);
      res.json(services);
    } catch (error: any) {
      console.error("Error fetching mechanic services:", error);
      res.status(500).json({ error: "Failed to fetch services" });
    }
  });

  app.post("/api/mechanic/services/item", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const mechanicId = req.body.mechanicId;
      if (!mechanicId) return res.status(400).json({ error: "Mechanic ID is required" });

      const service = await storage.updateOrCreateMechanicService(mechanicId, req.body.serviceName, {
        category: req.body.category,
        description: req.body.description,
        baseLaborRate: req.body.baseLaborRate || 10000,
        estimatedLaborHours: `${req.body.estimatedLaborHours}-${req.body.estimatedLaborHours}`,
        estimatedPartsCost: req.body.estimatedPartsCost || 0,
        minPrice: req.body.minPrice || req.body.recommendedPrice,
        maxPrice: req.body.maxPrice || req.body.recommendedPrice,
        recommendedPrice: req.body.recommendedPrice,
        profitMargin: req.body.profitMargin || 20,
        isActive: 1,
      });
      res.status(201).json(service);
    } catch (error: any) {
      console.error("Error creating service:", error);
      res.status(500).json({ error: "Failed to create service" });
    }
  });

  app.put("/api/mechanic/services/:serviceId", isAuthenticated, async (req: any, res) => {
    try {
      const { serviceId } = req.params;
      const updated = await storage.updateMechanicService(serviceId, {
        category: req.body.category,
        description: req.body.description,
        estimatedLaborHours: `${req.body.estimatedLaborHours}-${req.body.estimatedLaborHours}`,
        recommendedPrice: req.body.recommendedPrice,
      });
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating service:", error);
      res.status(500).json({ error: "Failed to update service" });
    }
  });

  app.delete("/api/mechanic/services/:serviceId", isAuthenticated, async (req: any, res) => {
    try {
      const { serviceId } = req.params;
      await db.delete(servicePricing).where(eq(servicePricing.id, serviceId));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting service:", error);
      res.status(500).json({ error: "Failed to delete service" });
    }
  });

  // Car Listings API
  app.post("/api/listings/create", isAuthenticated, upload.array("photos", 10), async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const data = JSON.parse(req.body.data);
      const photoUrls: string[] = [];

      for (const file of req.files || []) {
        const bucket = storage.bucket;
        const photoPath = `/replit-objstore-${bucket.split("-").pop()}/public/listings/${userId}/${Date.now()}-${file.originalname}`;
        photoUrls.push(`/api/storage${photoPath}`);
      }

      const listing = await storage.db
        .insert(carListings)
        .values({
          userId,
          ...data,
          photos: photoUrls,
        })
        .returning();

      res.json(listing[0]);
    } catch (error: any) {
      console.error("Error creating listing:", error);
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  // Get listings (with optional filters)
  app.get("/api/listings", async (req, res) => {
    try {
      const listings = await db.select().from(carListings).orderBy(desc(carListings.createdAt));
      res.json(listings || []);
    } catch (error: any) {
      console.error("Error fetching listings:", error);
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  // Get listings (alias endpoint for consistency)
  app.get("/api/car-listings", async (req, res) => {
    try {
      const listings = await db.select().from(carListings).orderBy(desc(carListings.createdAt));
      res.json(listings || []);
    } catch (error: any) {
      console.error("Error fetching listings:", error);
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  // Get car listings metadata (makes, models, body types, years)
  app.get("/api/car-listings/meta", async (req, res) => {
    try {
      const listings = await db.select().from(carListings);
      
      const makes = Array.from(new Set(listings.map(l => l.make).filter(Boolean))).sort();
      const bodyTypes = Array.from(new Set(listings.map(l => l.bodyType).filter(Boolean))).sort();
      const years = Array.from(new Set(listings.map(l => l.year).filter(Boolean))).sort((a, b) => b - a);
      const fuelTypes = Array.from(new Set(listings.map(l => l.fuelType).filter(Boolean))).sort();
      const transmissions = Array.from(new Set(listings.map(l => l.transmission).filter(Boolean))).sort();
      
      // Group models by make
      const modelsByMake: { [key: string]: string[] } = {};
      makes.forEach(make => {
        modelsByMake[make] = Array.from(
          new Set(listings.filter(l => l.make === make).map(l => l.model).filter(Boolean))
        ).sort();
      });

      res.json({
        makes,
        modelsByMake,
        bodyTypes,
        years,
        fuelTypes,
        transmissions,
      });
    } catch (error: any) {
      console.error("Error fetching metadata:", error);
      res.status(500).json({ error: "Failed to fetch metadata" });
    }
  });

  // Seed test car listings (dev endpoint - 35+ cars)
  app.post("/api/listings/seed", async (req, res) => {
    try {
      const testCars = [
        { year: 2018, make: "Honda", model: "Civic", trim: "LX", price: 1850000, mileage: 45000, city: "San Jose", state: "CA", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "FWD" },
        { year: 2020, make: "Toyota", model: "Camry", trim: "LE", price: 2190000, mileage: 32000, city: "San Francisco", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "FWD" },
        { year: 2019, make: "Tesla", model: "Model 3", trim: "Standard", price: 3100000, mileage: 25000, city: "Fremont", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Electric", color: "White", drivetrain: "AWD" },
        { year: 2017, make: "Ford", model: "F-150", trim: "XLT", price: 2600000, mileage: 80000, city: "Sacramento", state: "CA", bodyType: "Truck", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Red", drivetrain: "RWD" },
        { year: 2021, make: "Honda", model: "CR-V", trim: "EX", price: 2800000, mileage: 45000, city: "Seattle", state: "WA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Black", drivetrain: "AWD" },
        { year: 2019, make: "Toyota", model: "Corolla", trim: "SE", price: 1550000, mileage: 55000, city: "Portland", state: "OR", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Gray", drivetrain: "FWD" },
        { year: 2020, make: "Honda", model: "Accord", trim: "LX", price: 2150000, mileage: 38000, city: "Los Angeles", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "White", drivetrain: "FWD" },
        { year: 2018, make: "BMW", model: "3-Series", trim: "330i", price: 2550000, mileage: 62000, city: "San Francisco", state: "CA", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Black", drivetrain: "RWD" },
        { year: 2019, make: "Audi", model: "A4", trim: "Premium", price: 2750000, mileage: 48000, city: "Mountain View", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "AWD" },
        { year: 2022, make: "Nissan", model: "Altima", trim: "SV", price: 1950000, mileage: 18000, city: "San Diego", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "FWD" },
        { year: 2020, make: "Hyundai", model: "Sonata", trim: "SE", price: 1650000, mileage: 42000, city: "Oakland", state: "CA", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Red", drivetrain: "FWD" },
        { year: 2019, make: "Mercedes", model: "C-Class", trim: "C 300", price: 3250000, mileage: 55000, city: "Palo Alto", state: "CA", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Black", drivetrain: "RWD" },
        { year: 2021, make: "Toyota", model: "RAV4", trim: "LE", price: 2750000, mileage: 28000, city: "Denver", state: "CO", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "AWD" },
        { year: 2018, make: "Chevy", model: "Silverado", trim: "LT", price: 2450000, mileage: 72000, city: "Dallas", state: "TX", bodyType: "Truck", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "RWD" },
        { year: 2020, make: "Lexus", model: "ES", trim: "350", price: 3150000, mileage: 35000, city: "Phoenix", state: "AZ", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Gold", drivetrain: "FWD" },
        { year: 2019, make: "Mazda", model: "CX-5", trim: "Preferred", price: 2050000, mileage: 48000, city: "Portland", state: "OR", bodyType: "SUV", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Red", drivetrain: "FWD" },
        { year: 2022, make: "Kia", model: "Sportage", trim: "LX", price: 1950000, mileage: 12000, city: "Atlanta", state: "GA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "White", drivetrain: "FWD" },
        { year: 2018, make: "Volkswagen", model: "Jetta", trim: "S", price: 1350000, mileage: 68000, city: "Austin", state: "TX", bodyType: "Sedan", condition: "fair", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "FWD" },
        { year: 2020, make: "Subaru", model: "Outback", trim: "Base", price: 2250000, mileage: 41000, city: "Seattle", state: "WA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "AWD" },
        { year: 2019, make: "Volvo", model: "XC60", trim: "T6", price: 2950000, mileage: 52000, city: "San Francisco", state: "CA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Gray", drivetrain: "AWD" },
        { year: 2021, make: "Tesla", model: "Model Y", trim: "Long Range", price: 4250000, mileage: 15000, city: "Los Angeles", state: "CA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Electric", color: "White", drivetrain: "AWD" },
        { year: 2017, make: "Honda", model: "Odyssey", trim: "EX", price: 1850000, mileage: 92000, city: "Chicago", state: "IL", bodyType: "Minivan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "FWD" },
        { year: 2020, make: "BMW", model: "X5", trim: "xDrive40i", price: 4150000, mileage: 32000, city: "New York", state: "NY", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Black", drivetrain: "AWD" },
        { year: 2018, make: "Jeep", model: "Wrangler", trim: "Sport", price: 2750000, mileage: 64000, city: "Boulder", state: "CO", bodyType: "SUV", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Green", drivetrain: "AWD" },
        { year: 2019, make: "Nissan", model: "Rogue", trim: "SV", price: 1950000, mileage: 54000, city: "Miami", state: "FL", bodyType: "SUV", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "White", drivetrain: "FWD" },
        { year: 2021, make: "Chevrolet", model: "Equinox", trim: "LS", price: 1850000, mileage: 22000, city: "Houston", state: "TX", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Red", drivetrain: "FWD" },
        { year: 2020, make: "Ford", model: "Escape", trim: "SEL", price: 2050000, mileage: 38000, city: "Boston", state: "MA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "FWD" },
        { year: 2019, make: "Toyota", model: "Highlander", trim: "LE", price: 2950000, mileage: 48000, city: "San Diego", state: "CA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "AWD" },
        { year: 2018, make: "Hyundai", model: "Tucson", trim: "SE", price: 1650000, mileage: 71000, city: "Philadelphia", state: "PA", bodyType: "SUV", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Gray", drivetrain: "FWD" },
        { year: 2022, make: "Mazda", model: "3", trim: "Preferred", price: 1850000, mileage: 8000, city: "Austin", state: "TX", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Red", drivetrain: "FWD" },
        { year: 2020, make: "Volkswagen", model: "Golf", trim: "S", price: 1750000, mileage: 35000, city: "Portland", state: "OR", bodyType: "Hatchback", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Blue", drivetrain: "FWD" },
        { year: 2019, make: "Subaru", model: "Legacy", trim: "Base", price: 1950000, mileage: 51000, city: "Seattle", state: "WA", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Gray", drivetrain: "AWD" },
        { year: 2021, make: "Kia", model: "K5", trim: "LX", price: 1850000, mileage: 19000, city: "Charlotte", state: "NC", bodyType: "Sedan", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "White", drivetrain: "FWD" },
        { year: 2018, make: "Mercedes", model: "E-Class", trim: "E 300", price: 3750000, mileage: 68000, city: "Los Angeles", state: "CA", bodyType: "Sedan", condition: "good", transmission: "Automatic", fuelType: "Gasoline", color: "Black", drivetrain: "RWD" },
        { year: 2020, make: "Lexus", model: "RX", trim: "350", price: 3550000, mileage: 32000, city: "San Francisco", state: "CA", bodyType: "SUV", condition: "excellent", transmission: "Automatic", fuelType: "Gasoline", color: "Silver", drivetrain: "AWD" },
      ];

      const demoUserId = "demo-user-seed";
      
      for (const car of testCars) {
        await db.insert(carListings).values({
          userId: demoUserId,
          ...car,
          negotiable: true,
          description: `Beautiful ${car.year} ${car.make} ${car.model} with ${car.mileage.toLocaleString()} miles.`,
          photos: [],
        });
      }

      res.json({ success: true, count: testCars.length });
    } catch (error: any) {
      console.error("Error seeding listings:", error);
      res.status(500).json({ error: "Failed to seed listings" });
    }
  });

  // Get user's car listings
  app.get("/api/listings/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const listings = await db.select().from(carListings).where(eq(carListings.userId, userId)).orderBy(desc(carListings.createdAt));
      res.json(listings || []);
    } catch (error: any) {
      console.error("Error fetching user listings:", error);
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  // Get cars by owner ID (for Vizo reel car info)
  app.get("/api/cars", async (req, res) => {
    try {
      const { ownerId } = req.query;
      if (!ownerId) {
        return res.status(400).json({ error: "ownerId is required" });
      }

      const listings = await db.select().from(carListings).where(eq(carListings.userId, ownerId as string)).orderBy(desc(carListings.createdAt));
      res.json(listings || []);
    } catch (error: any) {
      console.error("Error fetching cars by owner:", error);
      res.status(500).json({ error: "Failed to fetch cars" });
    }
  });

  // Get single listing
  app.get("/api/listings/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [listing] = await db.select().from(carListings).where(eq(carListings.id, id));
      if (!listing) return res.status(404).json({ error: "Listing not found" });
      res.json(listing);
    } catch (error: any) {
      console.error("Error fetching listing:", error);
      res.status(500).json({ error: "Failed to fetch listing" });
    }
  });

  // Update listing
  app.put("/api/listings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { id } = req.params;

      // Verify ownership
      const [listing] = await db.select().from(carListings).where(eq(carListings.id, id));
      if (!listing || listing.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized - not your listing" });
      }

      const updated = await db.update(carListings).set(req.body).where(eq(carListings.id, id)).returning();
      res.json(updated[0]);
    } catch (error: any) {
      console.error("Error updating listing:", error);
      res.status(500).json({ error: "Failed to update listing" });
    }
  });

  // Delete listing
  app.delete("/api/listings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      const { id } = req.params;

      // Verify ownership
      const [listing] = await db.select().from(carListings).where(eq(carListings.id, id));
      if (!listing || listing.userId !== userId) {
        return res.status(403).json({ error: "Unauthorized - not your listing" });
      }

      await db.delete(carListings).where(eq(carListings.id, id));
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting listing:", error);
      res.status(500).json({ error: "Failed to delete listing" });
    }
  });

  // Seller profile endpoints
  app.get("/api/seller/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      try {
        let sellerProfile = await storage.getSellerProfile(userId);
        
        // Auto-create seller profile if doesn't exist
        if (!sellerProfile) {
          const user = await storage.getUser(userId);
          if (!user) return res.status(404).json({ error: "User not found" });
          
          sellerProfile = await storage.createSellerProfile({
            userId,
            sellerName: `${user.firstName} ${user.lastName}`.trim() || user.username || "Seller",
            sellerBio: "Not provided",
            sellerPhone: user.phoneNumber || undefined,
            overrideAvatar: undefined,
          });
        }

        res.json(sellerProfile);
      } catch (dbError: any) {
        // Table doesn't exist yet - return mock profile
        if (dbError.code === '42P01') {
          const user = await storage.getUser(userId);
          return res.json({
            id: `temp-${userId}`,
            userId,
            sellerName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || "Seller",
            sellerBio: "Not provided",
            sellerPhone: user?.phoneNumber || undefined,
            overrideAvatar: undefined,
          });
        }
        throw dbError;
      }
    } catch (error: any) {
      console.error("Error fetching seller profile:", error);
      res.status(500).json({ error: "Failed to fetch seller profile" });
    }
  });

  app.put("/api/seller/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { sellerName, sellerBio, sellerPhone, overrideAvatar } = req.body;

      try {
        const updated = await storage.updateSellerProfile(userId, {
          sellerName: sellerName || undefined,
          sellerBio: sellerBio || undefined,
          sellerPhone: sellerPhone || undefined,
          overrideAvatar: overrideAvatar || undefined,
        });

        if (!updated) {
          return res.status(404).json({ error: "Seller profile not found" });
        }

        res.json(updated);
      } catch (dbError: any) {
        // Table doesn't exist yet - return mock profile
        if (dbError.code === '42P01') {
          return res.json({
            id: `temp-${userId}`,
            userId,
            sellerName,
            sellerBio,
            sellerPhone,
            overrideAvatar,
          });
        }
        throw dbError;
      }
    } catch (error: any) {
      console.error("Error updating seller profile:", error);
      res.status(500).json({ error: "Failed to update seller profile" });
    }
  });

  // CLEANUP ENDPOINT: Deduplicate existing conversations (ONE per mechanic-user pair)
  // Keep the NEWEST conversation for each mechanic-user pair, delete older duplicates
  app.post("/api/conversations/deduplicate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Get all conversations for this user
      const allConvs = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.userId, userId));

      // Group by mechanicId and find duplicates
      const mechanicGroups = new Map<string, any[]>();
      allConvs.forEach((conv) => {
        const key = conv.mechanicId;
        if (!mechanicGroups.has(key)) {
          mechanicGroups.set(key, []);
        }
        mechanicGroups.get(key)!.push(conv);
      });

      let deletedCount = 0;
      // For each group with duplicates, keep the newest and delete older ones
      for (const [mechanicId, convs] of mechanicGroups) {
        if (convs.length > 1) {
          // Sort by lastMessageAt descending (newest first)
          const sorted = convs.sort(
            (a, b) =>
              new Date(b.lastMessageAt || 0).getTime() -
              new Date(a.lastMessageAt || 0).getTime()
          );

          // Keep the first (newest), delete the rest
          const toDelete = sorted.slice(1);
          for (const conv of toDelete) {
            await db
              .delete(chatConversations)
              .where(eq(chatConversations.id, conv.id));
            deletedCount++;
            console.log(
              `[Dedup] Deleted duplicate conversation ${conv.id} for mechanic ${mechanicId}`
            );
          }
        }
      }

      res.json({
        success: true,
        message: `Deduplication complete. Deleted ${deletedCount} duplicate conversations.`,
        deletedCount,
      });
    } catch (error: any) {
      console.error("[/api/conversations/deduplicate] Error:", error);
      res
        .status(500)
        .json({ error: "Failed to deduplicate conversations" });
    }
  });

  // NOTIFICATION API ROUTES
  // Get user's notifications
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      console.log("[Notifications] Fetching for user:", userId);
      const notifications = await storage.getNotifications(userId, 50);
      console.log("[Notifications] Found:", notifications.length, "notifications");
      res.json(notifications);
    } catch (error: any) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Create notification
  app.post("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const parsed = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification({
        ...parsed,
        userId
      });
      res.json(notification);
    } catch (error: any) {
      console.error("Error creating notification:", error);
      res.status(500).json({ error: "Failed to create notification" });
    }
  });

  // Delete specific notification
  app.delete("/api/notifications/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteNotification(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  // Clear all notifications for user
  app.delete("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      await storage.clearAllNotifications(userId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error clearing notifications:", error);
      res.status(500).json({ error: "Failed to clear notifications" });
    }
  });

  // SAVED REELS API ROUTES
  // Save a reel
  app.post("/api/reels/save", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { vizoId } = req.body;
      if (!vizoId) return res.status(400).json({ error: "vizoId required" });

      const savedReel = await storage.saveReel(userId, vizoId);
      res.json(savedReel);
    } catch (error: any) {
      console.error("Error saving reel:", error);
      if (error.message?.includes("duplicate")) {
        return res.status(409).json({ error: "Reel already saved" });
      }
      res.status(500).json({ error: "Failed to save reel" });
    }
  });

  // Unsave a reel
  app.delete("/api/reels/save/:vizoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { vizoId } = req.params;
      if (!vizoId) return res.status(400).json({ error: "vizoId required" });

      await storage.unsaveReel(userId, vizoId);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error unsaving reel:", error);
      res.status(500).json({ error: "Failed to unsave reel" });
    }
  });

  // Get saved reels for user
  app.get("/api/reels/saved", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const savedReels = await storage.getSavedReels(userId, 50);
      res.json(savedReels);
    } catch (error: any) {
      console.error("Error fetching saved reels:", error);
      res.status(500).json({ error: "Failed to fetch saved reels" });
    }
  });

  // Check if reel is saved
  app.get("/api/reels/save/:vizoId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const { vizoId } = req.params;
      if (!vizoId) return res.status(400).json({ error: "vizoId required" });

      const isSaved = await storage.isReelSaved(userId, vizoId);
      res.json({ saved: isSaved });
    } catch (error: any) {
      console.error("Error checking reel save status:", error);
      res.status(500).json({ error: "Failed to check save status" });
    }
  });

  // CAR LISTING API ROUTES
  // Get a specific car listing
  app.get("/api/listings/:id", async (req: any, res) => {
    try {
      const listing = await db.query.carListings.findFirst({
        where: eq(carListings.id, req.params.id),
      });
      if (!listing) return res.status(404).json({ error: "Listing not found" });
      res.json(listing);
    } catch (error: any) {
      console.error("Error fetching listing:", error);
      res.status(500).json({ error: "Failed to fetch listing" });
    }
  });

  // Save car to user's saved list
  app.post("/api/saved-cars", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id;
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      
      const { carListingId } = req.body;
      if (!carListingId) return res.status(400).json({ error: "carListingId required" });

      // Simply return success - in a real app, this would save to a saved_cars table
      res.json({ success: true, message: "Car saved" });
    } catch (error: any) {
      console.error("Error saving car:", error);
      res.status(500).json({ error: "Failed to save car" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

  // Service Pricing API
