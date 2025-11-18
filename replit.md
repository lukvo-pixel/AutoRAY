# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview

AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles. It integrates the EvoSync AI Assistant for predictive maintenance, intelligent insights, and natural language interactions. The platform features Apple's glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners throughout the UI. Key capabilities include comprehensive vehicle management with searchable make/model autocomplete (50+ manufacturers), AI-driven maintenance predictions, and interactive data visualization for maintenance costs and frequency.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite.
**Routing**: Wouter for client-side routing with authentication protection.
**UI Component Library**: Shadcn UI (New York style) built on Radix UI primitives, styled with Tailwind CSS. The design system uses Apple's glassmorphism aesthetic with frosted glass effects, backdrop blur (10-40px), semi-transparent surfaces (60-80% opacity), rounded-2xl cards, and rounded-full buttons. Primary color is electric cyan, with purple accents for AI features.
**State Management**: TanStack Query for server state management, data fetching, and caching.
**Form Handling**: React Hook Form with Zod validation.
**Styling**: Tailwind CSS with custom glassmorphism utilities (.glass, .glass-elevated, .glass-modal-backdrop, .glass-input, .glass-button-primary/secondary, .vibrancy-cyan/purple), optimized for dark mode with Apple-inspired visual hierarchy.
**Typography**: Inter for UI and Roboto Mono for data displays.
**Design Patterns**: Component composition, custom hooks for authentication and mobile detection, centralized query client configuration, and reusable UI components.
**UI/UX Decisions**:
- **Dashboard Analytics**: Interactive graphs (Cost Trends, Service Frequency) using Recharts, responsive design, and cyberpunk aesthetic. Features trending cars section showing popular vehicles on TikTok, Instagram, and YouTube with real-time social media data, platform badges, view counts, hashtags, and EvoSync AI trend analysis.
- **Car Reels**: User-generated content platform (/reels) with TikTok-style vertical scrolling. Features prominent + upload button (top-right, fixed, cyan glow), upload dialog with cyberpunk Card design (#1a1a24 backgrounds, cyan/purple accents, neon shadows), photo/video support (max 100MB), dual-source music selection (Popular Tracks and Spotify Search), and upload validation preventing empty posts. Music section uses purple gradient theming (#b366ff) with tabbed interface, confirmation UI showing selected track/artist, and Spotify preview playback. Media types auto-detected from file upload (photo or video). Upload flow: ObjectUploader → presigned URL → backend normalization → ACL policy → canonical /objects/ path storage. Database schema includes mediaUrl, mediaType (photo/video enum), musicTrack, musicArtist (for popular tracks), spotifyTrackId, spotifyTrackName, spotifyArtistNames, spotifyPreviewUrl, spotifyExternalUrl, spotifyAlbumArt (for Spotify integration), title, description, viewCount, likeCount, isPublic. Reels display with fullscreen 600px max-width content, gradient overlays, music metadata badges (purple-themed with Music icon, album art thumbnails for Spotify tracks, "Listen on Spotify" deep links), interaction buttons (Heart, MessageCircle, Share2) with cyberpunk hover glows, navigation controls (ChevronUp/Down with cyan borders), mute toggle (VolumeX/Volume2), and scroll indicator dots. Empty state shows Card-based prompt with neon glows encouraging first upload. Complete cyberpunk aesthetic throughout: deep black (#0a0a0f) background, card surfaces (#121218, #1a1a24), cyan primary (#00d4ff) for interactive elements with 0 0 20px rgba(0,212,255,0.5) glows, purple accents for music features, rounded-full buttons with gradients, and proper shadcn component usage (Card, Dialog, Input, Textarea, Select, Tabs). Spotify integration features Client Credentials OAuth flow, token caching (60-min TTL), debounced search (min 2 characters, 30s cache), audio preview playback with cleanup on tab switch/dialog close, and mutually exclusive state management between popular and Spotify sources.
- **Landing Page**: Apple-style scroll animations using `framer-motion`, detailed feature showcases, and staggered animations.
- **Car Finder**: Multi-marketplace integration with intelligent make/model parsing, advanced filters, and Best Price Dealerships section featuring new/used car dealer recommendations with ratings and estimated savings.
- **Parts Finder**: AI-powered price sorting prioritizing low-tier retailers by default, with "AI Best Price" badge highlighting the top recommendation. Best price stores always shown at the top of the recommended list.
- **International Parts Finder**: OEM and manufacturer parts sourcing from global suppliers. Features country and manufacturer filters, OEM-only toggle, deterministic mock data generation, and detailed parts information including specifications, warranty, and international shipping estimates. Integrates with Parts from Japan, Germany, USA, South Korea, China, Italy, France, and UK with manufacturers like Bosch, Denso, Toyota, Honda, Continental, and more.
- **File Upload Component**: Multi-source upload, real-time preview, drag-and-drop, and camera access, integrated into AI Assistant.
- **3D Holographic Visualization**: Advanced search-based hologram viewer allowing users to search any vehicle (e.g., "2012 Infiniti G37 Sedan") and view it in 3D with holographic materials. Features include model queue system for generation, status polling, fully functional parts toggle (Exterior, Interior, Engine, Wheels, Chassis, Lighting), auto-rotation control, customizable wireframe colors (White, Electric Cyan, Neon Pink/Red), Quick Select preset buttons (2012 Infiniti G37), and investor-ready presentation. Quick Select includes links to standalone infinite viewers with continuous rotation and forward camera motion. Parts toggle intelligently categorizes meshes based on position and naming (wheels at bottom corners, interior at center, chassis at bottom), stores categories in mesh.userData, and enables show/hide functionality with visual feedback (opacity-40 + line-through when hidden). Toggle state persists and works gracefully in both WebGL and non-WebGL environments. Wireframe color selection enables users to instantly change edge line colors for both body and wheels without model reload - white mode uses gray wheels for contrast, while blue and red apply to entire vehicle. Presentation includes transparent wireframe body (15% opacity) with bold edge lines, wheels detected using positional heuristics (bottom 40% + corner distance), professional three-point lighting (key/fill/rim), holographic grid platform, circular platform glow, and "HOLOGRAPHIC PROJECTION ACTIVE" status indicator. Backend worker system downloads placeholder models from poly.pizza, stores them in models/ directory, and serves them via /api/hologram routes. Recursive texture disposal prevents GPU memory leaks. Chat history automatically clears on page exit using navigator.sendBeacon(). Route is publicly accessible at /car-hologram. Standalone infinite viewers: G37 (/g37-hologram.html) with cyan wireframe, Ferrari (/ferrari-hologram.html) with neon pink/red wireframe. World-space bounding box filtering hides chassis/undercarriage parts (Y < -0.15 threshold).
- **Page Transitions**: Smooth 400ms fade and translate animations using `framer-motion` for all route changes.
- **User Profile Management**: Comprehensive profile system with editable fields and form validation.
- **AI Assistant UI**: iMessage-style chat interface with bubble-style messages, typing indicator, and animated AI avatar, styled with cyberpunk theme (cyan primary for user, purple accents for AI).
  - **Cyberpunk Styling**: User messages in cyan (bg-primary), AI messages in purple accent, cyan send button, purple typing indicator
  - **Chat Input**: Pill-shaped input with cyan + button popover for attachments (Photo/Video, Camera, Microphone)
  - **On-Demand Permissions**: Camera and microphone only request access when user clicks the respective buttons
  - **File Previews**: Thumbnail previews with hover-to-remove functionality, enforces 5-file maximum
  - **Privacy-First**: All media streams immediately stopped after use to prevent persistent recording
  - **Smart Navigation**: AI intelligently redirects users to Parts Finder, Car Finder, or International Parts Finder based on intent, with clickable markdown links
  - **Markdown Support**: React-markdown with remark-gfm renders AI responses with clickable navigation links using wouter routing
- **Maintenance History Import**: Three-method import system for populating maintenance records with AI assistance.
  - **Photo Receipt Analysis**: OpenAI Vision API extracts service data (date, mileage, cost, parts, service type) from uploaded receipt images with retry logic and Zod validation
  - **Conversational Import**: Chat-based natural language input where AI parses maintenance descriptions into structured records
  - **VIN Auto-Fill**: NHTSA API integration provides one-click vehicle information lookup (make, model, year, engine specs) when adding vehicles
  - **Data Normalization**: Robust parsing handles mileage formats (45k→45000, 12.5k→12500, 30km→30, comma-separated values) and cost formats ($45.99, currency symbols, decimals)
  - **Dashboard Integration**: All imported records automatically populate Cost Trends and Service Frequency graphs via existing /api/maintenance/recent endpoint
  - **Receipt Analyzer Service**: Dedicated backend service with p-retry exponential backoff, structured AI prompts, and comprehensive error handling
- **VIN Decoder Integration**: Vehicle form includes auto-fill button using free NHTSA vPIC API to instantly populate make, model, year, and engine specifications from VIN, with uppercase normalization and validation.
- **Multilingual Support**: i18n infrastructure with language selector and persistent preference.
- **Payment Integration**: Stripe Elements for multi-payment method processing with real-time feedback.

### Backend Architecture

**Framework**: Express.js server with TypeScript, modular, route-based architecture.
**Authentication**: OpenID Connect (OIDC) integration with Replit Auth via Passport.js, using session-based authentication.
**Data Layer**: Three-tier architecture for abstraction and separation of concerns.
**API Design**: RESTful endpoints for authentication, vehicle management, maintenance records, templates, and user-generated reels with object storage, protected with authentication middleware.
**Object Storage**: Replit Object Storage (GCS) integration for user-uploaded video content with ACL-based access control, presigned upload URLs, and canonical path normalization.
**Session Management**: PostgreSQL-backed sessions using `connect-pg-simple`, with a 7-day TTL.
**AI Service**: GPT-5 streaming chat with enhanced conversational personality. Function tools include vehicle data access, maintenance stats, smart navigation (suggest_parts_finder, suggest_car_finder, suggest_international_parts), and NHTSA vehicle database integration (VIN decoder, vehicle models lookup). Personality is friendly and conversational, matching response style to user input.
**Vehicle Database Service**: Integration with NHTSA vPIC API (free government database) providing VIN decoding, vehicle specifications lookup, and make/model searches. No API key required.
**Spotify Service**: Integration with Spotify Web API using Client Credentials OAuth flow for music track search. Features token caching (60-min TTL), track search endpoint (/api/spotify/search), and metadata retrieval (track names, artists, album art, preview URLs, external URLs). Credentials stored as SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET environment variables.

### Data Storage

**Database**: PostgreSQL (via Neon serverless driver).
**ORM**: Drizzle ORM for type-safe database operations with TypeScript inference.
**Schema Design**: `users`, `sessions`, `vehicles`, `maintenanceTemplates`, `maintenanceRecords`, `vehicleMileageLogs`, `aiChatMessages`, `aiInsights`, `internationalParts`, `userReels` (with Spotify metadata fields).
**Migrations**: Managed through Drizzle Kit.
**Validation**: Shared Zod schemas for consistent validation.

### Authentication & Authorization

**Strategy**: Replit OAuth using OpenID Connect (OIDC).
**Session Security**: HTTP-only, secure cookies.
**Authorization**: Resource-based access control ensuring users only access their own data.

## External Dependencies

### Third-Party Services

**Replit Authentication**: OAuth provider.
**Neon Database**: Serverless PostgreSQL hosting.
**OpenAI**: GPT-5 and Vision API for AI Assistant.
**Stripe**: Payment processing.
**Spotify Web API**: Music track search and metadata for reels music selection.

### Key NPM Packages

**UI & Styling**: `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `lucide-react`, `framer-motion`, `recharts`, `react-markdown`, `remark-gfm`.
**Data & Forms**: `@tanstack/react-query`, `react-hook-form`, `zod`, `drizzle-orm`, `drizzle-zod`, `date-fns`, `i18next`, `react-i18next`.
**Backend**: `express`, `passport`, `openid-client`, `express-session`, `connect-pg-simple`, `@neondatabase/serverless`, `multer`.
**3D Graphics**: `three`, `@react-three/fiber`, `@react-three/drei`.
**Development**: `vite`, `typescript`, `tsx`, `@replit/*`.

### Environment Variables Required

- `DATABASE_URL`
- `SESSION_SECRET`
- `ISSUER_URL`
- `REPL_ID`
- `NODE_ENV`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `OPENAI_API_KEY`