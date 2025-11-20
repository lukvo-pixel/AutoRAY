# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview
AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles, featuring the EvoSync AI Assistant for predictive maintenance and intelligent insights. The platform boasts an Apple-inspired glassmorphism UI, comprehensive vehicle management with AI-driven predictions, interactive data visualization, and an ambition to provide a leading-edge solution for vehicle owners.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform utilizes an Apple-inspired glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners. **Theme System**: Features 5 animated gradient themes (Cyberpunk, Ocean Blue, Sunset, Matrix, Purple Haze) with subtle background animations and ambient glow effects, accessible via palette icon dropdown in the top-right. Themes persist in localStorage and automatically adapt all UI components. Key UI components include:
- **Dashboard Analytics**: Interactive Recharts graphs for cost trends and service frequency, responsive design, and a cyberpunk aesthetic. Features trending cars from social media and AI-driven upcoming maintenance predictions with urgency indicators. **EvoSync AI Insights Integration**: Prominent AI insights section displaying real-time predictive maintenance forecasts and smart analytics directly on the dashboard. Shows up to 3 AI-generated predictions with priority badges (high/medium/low), estimated costs, and due dates. Displays anomaly detection alerts with severity indicators (high/medium/low) including cost trends and unusual patterns. Features quick action buttons to talk to EvoSync about specific insights or log maintenance. Automatically caches AI predictions and analytics with 12-hour expiration, fetched from `/api/ai/predictions-cache` and `/api/ai/analytics-cache` endpoints. Provides direct links to full AI Assistant tabs for detailed analysis.
- **Mileage-Based Service Alerts**: Priority-filtered maintenance alerts card on dashboard showing critical/overdue items first (red), then due-soon items (yellow), then routine maintenance (green, max 3 items). Integrates with intelligent oil interval system to display personalized maintenance schedules.
- **Vizo Clips**: A user-generated content platform with TikTok-style vertical scrolling and premium glassmorphic aesthetic. **Navigation**: Modern collapsible sidebar design with gradient text (blue→purple) parent "Vizo Clips" section containing three child pages (Feed, My Vizo, Network). Features smooth 300ms chevron rotation animation using single ChevronDown icon, neon-colored icons (FiFilm blue, FiUser purple, FiUsers pink), and accessible Button asChild pattern for keyboard navigation. Starts collapsed by default, expanding when clicked. **Modern Feed UI (TikTok/Reels-Inspired)**: Single glassmorphic "Vizo Feed" pill replacing old tab bar, featuring gradient background (cyan→purple), backdrop-blur-2xl, dual glow effects (cyan/purple shadows), and gradient text (cyan→white→purple). Delete button removed from main feed for cleaner UX. **Enhanced Reel Cards**: Centered containers (max-w-420px) with gradient outline glows (cyan→purple with blur), glassmorphic surface (rounded-3xl, bg-rgba, backdrop-blur-3xl), deep shadows for depth, and smooth transitions. **Premium Action Buttons**: Grouped in glassmorphic pill container with rounded-full styling, enhanced neon hover states (cyan glow for comments, purple for share, red ring when liked), NO scale transforms (design compliance), proper Button size="icon" dimensions, and optimistic UI updates. **Visual Design**: Features animated gradient canvas background with dynamic HSL color shifting and ambient glow circles, glassmorphic media frame (rounded-3xl with inset-8 padding), enhanced profile overlay with gradient backgrounds and drop-shadow typography, and minimal progress indicator pips showing current position. **Micro-Interactions**: Includes color/glow/ring effects on hover/active states (no scaling per design guidelines), pulse effects on liked items, smooth transitions between vizos (duration-300 ease-out), and glassmorphic comments drawer with backdrop-blur-3xl. **Core Features**: Photo/video uploads with automatic Spotify audio playback, functional like button with optimistic updates (red heart + glow when liked), comments system with real-time updates, share functionality using Web Share API with clipboard fallback, clickable user profiles, and integrated Spotify music selection. Includes proper audio cleanup and state management to prevent memory leaks. **Social Networking**: Full follow/unfollow system with follow buttons in Vizo Clips profile dialogs, My Vizo Clips page showing only user's own vizos with delete functionality, and Network page displaying followed users with unfollow capability and follower/following counts. Implements optimistic UI updates and proper error handling.
- **Landing Page**: Features Apple-style scroll animations using `framer-motion` and detailed feature showcases.
- **Car Finder**: Integrates multiple marketplaces with intelligent parsing, advanced filters, and dealership recommendations.
- **Parts Encyclopedia**: An extensive automotive knowledge base with 80+ vehicle components across 14 major systems (Engine, Cooling, Fuel, Ignition, Transmission & Drivetrain, Brake, Suspension & Steering, Electrical, Exhaust & Emissions, HVAC, Tires & Wheels, Body/Interior/Safety, Computer/Sensors/ADAS, Hybrid/EV High-Voltage). Each entry provides comprehensive 10-point information: function, location, how it works, symptoms of failure, maintenance interval, cost estimates, difficulty level, related parts, and critical safety warnings. Includes modern vehicle technology: ADAS sensors, adaptive cruise control, lane assist, parking sensors, backup cameras, radar systems, plus complete hybrid/EV coverage (HV battery, inverter, electric motor, regenerative braking, charge port, DC-DC converter, power electronics). Category-based UI with responsive grid layout for easy browsing.
- **Parts Finder**: AI-powered price sorting, prioritizing low-tier retailers and highlighting "AI Best Price" recommendations.
- **International Parts Finder**: Sourcing OEM and manufacturer parts globally with country/manufacturer filters and detailed parts information.
- **3D Holographic Visualization**: An advanced search-based hologram viewer allowing users to view vehicles in 3D with holographic materials, customizable wireframe colors, and functional parts toggles. **Vehicle Selector Feature**: If users have 2+ vehicles in their garage, a dropdown selector automatically appears, allowing them to switch between their own cars' 3D models. **3D Model Preview**: Each vehicle card on the "My Vehicles" page displays a live, interactive 3D hologram preview that auto-rotates and is clickable to view in full-screen mode. Custom user-uploaded models supported (MagiScan .glb files). Available models include Acura ILX, TLX, RLX, MDX, Infiniti G37, Toyota Corolla, Prius, and performance cars.
- **AI Assistant UI**: An iMessage-style chat interface with a cyberpunk theme, bubble-style messages, typing indicators, animated AI avatar, and smart navigation based on user intent. Supports multi-source file uploads with previews and privacy-first media handling.
- **Maintenance Entry & Import**: Consolidated three-tab interface on the Add Maintenance page for entering records: Manual Entry (traditional form), Photo Import (receipt analysis via OpenAI Vision API), and Text Import (conversational AI parsing). All methods share the same vehicle selector and properly invalidate the query cache upon success.
- **VIN Decoder Integration**: Auto-fills vehicle information using the NHTSA vPIC API.
- **Multilingual Support**: i18n infrastructure with language selection.
- **Payment Integration**: Stripe Elements for multi-payment method processing.
- **User Profile System**: LinkedIn-style professional profile with large avatar (132x132px), verification badges when profile picture is uploaded, and role-based badges (e.g., Founder badge with crown emoji and gradient styling) displayed prominently on profile page and sidebar.

### Technical Implementations
- **Frontend**: React with TypeScript, Vite, Wouter for routing, Shadcn UI (Radix UI + Tailwind CSS) for components, TanStack Query for state management, React Hook Form with Zod validation. Styling uses Tailwind CSS with custom glassmorphism utilities and a primary electric cyan color with purple accents for AI features. Typography uses Inter and Roboto Mono.
- **Backend**: Express.js server with TypeScript, modular, route-based architecture. OIDC authentication with Replit Auth via Passport.js and PostgreSQL-backed sessions. RESTful APIs for all platform features including `/api/maintenance/upcoming` for predictive maintenance tracking based on service history. **Intelligent Oil Interval System**: Calculates personalized oil change intervals based on oil type (Conventional: 3k mi, Synthetic Blend: 5k mi, Full Synthetic: 7.5k mi) and driving behavior (Highway: +1.5k, City: -1k, Aggressive: -1.5k, Towing: -2k). Enforces 6,000-mile absolute overdue cap for safety. Status progression: upcoming → due_soon (20% of interval remaining) → overdue (past interval or 6k miles). Replit Object Storage for user-uploaded content.
- **AI Service**: GPT-5 streaming chat with function tools for vehicle data access, maintenance stats, smart navigation, and intelligent car recommendations based on budget, needs, and preferences.
- **Database**: PostgreSQL (Neon serverless driver) with Drizzle ORM for type-safe operations. Schema includes `users`, `vehicles` (with `oilType` and `drivingBehavior` fields for intelligent interval calculation), `maintenanceRecords`, `userVizos`, `vizoLikes`, `vizoComments`, `userFollows` (with unique composite index on (followerId, followingId) to prevent duplicates), etc. Drizzle Kit for migrations. Vizo interactions use optimistic updates with proper rollback on failure.
- **Authentication**: Replit OAuth using OpenID Connect (OIDC) with HTTP-only, secure cookies and resource-based access control.

## External Dependencies

### Third-Party Services
- **Replit Authentication**: OAuth provider.
- **Neon Database**: Serverless PostgreSQL hosting.
- **OpenAI**: GPT-5 and Vision API for AI Assistant and receipt analysis.
- **Stripe**: Payment processing.
- **Spotify Web API**: Music track search and metadata for vizos.
- **NHTSA vPIC API**: Vehicle information lookup and VIN decoding (free, no API key).

### Key NPM Packages
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `lucide-react`, `framer-motion`, `recharts`, `react-markdown`, `remark-gfm`.
- **Data & Forms**: `@tanstack/react-query`, `react-hook-form`, `zod`, `drizzle-orm`, `drizzle-zod`.
- **Backend**: `express`, `passport`, `openid-client`, `express-session`, `connect-pg-simple`, `@neondatabase/serverless`.
- **3D Graphics**: `three`, `@react-three/fiber`, `@react-three/drei`.

### Environment Variables Required
- `DATABASE_URL`
- `SESSION_SECRET`
- `ISSUER_URL`
- `REPL_ID`
- `NODE_ENV`
- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `OPENAI_API_KEY`