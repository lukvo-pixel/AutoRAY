// Authentication setup following javascript_log_in_with_replit blueprint
import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: true, // FIXED: Allow automatic table creation
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || "replit-autoray-session-secret-dev", // FIXED: Provide fallback secret
    store: sessionStore,
    resave: false,
    saveUninitialized: true, // FIXED: Allow uninitialized sessions to be saved
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'development', // Allow in dev
      sameSite: 'lax',
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    const domain = req.hostname;
    const callbackUrl = `https://${domain}/api/callback`;
    const strategy = new Strategy(
      {
        name: `replit-oidc-${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: callbackUrl,
      },
      verify,
    );
    passport.use(strategy);
    passport.authenticate(`replit-oidc-${domain}`)(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    const domain = req.hostname;
    const strategyName = `replit-oidc-${domain}`;
    passport.authenticate(strategyName, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

// Parse session from WebSocket upgrade request for authentication
export async function parseSessionFromRequest(req: import('http').IncomingMessage): Promise<string | null> {
  const cookies = req.headers.cookie;
  if (!cookies) return null;
  
  // Parse connect.sid cookie
  const sidMatch = cookies.match(/connect\.sid=([^;]+)/);
  if (!sidMatch) return null;
  
  try {
    // URL decode the cookie value
    const encodedSid = decodeURIComponent(sidMatch[1]);
    
    // The cookie value is signed: s:<sessionId>.<signature>
    // We must verify the signature using the same secret as express-session
    const signature = await import('cookie-signature');
    const sessionSecret = process.env.SESSION_SECRET || "replit-autoray-session-secret-dev";
    
    // Cookie format is s:<signedValue> where signedValue = sessionId.signature
    // The 's:' prefix indicates it's signed
    if (!encodedSid.startsWith('s:')) {
      console.warn('[Session Parser] Cookie not signed');
      return null;
    }
    
    const signedValue = encodedSid.slice(2); // Remove 's:' prefix
    const sessionId = signature.unsign(signedValue, sessionSecret);
    
    if (sessionId === false) {
      console.warn('[Session Parser] Invalid cookie signature');
      return null;
    }
    
    // Look up session in database
    const { db } = await import('./db');
    const { sql } = await import('drizzle-orm');
    
    const result = await db.execute(
      sql`SELECT sess FROM sessions WHERE sid = ${sessionId} AND expire > NOW()`
    );
    
    if (result.rows && result.rows.length > 0) {
      const sess = result.rows[0].sess as any;
      const passport = sess?.passport;
      if (passport?.user?.claims?.sub) {
        return passport.user.claims.sub;
      }
    }
  } catch (e) {
    console.error('[Session Parser] Error:', e);
  }
  
  return null;
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
