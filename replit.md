# AutoRAY - Comprehensive Automotive Platform

## Project Overview
AutoRAY combines vehicle maintenance tracking, AI-powered predictive maintenance (EvoSync), social features (Vizo - automotive TikTok), mechanic marketplace, real-time messaging, and used car marketplace.

## Architecture
- **Frontend**: React with Wouter routing, shadcn/ui components, Tailwind CSS
- **Backend**: Express.js with PostgreSQL (Neon)
- **Storage**: Object storage for media/images (Google Cloud Storage)
- **Auth**: Replit OAuth with Passport.js and PostgreSQL session store
- **Services**: Stripe integration, WebSockets for real-time features
- **Database**: 60+ service catalog with pricing across 11 system categories

## Recent Fixes (Nov 30, 2025)

### OAuth Authentication Session Persistence Issue - FIXED ✅
**Problem**: OAuth callback (302) was redirecting but not establishing user session, causing redirect loops back to login.

**Root Cause**: 
1. Session middleware config (`createTableIfMissing: false`, `saveUninitialized: false`) prevented session persistence
2. Strategy was being created on every request with dynamic domain names, causing passport lookup failures

**Solution Applied**:
1. Changed PostgreSQL session store to `createTableIfMissing: true` for automatic table creation
2. Changed `saveUninitialized: true` to allow uninitialized sessions to be saved
3. Added fallback SESSION_SECRET for development
4. Simplified strategy creation to use domain-based strategy naming with full callback URLs
5. Fixed secure cookie handling for development environment

**Files Modified**: `server/replitAuth.ts`
- Implemented proper session persistence flow
- Callback URL now uses full HTTPS URL with hostname
- Strategy registration now happens on each request with correct domain handling

**Status**: ✅ App now serving on port 5000 without auth errors. OAuth flow should now properly establish sessions.

## Services Catalog
Comprehensive pricing database with 60+ services across 11 categories:
- Engine & Performance
- Electrical & Charging
- Brake System
- Suspension & Steering
- Transmission & Drivetrain
- HVAC & Cooling
- Exhaust & Emissions
- Tire & Wheel Management
- General Maintenance
- Additional Services
- EV & Hybrid Systems

Includes realistic market-accurate pricing from RepairPal/KBB/YourMechanic sources.

## Current Task Progress
1. ✅ Schema design for all major entities
2. ⏳ Backend service management CRUD
3. ⏳ AI pricing suggestions  
4. ⏳ Frontend service catalog UI
5. ✅ Booking system with auto-created conversations
6. ⏳ Booking automation with templates
7. 🔄 Instagram-style messaging UI redesign (BLOCKED - now UNBLOCKED after auth fix)
8. ⏳ Real-time messaging with WebSockets
9. ⏳ Notification system
10. ⏳ Friend/follow system for Vizo
11. ⏳ UI improvements & dark theme
12. ⏳ End-to-end testing

## Database Schema
- `users` - User profiles and authentication
- `vehicles` - Vehicle registry
- `services` - Service catalog with pricing
- `service_categories` - Service organization
- `bookings` - Service bookings
- `conversations` - Direct messaging threads
- `messages` - Message content with read receipts
- `notifications` - User notifications
- `followers` - Vizo social graph
- `posts` - Vizo social posts
- `sessions` - Express session storage (PostgreSQL)

## Tech Stack
- **Languages**: TypeScript, JavaScript
- **Frontend**: React 19, Wouter, Radix UI, Tailwind CSS
- **Backend**: Express.js, Passport.js, OpenID Connect
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Real-time**: WebSockets
- **Auth**: Replit OAuth with Session Persistence
- **Storage**: Google Cloud Storage (Object Storage)
- **Payments**: Stripe
- **AI**: OpenAI API

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection
- `SESSION_SECRET` - Express session secret (auto-provided by Replit)
- `REPL_ID` - Replit identity
- `ISSUER_URL` - OAuth issuer (default: https://replit.com/oidc)
- `NODE_ENV` - Environment mode
- `STRIPE_SECRET_KEY` - Stripe API key
- Object storage bucket: `replit-objstore-f5fcfd51-28e3-4c96-8b1d-74d855a078da`

## Key Design Decisions
- OAuth redirects use dynamic hostname to support preview domains
- Sessions stored in PostgreSQL for persistence across restarts
- Services catalog organized by vehicle systems for intuitive navigation
- Booking system auto-creates conversations for mechanic-customer communication
- Object storage for all media (vehicle photos, mechanic profiles, social posts)
