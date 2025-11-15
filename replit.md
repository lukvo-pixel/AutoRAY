# AutoTrack - Vehicle Maintenance Tracker

## Current Status

**Status**: ✅ Production Ready (November 15, 2025)

The application is fully functional with all core features implemented and tested. E2E testing has validated the complete user journey from authentication through vehicle management and maintenance logging.

### Recent Changes (November 15, 2025)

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

AutoTrack is a comprehensive vehicle maintenance tracking application designed to help users manage maintenance records for both gas and electric vehicles. The application provides a complete solution for tracking vehicle information, organizing parts by categories, logging maintenance activities, and viewing service history. Built with a modern tech stack, it features a Material Design-inspired interface with automotive industry refinements, offering clear data organization and efficient information display.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing, providing a lightweight alternative to React Router with support for authentication-based route protection.

**UI Component Library**: Shadcn UI (New York style variant) built on Radix UI primitives, providing accessible, customizable components with Tailwind CSS styling. The design system follows Material Design principles with automotive-specific refinements.

**State Management**: TanStack Query (React Query) for server state management, handling data fetching, caching, and synchronization with the backend.

**Form Handling**: React Hook Form with Zod validation through @hookform/resolvers, providing type-safe form validation that integrates with the shared schema definitions.

**Styling**: Tailwind CSS with custom configuration extending the base theme for automotive application needs. Custom CSS variables for theme customization with support for light and dark modes.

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