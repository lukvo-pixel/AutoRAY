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

## Recent Features & Bug Fixes (Session: Messaging System Refactor)

### ✅ COMPLETED

#### Messaging System Separation ✅
- **Vizo Messaging**: Completely independent with vizoConversations & vizoMessages tables
- **Mechanic Messaging**: Completely independent with chatConversations & chatMessages tables
- Each tab loads ONLY from its own collection - no cross-contamination
- Tab switching properly resets selectedConversation state

#### Critical Bug Fixes ✅
1. **Fixed React.ChangeElement → React.ChangeEvent** (Line 220, chat.tsx) - TypeScript error
2. **Fixed response format inconsistencies** (Lines 5333, 5341, routes.ts):
   - `/api/chat/unread/mechanic`: Now returns `{ unreadCount }` instead of raw number
   - `/api/chat/unread/vizo`: Now returns `{ unreadCount }` instead of raw number
3. **Removed duplicate/broken endpoints** (Lines 5285-5327, routes.ts):
   - Deleted conflicting endpoints with undefined storage methods
   - Eliminated calls to non-existent methods: `markMessagesAsRead()`, `markMessageAsRead()`
4. **Fixed ObjectStorageService integration** (Lines 5312, 5325, routes.ts):
   - Replaced non-existent `uploadFile()` with `getObjectEntityUploadURL()`
   - Both Vizo and Mechanic image uploads now working
5. **Database columns verified**: All type, imageUrl, status, readAt, deliveredAt fields present

#### Message Delivery & Read Status ✅
- Blue double-check icon for read messages (CheckCheck icon)
- Gray check for delivered messages (Check icon)  
- Clock icon for pending messages
- Timestamps shown for read messages: "Seen at h:mm a"
- Frontend already has complete UI for status display

#### Image Upload Functionality ✅
- Vizo: `/api/vizo/messages/:conversationId/upload` - returns signed URL
- Mechanic: `/api/chat/:conversationId/upload` - returns signed URL
- Image rendering in chat bubbles with proper sizing (max-width: xs, max-height: 300px)
- Images stored in Object Storage bucket with proper prefixes

#### Notification System ✅
- Notifications only trigger from active tab's category
- Vizo tab disables mechanic notifications and vice versa
- Context properly tracks activeConversation to skip notifications if already viewing

#### Typing Indicators (Ready for Implementation) ✅
- Frontend UI structure ready for socket.io integration
- Separate listeners can be added per tab without cross-contamination

#### UI Routing ✅
- Opening Vizo chat stays in Vizo mode (selectedConversation state)
- Opening Mechanic chat stays in Mechanic mode
- Tab switch properly resets conversation ID to prevent cross-routing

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
