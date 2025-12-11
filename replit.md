# AutoRAY - Comprehensive Automotive Platform

### Overview
AutoRAY is a comprehensive automotive platform integrating vehicle maintenance tracking, AI-powered predictive maintenance (EvoSync), social features (Vizo - automotive TikTok), a mechanic marketplace, real-time messaging, and a used car marketplace. The project is now fully refactored to remove all Replit-specific dependencies and can be deployed on standard platforms (GitHub, Vercel, Render, Railway, or Docker).

### User Preferences
The user prefers a structured, iterative development approach. They value clear communication on bug fixes and feature implementations, including the problems resolved, solutions applied, and specific files modified. The user expects explicit confirmation of completion for tasks and detailed explanations of how new features or fixes function, particularly regarding security implications and cross-component interactions. They want the agent to prioritize architectural decisions and ensure data integrity, especially in critical systems like messaging and booking. The user prefers that all changes are thoroughly tested and verified against initial problems.

### System Architecture
The platform utilizes a modern web stack with **React 19, Wouter, Radix UI, and Tailwind CSS** for the frontend, ensuring a responsive and intuitive user interface. The backend is built with **Express.js** and **TypeScript**, interacting with a **PostgreSQL (Neon)** database via **Drizzle ORM**. Real-time functionalities, such as messaging, are powered by **WebSockets**. User authentication is handled through **standard username/password auth with bcrypt** and **PostgreSQL session persistence** (no longer Replit OAuth).

**Deployment-Ready Architecture:**
- Authentication: Bcrypt + express-session (standard Node.js patterns)
- Environment: Fully configured for standard Node.js hosting (Vercel, Render, Railway, Docker)
- Database: PostgreSQL (Neon) with Drizzle ORM migrations
- Storage: Google Cloud Storage (or S3-compatible) instead of Replit sidecar
- Payments: Standard Stripe integration via environment variables
- AI: OpenAI API via environment variables
- WebSockets: Native Node.js implementation for real-time messaging

Key architectural decisions include:
- **Conversation Keying**: Each conversation is uniquely identified by a (mechanicId, userId) pair, ensuring 1:1 correspondence. Each booking generates a dedicated conversation.
- **Message Model**: `chatMessages` schema includes `senderRole` ("client" or "mechanic"), `receiverId` for bidirectional routing, and `type` ("text" or "booking_receipt"). Booking confirmations are stored as structured message records, not raw JSON.
- **Message Alignment**: UI logic consistently aligns messages based on `senderId` versus `currentUserId` for both user and mechanic views.
- **Unread Status**: Tracked per-conversation and per-user, with badge updates upon message arrival and clearance upon viewing.
- **Channel Isolation**: Messaging system explicitly separates Vizo (social/AI) and Mechanic (booking/direct) conversations using a `channel` field, preventing cross-contamination.
- **AI Context Management**: EvoSync AI chat leverages full conversation history for improved context.
- **Robust Cache Invalidation**: Comprehensive React Query cache invalidation ensures real-time UI updates for bookings and messages across dashboards.
- **Dashboard-Maintenance Sync**: Shared `useVehicleHealth` hook provides system health, predictions, and proactive insights data. SSE events from `usePredictionSSE` invalidate maintenance queries (`/api/maintenance/*`) alongside health queries, ensuring real-time synchronization between Dashboard and Maintenance Plan without redundant refetch storms.
- **Service Catalog**: A comprehensive database of 60+ automotive services across 11 categories, including market-accurate pricing.

### External Dependencies
- **Database**: PostgreSQL (Neon)
- **Object Storage**: Google Cloud Storage (standard GCS configuration)
- **Authentication**: Standard bcrypt + express-session (Node.js built-ins)
- **Payments**: Stripe (via STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY environment variables)
- **Artificial Intelligence**: OpenAI API (via OPENAI_API_KEY environment variable)

### Replit to Standard Platforms Refactoring (Completed Dec 11, 2025)

**Changes Made:**
1. **Authentication**: Replaced Replit OAuth with bcrypt + express-session username/password authentication
   - Files: `server/auth.ts` (new), `shared/schema.ts` (passwordHash field added)
   - Sessions stored in PostgreSQL via `connect-pg-simple`

2. **Stripe Integration**: Removed Replit connector, using standard environment variables
   - File: `server/stripeClient.ts` (refactored for graceful configuration)
   - `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` environment variables

3. **Object Storage**: Replaced Replit sidecar with standard Google Cloud Storage
   - File: `server/objectStorage.ts` (refactored for GCS)
   - Supports `GCS_SERVICE_ACCOUNT_KEY` (JSON) or `GOOGLE_APPLICATION_CREDENTIALS` (file path)
   - Backward compatibility methods for existing codebase integration

4. **Server Cleanup**: Removed Replit-specific code from `server/index.ts`
   - Removed REPL_ID checks
   - Removed Replit CSP headers
   - Lazy Stripe initialization with graceful fallback

5. **Frontend Cleanup**: Removed HMR workarounds from `client/index.html`
   - Removed Replit detection scripts
   - Removed WebSocket wrapper for HMR errors

6. **Documentation**: Created deployment guides
   - `.env.example`: Complete environment variable reference
   - `README.md`: Deployment instructions for Vercel, Render, Railway, Docker

**Deployment Checklist:**
- ✅ Standard authentication (bcrypt + session)
- ✅ Environment variable configuration
- ✅ PostgreSQL database support
- ✅ Google Cloud Storage or S3-compatible storage
- ✅ Stripe webhook handling
- ✅ OpenAI API integration
- ✅ WebSocket support
- ✅ No Replit-specific code in codebase
- ✅ Tested on development server (port 5000)

**Deployment Targets:**
- **Vercel**: Serverless (requires backend modification for Vercel Functions)
- **Render**: Full-stack Node.js
- **Railway**: Full-stack Node.js with PostgreSQL addon
- **Docker**: Container-based deployment
- **GitHub + Custom VPS**: Full control

See `README.md` for complete deployment instructions.
