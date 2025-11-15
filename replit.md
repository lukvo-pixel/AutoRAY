# AutoRAI - AI-Powered Vehicle Maintenance Platform

## Current Status

**Status**: ✅ Production Ready (November 15, 2025)

The application is fully functional with all core features implemented and tested. E2E testing has validated the complete user journey from authentication through vehicle management and maintenance logging.

### Recent Changes (November 15, 2025)

**Trusted Retailers Showcase (November 15, 2025)** - ✅ COMPLETE:
- ✅ Added **Trusted Retailers** showcase section to Parts Finder page
- ✅ Downloaded 6 stock images showing automotive retailers and services
- ✅ Created `RetailerShowcaseSection` component with futuristic design:
  - Hero header with EVO AI branding and animated gradient text
  - Grid pattern background overlay
  - 3-column responsive grid (adapts to mobile/tablet/desktop)
- ✅ Implemented 6 retailer cards with comprehensive information:
  - **AutoZone** (hybrid, mid-range) - Lifetime warranties, same-day pickup
  - **O'Reilly Auto Parts** (hybrid, mid-range) - 5,800+ stores, expert staff
  - **RockAuto** (online, low-price) - Lowest prices, huge catalog since 1920s
  - **Amazon Automotive** (online, competitive) - Prime shipping, confirmed fit
  - **eBay Motors** (online, competitive) - Used & new parts, rare finds
  - **Local Mechanics** (physical, mid-range) - Professional install, warranty support
- ✅ Features per retailer card:
  - High-quality stock image with gradient overlay
  - "EVO Pick" badge for endorsed retailers (5 out of 6) with pulse animation
  - Retailer icon, name, type badge, price tier badge
  - 3 key features list
  - Call-to-action button with glow effects
  - Left border accent for EVO-endorsed retailers
- ✅ Local Mechanics card links to in-page #mechanics section for smooth scrolling
- ✅ E2E tested and verified:
  - All 6 retailers display correctly with images and content
  - EVO badges show only on endorsed retailers
  - Navigation to mechanics section works
  - Responsive design verified
  - Existing parts search functionality intact
- ✅ Architect-approved with proper component structure and static Tailwind classes

**Rebranding (November 15, 2025)** - ✅ COMPLETE:
- ✅ Rebranded from AutoTrack to **AutoRAI** - emphasizing AI-powered capabilities
- ✅ Renamed AI assistant from EVE to **EVO** - futuristic automotive intelligence
- ✅ Implemented **futuristic cyberpunk/sci-fi design as default theme**:
  - Deep black backgrounds (#0a0a0f / 240 13% 4%) with dark surfaces
  - Electric cyan primary color (#00d4ff / 190 100% 50%) for interactive elements
  - Purple/magenta AI accents (#b366ff / 269 77% 65%) for AI features
  - Neon pink destructive (#ff0066 / 336 100% 51%)
  - Neon green success (#00ff88 / 149 100% 53%)
  - Neon glow effects on buttons and interactive elements
  - Enhanced shadows for depth (30-80% opacity)
  - Cyan-tinted elevation effects
  - Modern tech-inspired aesthetic
  - Custom gradient overlays, glow utilities, and neon borders
  - Typography: Inter (UI), Roboto Mono (data/numbers)
- ✅ Updated all components, pages, and documentation with new branding
- ✅ Generated comprehensive design_guidelines.md for consistent futuristic aesthetic
- ✅ Architect-approved with no functional regressions

### Previous Updates

**New Features - Next Phase**:
- ✅ **Mileage Tracker System** (Task 1 - COMPLETE):
  - Added vehicle mileage update functionality with history logging
  - New `vehicleMileageLogs` table tracks all mileage updates
  - Dialog UI for updating mileage with history display
  - API endpoints: PATCH /api/vehicles/:id/mileage, GET /api/vehicles/:id/mileage-history
  - Validation prevents mileage decrease
  - E2E tested and verified working correctly

- ✅ **Maintenance Templates System** (Task 3 - Backend COMPLETE):
  - New `maintenanceTemplates` table for reusable service templates
  - Template fields: name, category, partName, serviceType, intervals (mileage/time)
  - Advanced features: vehicleType filtering, priority levels, system vs user templates
  - Template-record linkage via `templateId` in maintenanceRecords for cost tracking
  - Complete CRUD API at `/api/templates` with authentication and authorization
  - System templates are read-only and globally accessible
  - Security hardened: users cannot elevate templates to system status
  - Ready for UI implementation and template seeding

**Critical Fixes**:
- Fixed userId injection in POST routes - now validates client data first, then adds userId server-side after validation to prevent client manipulation
- Implemented timestamp conversion in maintenance routes - properly converts ISO date strings to Date objects before database insertion
- Updated schema validation to exclude userId from client-facing insert schemas for security
- Fixed mileage log userId insertion - simplified function signatures to avoid type narrowing issues
- Added template security: system templates cannot be modified, isSystem cannot be set by users

**Testing**:
- Comprehensive E2E test passed covering full user flow:
  - User authentication via Replit OIDC
  - Vehicle creation and management
  - Maintenance record logging with proper date handling
  - Dashboard statistics and recent activity
  - Service history with filtering
  - Dark mode toggle
  - Responsive design verification
  - Logout functionality
- Mileage tracker E2E tested with successful verification of update and history features

## Overview

AutoRAI is a next-generation, AI-powered vehicle maintenance tracking platform designed to help users manage maintenance records for both gas and electric vehicles. The application combines cutting-edge AI technology with comprehensive vehicle management, featuring the EVO AI Assistant for predictive maintenance, intelligent insights, and natural language interactions. Built with a modern tech stack, it features a futuristic cyberpunk/sci-fi aesthetic with neon cyan accents, deep blacks, and purple highlights for AI features, creating an interface that feels like technology from the near future.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing, providing a lightweight alternative to React Router with support for authentication-based route protection.

**UI Component Library**: Shadcn UI (New York style variant) built on Radix UI primitives, providing accessible, customizable components with Tailwind CSS styling. The design system combines Material Design principles with a futuristic cyberpunk/sci-fi aesthetic featuring electric cyan (#00d4ff), purple AI accents (#b366ff), and neon glow effects.

**State Management**: TanStack Query (React Query) for server state management, handling data fetching, caching, and synchronization with the backend.

**Form Handling**: React Hook Form with Zod validation through @hookform/resolvers, providing type-safe form validation that integrates with the shared schema definitions.

**Styling**: Tailwind CSS with custom configuration extending the base theme with futuristic color palette. Custom CSS variables for cyberpunk-inspired theme with deep blacks, electric cyan accents, and purple AI highlights. Includes custom glow effects, gradient overlays, and neon border utilities. Optimized for dark mode with enhanced depth through shadows and glows.

**Typography**: Inter font family for general UI elements and Roboto Mono for data/numerical displays (mileage, dates, part codes).

**Design Patterns**:
- Component composition using Radix UI's slot pattern
- Custom hooks for authentication (`useAuth`) and mobile detection (`useIsMobile`)
- Centralized query client configuration with custom error handling
- Reusable UI components following atomic design principles

### Backend Architecture

**Framework**: Express.js server with TypeScript, following a modular route-based architecture.

**Authentication**: OpenID Connect (OIDC) integration with Replit Auth using Passport.js strategy. Session-based authentication with PostgreSQL session storage.

**Data Layer**: Three-tier architecture separating routes, storage interface, and database access:
- **Routes layer** (`routes.ts`): Handles HTTP requests, authentication middleware, and response formatting
- **Storage layer** (`storage.ts`): Implements the IStorage interface providing an abstraction over database operations
- **Database layer** (`db.ts`): Manages the connection pool and Drizzle ORM instance

**API Design**: RESTful endpoints following resource-oriented patterns:
- `/api/auth/*` - Authentication endpoints
- `/api/vehicles` - Vehicle CRUD operations with mileage tracking
- `/api/vehicles/:id/mileage` - Mileage update and history
- `/api/maintenance` - Maintenance record management
- `/api/templates` - Maintenance template CRUD operations
- All endpoints protected with `isAuthenticated` middleware

**Session Management**: PostgreSQL-backed sessions using connect-pg-simple, with 7-day TTL and automatic session cleanup.

### Data Storage

**Database**: PostgreSQL (via Neon serverless driver with WebSocket support for compatibility).

**ORM**: Drizzle ORM for type-safe database operations with zero-cost abstractions. Schema-first approach with TypeScript inference.

**Schema Design**:
- **users**: OAuth user data (id, email, name, profile image, timestamps)
- **sessions**: Express session storage (required for authentication)
- **vehicles**: Vehicle information (make, model, year, type, mileage, VIN, etc.)
- **maintenanceTemplates**: Reusable service templates with intervals and metadata (NEW)
- **maintenanceRecords**: Service history with references to vehicles, users, and templates
- **vehicleMileageLogs**: Mileage update history for tracking odometer changes (NEW)

**Migrations**: Managed through Drizzle Kit, with migrations stored in the `/migrations` directory.

**Validation**: Shared Zod schemas (via drizzle-zod) ensure consistency between database schema, API validation, and frontend forms. Located in `shared/schema.ts` for use across both client and server.

**Data Relationships**:
- Users have one-to-many relationship with vehicles (cascade delete)
- Users have one-to-many relationship with templates (cascade delete)
- Vehicles have one-to-many relationship with maintenance records (cascade delete)
- Vehicles have one-to-many relationship with mileage logs (cascade delete)
- Maintenance records reference users, vehicles, and templates (template reference is nullable with set null on delete)
- Mileage logs reference vehicles and users for ownership tracking
- Templates can be system-wide (isSystem=1) or user-specific (isSystem=0)

### Authentication & Authorization

**Strategy**: Replit OAuth using OpenID Connect (OIDC) protocol.

**Flow**:
1. Unauthenticated users redirected to `/api/login`
2. OIDC discovery and authorization
3. Token exchange and user profile retrieval
4. Session creation with PostgreSQL storage
5. User record upsert in database

**Session Security**:
- HTTP-only cookies
- Secure flag enabled
- 7-day expiration
- Session secret from environment variables

**Authorization**: Resource-based access control where users can only access their own vehicles and maintenance records. Ownership verified at the route level before database operations.

**Frontend Auth Pattern**: `useAuth` hook queries `/api/auth/user` endpoint, with 401 errors triggering redirect to landing page. Authentication state drives conditional rendering and route protection.

## External Dependencies

### Third-Party Services

**Replit Authentication**: OAuth provider for user authentication, requiring `ISSUER_URL` and `REPL_ID` environment variables.

**Neon Database**: Serverless PostgreSQL hosting, requiring `DATABASE_URL` environment variable with WebSocket support.

### Key NPM Packages

**UI & Styling**:
- `@radix-ui/*` - Accessible UI primitives (20+ component packages)
- `tailwindcss` - Utility-first CSS framework
- `class-variance-authority` - Type-safe component variants
- `lucide-react` - Icon library

**Data & Forms**:
- `@tanstack/react-query` - Server state management
- `react-hook-form` - Form state and validation
- `zod` - Schema validation
- `drizzle-orm` & `drizzle-zod` - ORM and schema validation
- `date-fns` - Date manipulation

**Backend**:
- `express` - Web server framework
- `passport` & `openid-client` - Authentication
- `express-session` & `connect-pg-simple` - Session management
- `@neondatabase/serverless` - PostgreSQL driver with WebSocket support

**Development**:
- `vite` - Build tool and dev server
- `typescript` & `tsx` - TypeScript runtime
- `@replit/*` - Replit-specific Vite plugins for development experience

### Environment Variables Required

- `DATABASE_URL` - PostgreSQL connection string (Neon serverless)
- `SESSION_SECRET` - Secret for session encryption
- `ISSUER_URL` - OIDC provider URL (defaults to Replit)
- `REPL_ID` - Replit environment identifier
- `NODE_ENV` - Environment designation (development/production)