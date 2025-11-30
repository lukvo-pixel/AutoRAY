# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview
AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles, offering an Apple-inspired user experience with an AI Assistant, EvoSync, for predictive maintenance and intelligent insights. The platform aims to be a leading solution for vehicle owners through comprehensive vehicle management, interactive data visualization, and a premium, AI-driven experience, focusing on market potential and advanced functionalities.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform features an Apple-inspired glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners, complemented by 5 animated gradient themes. Key UI components include:
- **Dashboard Analytics**: Interactive Recharts graphs with a cyberpunk aesthetic, integrating EvoSync AI Insights with comprehensive predictive maintenance displayed directly in the Dashboard. Features include predictions with severity indicators and failure risk percentages, system health scores across all vehicle systems, long-term forecasts (30,000+ miles), and predictive analytics - all presented as separate cyberpunk glassmorphism cards with orange/cyan/blue neon accents and proper loading/empty states.
- **Mileage-Based Service Alerts**: Priority-filtered dashboard alerts with an intelligent oil interval system.
- **Full Maintenance Plan**: Universal mileage-based recommendations with a cyberpunk glassmorphism design.
- **Vizo Clips**: A TikTok-style user-generated content platform with a premium glassmorphism aesthetic, vertical scrolling, and social features.
- **Landing Page**: A Cluely-style redesign with Apple-style scroll animations and detailed feature showcases.
- **Car Finder**: Integrates multiple marketplaces with intelligent parsing and advanced filters.
- **VizoTech Knowledge Grid**: A comprehensive AI-powered automotive reference with a 4-tab navigation system featuring cyberpunk glassmorphism UI, detailing 137 components across 20 systems, 11 performance metrics, 9 EV technology topics, and a maintenance interval database.
- **Parts Finder**: AI-powered price sorting with "AI Best Price" recommendations, including an international parts finder.
- **3D Holographic Visualization**: An advanced search-based hologram viewer for interactive 3D vehicle models.
- **AI Assistant UI (EvoSync)**: An iMessage-style chat interface with a cyberpunk theme, supporting multi-source file uploads and integrated with 4 predictive maintenance function tools.
- **Maintenance Entry & Import**: Consolidated interface for manual entry, photo import (via OpenAI Vision API), and text import.
- **VIN Decoder Integration**: Auto-fills vehicle information using the NHTSA vPIC API.
- **Multilingual Support**: Full i18n infrastructure across all features in English, Spanish, and Chinese.
- **Payment Integration**: Stripe Elements for multi-payment method processing.
- **User Profile System**: A LinkedIn-style professional profile with verification and role-based badges.
- **@Username Social System**: Complete Instagram-style @mention autocomplete, verified badges, profile hover cards, and friend discovery with suggested users. Includes real-time username search, mutual friends tracking, and seamless follow/unfollow workflow.
- **Friend Request System**: Complete friend request workflow with accept/decline buttons in Vizo Messages, friend/following/followers arrays, and real-time status updates.
- **Vizo Messages (Instagram-style)**: Follow-based messaging system where following enables instant messaging without mutual follow requirement. Conversations persist after unfollowing. Profile circles at top for quick access to followed users.
- **Chat Message Status & Image Support**: Message status tracking (sent/delivered/read) with visual indicators, image upload capability for chat messages, per-room typing indicators.

### Technical Implementations
- **Frontend**: React with TypeScript, Vite, Wouter, Shadcn UI (Radix UI + Tailwind CSS), TanStack Query, React Hook Form with Zod validation. Styling uses Tailwind CSS with custom glassmorphism utilities and electric cyan/purple accents.
- **Backend**: Express.js server with TypeScript, modular, route-based architecture. OIDC authentication with Replit Auth via Passport.js and PostgreSQL sessions. RESTful APIs support maintenance, predictions, system health, forecasts, analytics, and social features (user search, follow/unfollow, friend requests). Replit Object Storage for user uploads.
- **Vizo Messaging**: Custom queryFn pattern for loading messages from conversations. Auto-creates conversations on follow using upsert pattern. Uses conversationId consistently across all endpoints. Completely separated from Mechanic messaging.
- **Chat Messaging System (Mechanic)**: Independent from Vizo with separate message tables, endpoints, and notification handling. Message status tracking with sent/delivered/read indicators, image upload support, per-room typing indicators. Backend endpoints: POST `/api/vizo/messages/:conversationId/mark-read`, POST `/api/chat/:conversationId/mark-read`, POST `/api/chat/upload-image`.
- **AI Service**: GPT-5 streaming chat with comprehensive function tools, including vehicle data access, smart navigation, intelligent car recommendations, VIN decoding, and predictive maintenance tools (`generate_predictive_maintenance`, `get_predictive_maintenance`, `get_system_health`, `suggest_predictive_maintenance`).
- **Database**: PostgreSQL (Neon serverless driver) with Drizzle ORM. Schema includes core tables (`users`, `vehicles`, `maintenanceRecords`, `userVizos`), social tables (`userFollows`, `vizoConversations`, `vizoMessages`), chat tables (`chatConversations`, `chatMessages`), and predictive maintenance tables. Message tables include status, readAt, deliveredAt, imageUrl, type fields for full delivery/read tracking. Users table extended with social arrays: `friends`, `followers`, `following`, `pending_requests`, `sent_requests`, `notifications`.
- **Authentication**: Replit OAuth using OpenID Connect (OIDC) with HTTP-only, secure cookies, and resource-based access control.

## Recent Features & Bug Fixes (Session: Marketplace UI Polish & Hooks Fixes)

### ✅ COMPLETED (This Session)

#### Mechanic Marketplace Search Bar Redesign ✅
- **Single Horizontal Row Layout**: Converted from wrapped/vertical to compact single-line search
- **Premium Glassmorphism Styling**: 
  - Background: rgba(20,25,45,0.4) with neon border gradient (#4D7CFF → #8A2BE2)
  - 44px input height (h-11) with consistent spacing
  - Proper rounded corners and hover glow effects
- **Layout Optimization**:
  - Main search field expands with flex-1 to fill available width
  - Location, Rating, Services filters compact and aligned right
  - Create button as circular icon (+) at end of row
  - 16px consistent spacing between elements
- **Fixed Card Overflow Issues**:
  - Removed fixed h-80 height on mechanic cards that was cropping buttons
  - Cards now use natural flex layout with flex-shrink-0 action bar
  - All mechanic cards now fully visible with action buttons
- **Rating Component**: Clean inline neon style (⭐ rating number) with no background badge

#### Edit Shop Hooks Error Fix ✅
- **Root Cause**: useState called after early return statements violated React hook rules
- **Solution**: 
  - Moved all useState hooks to top of component
  - Added useEffect to sync negotiable state when mechanic data loads
  - Ensures consistent hook call order on all renders

### ✅ COMPLETED (Previous Sessions)

#### Service Catalog System Implementation ✅
- **Predefined Services**: Added 33 industry-standard services across 8 categories:
  - General Maintenance (12 services: Oil Change, Tire Rotation, Brakes, Filters, etc.)
  - Advanced Diagnostics (3 services)
  - Suspension & Steering (5 services)
  - Engine Work (4 services)
  - Exhaust Services (2 services)
  - Tires & Wheels (2 services)
  - Heating & AC (2 services)
  - Drivetrain (2 services)
- **Labor Hour Data**: Each service includes industry-accurate min/max labor hours
- **Storage Layer**: Added getServicesCatalog(), getMechanicServices(), updateOrCreateMechanicService() methods
- **Backend API**: /api/services-catalog endpoint returns full predefined services list
- **Frontend Display**: Complete mechanic-services.tsx component showing:
  - Services grouped by category with card layout
  - Labor hours displayed with clock icon
  - Service descriptions and categorization
  - Cyberpunk glassmorphism design matching app aesthetic

#### Type Safety Fixes ✅
- **Fixed 102+ Routes**: Updated all route handlers from `req: any` to `req.user?.claims?.sub || req.user?.id` pattern
- **Null Safety**: Added explicit null checks on all userId extractions preventing auth errors
- **Error Handling**: Standardized error responses across all critical auth, profile, vehicle routes
- **3 Critical Bugs Fixed**:
  1. Added `services_detail` JSONB column to mechanics table via SQL migration
  2. Removed 5-second polling from chat system - replaced with message sequencing
  3. Added message deduplication and audio ref cleanup to prevent memory leaks

### ✅ COMPLETED

#### Mechanic Dashboard Redesign (RepairPal-Inspired Layout) ✅
- **Removed**: All subscription/membership plan sections completely eliminated
- **Shop Header**: Business name, location, verified badge, rating, View Profile & Edit Shop buttons
- **4 Quick Stat Cards**: Messages Requiring Response, Bookings Needing Confirmation, Vehicles in Service, Revenue This Month (pulls REAL mechanic data)
- **Customer Activity Analytics**: Interactive pie/bar chart toggle showing Phone Calls %, Online Requests %, Confirmed %, Repeat Customers %
- **5 Quick Action Buttons**: Create Quote, Create Invoice, Add Service, Customer Inbox, Upload Photos (compact sizing)
- **3 AI Tools**: AI Diagnostics, Quote Generator, Parts Finder (removed Recommendations, Photo Analyzer, Job Estimator)
- **Active Jobs Table**: Shows customer, vehicle, service, date, status with Accept/Confirm buttons
- **Professional CRM layout** with dark cyberpunk theme, glassmorphism, rounded cards, proper spacing

#### Mechanic Bookings & Appointments Page Complete Redesign ✅
- **Page Header**: "Bookings & Appointments" with Refresh button and Add Manual Booking button
- **Search Bar**: Powerful search across customer names, vehicles, services, booking IDs
- **Filter Bar**: Status filters (All, Pending, Confirmed, In Service, Completed, Cancelled) + date range picker with active filter neon highlighting
- **Booking Card Grid Layout**: Professional card grid replacing old table layout
  - Left side: Customer name + avatar, Vehicle details, Service requested, Date/Time, Booking ID
  - Right side: Status badge with color coding (yellow=Pending, blue=Confirmed, purple=In Service, green=Completed, red=Cancelled)
  - Quick action buttons: View Details, Message Customer, status-specific buttons (Confirm/Start Job/Mark Completed)
- **Empty State**: Centered message "No Bookings Yet" with buttons instead of large box
- **Booking Details Modal**: 
  - Left section: Customer info (name, phone, email), Vehicle details (year, make, model, VIN, mileage), Customer notes
  - Right section: Service requested, Price estimate, Appointment date/time, Status dropdown, Mechanic notes area
- **Fixed "No Service Requests" bug**: Properly loads bookings belonging to logged-in mechanic only
- **Responsive Design**: Grid adapts from 1 column (mobile) → 2 columns (tablet) → 3 columns (desktop)
- **Real Data Integration**: All stats and bookings pull from actual mechanic shop records

#### Mechanic Messages Page Fix ✅
- **Fixed query keys**: Changed from incorrect `/messages/vizo` endpoints to proper `/api/chat/conversations` pattern
- **Fixed default tab**: Changed from "vizo" to "mechanic" for mechanic-messages page
- **Messages now load properly**: Page correctly fetches conversations and messages for mechanic

#### Previous Session: Messaging System Separation ✅
- **Vizo Messaging**: Completely independent with vizoConversations & vizoMessages tables
- **Mechanic Messaging**: Completely independent with chatConversations & chatMessages tables
- Each tab loads ONLY from its own collection - no cross-contamination
- Tab switching properly resets selectedConversation state
- Message delivery & read status tracking (sent/delivered/read with visual indicators)
- Image upload functionality for both Vizo and Mechanic messaging

## Previous Session Features (Session: Message Status & Image Upload)
- Added message status tracking fields: status, readAt, deliveredAt, imageUrl to both vizoMessages and chatMessages tables
- Implemented storage methods: markFriendMessagesAsRead(), markChatMessagesAsRead()
- Created backend endpoints: POST /api/vizo/messages/:conversationId/mark-read, POST /api/chat/:conversationId/mark-read, POST /api/chat/upload-image
- Fixed storage.ts imports: added `ne` to drizzle-orm imports for proper query filtering
- Frontend ImagePlus icon added for image upload UI component
- Fixed AI chat re-render glitches with streaming message persistence and scroll delay
- All changes deployed and app running successfully

## External Dependencies

### Third-Party Services
- **Replit Authentication**: OAuth provider.
- **Neon Database**: Serverless PostgreSQL hosting.
- **OpenAI**: GPT-5 for predictive maintenance generation, streaming chat, and Vision API for photo imports.
- **Stripe**: Payment processing.
- **Spotify Web API**: Music track search and metadata.
- **NHTSA vPIC API**: Vehicle information lookup and VIN decoding.

### Key NPM Packages
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `lucide-react`, `framer-motion`, `recharts`, `react-markdown`, `remark-gfm`.
- **Data & Forms**: `@tanstack/react-query`, `react-hook-form`, `zod`, `drizzle-orm`, `drizzle-zod`.
- **Backend**: `express`, `passport`, `openid-client`, `express-session`, `connect-pg-simple`, `@neondatabase/serverless`.
- **3D Graphics**: `three`, `@react-three/fiber`, `@react-three/drei`.
- **Internationalization**: `i18next`, `i18next-browser-languagedetector`, `react-i18next`.
- **File Upload**: `multer` for multipart form data handling.

### Environment Variables Required
- `DATABASE_URL`
- `SESSION_SECRET`
- `ISSUER_URL`
- `REPL_ID`
- `NODE_ENV`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `OPENAI_API_KEY`
- `STRIPE_SECRET_KEY`
- `VITE_STRIPE_PUBLIC_KEY`
- `PUBLIC_OBJECT_SEARCH_PATHS`
- `PRIVATE_OBJECT_DIR`
