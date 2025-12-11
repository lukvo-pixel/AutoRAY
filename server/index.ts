import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { runMigrations } from 'stripe-replit-sync';
import { getStripeSync } from './stripeClient';
import { WebhookHandlers } from './webhookHandlers';
import { messageWss } from './websocket';
import { parseSessionFromRequest } from './replitAuth';
import { seedVehicleSpecs } from './seed-vehicle-specs';
import { scheduleNHTSASync, runInitialNHTSASync } from './nhtsa-sync';

const app = express();

// Security headers middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  // In development/Replit environment, allow iframe embedding for Preview
  const isReplit = process.env.REPL_ID || process.env.REPLIT_DEV_DOMAIN;
  const isDev = process.env.NODE_ENV === 'development';
  
  if (!isReplit && !isDev) {
    // Only set X-Frame-Options in production (not on Replit)
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  }
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // Referrer policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Content Security Policy - allow Replit iframes in dev
  if (isReplit || isDev) {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https: blob:; font-src 'self' data: https:; frame-ancestors 'self' https://*.replit.dev https://*.replit.com https://replit.com;");
  } else {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; font-src 'self' data: https:;");
  }
  // Permissions Policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

// Rate limiting middleware - only for sensitive endpoints in production
// In development, rate limiting is disabled to avoid blocking dev requests
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 1000; // generous limit for development

const createRateLimitMiddleware = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip rate limiting for non-API routes and development
    if (!req.path.startsWith('/api/auth') && !req.path.startsWith('/api/profile')) {
      return next();
    }
    
    const ip = req.ip || 'unknown';
    const now = Date.now();
    const userData = requestCounts.get(ip);
    
    if (userData && now < userData.resetTime) {
      if (userData.count >= RATE_LIMIT_MAX_REQUESTS) {
        return res.status(429).json({ error: 'Too many requests, please try again later' });
      }
      userData.count++;
    } else {
      requestCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    }
    
    next();
  };
};

app.use(createRateLimitMiddleware());

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}

// Initialize Stripe schema and sync data on startup
async function initStripe() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.warn('DATABASE_URL not set - Stripe integration skipped');
    return;
  }

  try {
    console.log('Initializing Stripe schema...');
    await runMigrations({ 
      databaseUrl,
      schema: 'stripe'
    });
    console.log('Stripe schema ready');

    const stripeSync = await getStripeSync();

    console.log('Setting up managed webhook...');
    const webhookBaseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
    const { webhook, uuid } = await stripeSync.findOrCreateManagedWebhook(
      `${webhookBaseUrl}/api/stripe/webhook`,
      {
        enabled_events: ['*'],
        description: 'Managed webhook for Stripe sync',
      }
    );
    console.log(`Webhook configured: ${webhook.url} (UUID: ${uuid})`);

    console.log('Syncing Stripe data...');
    // Wrap syncBackfill with a timeout to prevent hanging on startup
    const syncPromise = new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.warn('Stripe sync timeout - continuing startup');
        resolve();
      }, 10000); // 10 second timeout
      
      stripeSync.syncBackfill()
        .then(() => {
          clearTimeout(timeout);
          console.log('Stripe data synced');
          resolve();
        })
        .catch((err) => {
          clearTimeout(timeout);
          console.error('Error syncing Stripe data:', err);
          resolve(); // Don't reject to allow startup to continue
        });
    });
    
    syncPromise.catch(() => {
      console.error('Fatal error in Stripe sync');
    });
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
  }
}

// Register Stripe webhook route BEFORE express.json()
app.post(
  '/api/stripe/webhook/:uuid',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      return res.status(400).json({ error: 'Missing stripe-signature' });
    }

    try {
      const sig = Array.isArray(signature) ? signature[0] : signature;

      if (!Buffer.isBuffer(req.body)) {
        const errorMsg = 'STRIPE WEBHOOK ERROR: req.body is not a Buffer. ' +
          'This means express.json() ran before this webhook route. ' +
          'FIX: Move this webhook route registration BEFORE app.use(express.json()) in your code.';
        console.error(errorMsg);
        return res.status(500).json({ error: 'Webhook processing error' });
      }

      const { uuid } = req.params;
      await WebhookHandlers.processWebhook(req.body as Buffer, sig, uuid);

      res.status(200).json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error.message);

      if (error.message && error.message.includes('payload must be provided as a string or a Buffer')) {
        const helpfulMsg = 'STRIPE WEBHOOK ERROR: Payload is not a Buffer. ' +
          'This usually means express.json() parsed the body before the webhook handler. ' +
          'FIX: Ensure the webhook route is registered BEFORE app.use(express.json()).';
        console.error(helpfulMsg);
      }

      res.status(400).json({ error: 'Webhook processing error' });
    }
  }
);

// Now apply JSON middleware for all other routes
app.use(express.json({
  limit: '50mb',
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize Stripe before registering routes
  await initStripe();

  // Seed vehicle specs database
  try {
    await seedVehicleSpecs();
  } catch (error) {
    console.error("Failed to seed vehicle specs:", error);
  }

  // Schedule NHTSA auto-sync (every 12 hours)
  scheduleNHTSASync();
  
  // Run initial NHTSA sync on app load (delayed to allow startup)
  runInitialNHTSASync();

  const server = await registerRoutes(app);

  // Initialize WebSocket server for real-time messaging with session authentication
  messageWss.setSessionParser(parseSessionFromRequest);
  messageWss.initialize(server);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
