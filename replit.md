# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview
AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles. Its core purpose is to provide an Apple-inspired user experience with an AI Assistant, EvoSync, offering predictive maintenance and intelligent insights. The platform aims to be a leading-edge solution for vehicle owners through comprehensive vehicle management, interactive data visualization, and an emphasis on a premium, AI-driven experience.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform features an Apple-inspired glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners. It includes 5 animated gradient themes (Cyberpunk, Ocean Blue, Sunset, Matrix, Purple Haze) that persist via localStorage. Key UI components include:
- **Dashboard Analytics**: Interactive Recharts graphs, responsive design, and a cyberpunk aesthetic. Integrates EvoSync AI Insights for real-time predictive maintenance forecasts, smart analytics, anomaly detection alerts, and quick actions.
- **Mileage-Based Service Alerts**: Priority-filtered maintenance alerts on the dashboard, integrating an intelligent oil interval system for personalized schedules.
- **Full Maintenance Plan**: Comprehensive overview of universal mileage-based recommendations for all vehicles with a cyberpunk glassmorphism design.
- **Vizo Clips**: A TikTok-style user-generated content platform with a premium glassmorphism aesthetic, vertical scrolling, and functional social features (likes, comments, shares, follow/unfollow). Features a modern collapsible sidebar and enhanced reel cards with gradient outlines.
- **Landing Page**: A Cluely-style redesign with a clean, minimal, centered layout, Apple-style scroll animations using `framer-motion`, and detailed feature showcases including EvoSync, advanced features, benefits, testimonials, pricing, and an FAQ section.
- **Car Finder**: Integrates multiple marketplaces with intelligent parsing, advanced filters, and dealership recommendations.
- **VizoTech Knowledge Grid**: "Ready for the Future?" - A comprehensive AI-powered automotive reference with a 4-tab navigation system featuring cyberpunk glassmorphism UI with neon glow effects. **Tab 1 - Parts Categories**: 137 components across 20 major systems (Engine, Cooling, Fuel, Ignition, Transmission, Brake, Electrical, Hybrid/EV, Performance, Suspension, Steering, HVAC, Intake & Air Filtration, Lighting, Tires & Wheels, Exhaust & Emissions, Body & Exterior, Interior & Controls, Sensors & ADAS Safety, Diagnostics & Vehicle Electronics) with advanced filtering (vehicle type: Gas/Hybrid/EV/Diesel/Performance, difficulty: Beginner/Intermediate/Advanced, sort by name/cost) and cross-category search. Each part includes 10+ detailed fields (function, location, how it works, symptoms of failure, maintenance interval, cost, difficulty, related parts, safety warnings, vehicle compatibility, **Performance Impact** - real-world effects on acceleration/handling/power with cyan gradient neon styling, **Sports Car Variations** - high-performance upgrades with brand names and specs in orange gradient neon styling). All 137 parts feature comprehensive professional automotive terminology that remains beginner-friendly, with real brand examples (Brembo, Öhlins, Garrett, Bilstein, KW, AEM, Walbro, etc.). **Tab 2 - Performance Metrics**: 11 comprehensive performance metrics with detailed explanations (Horsepower, Torque, 0-60 MPH, Quarter Mile, Top Speed, Lateral G-Force, Braking Distance, Power-to-Weight Ratio, Turbo/Supercharger Boost, Redline, Gear Ratios). **Tab 3 - EV Performance & Technical Metrics**: 9 in-depth EV technology topics covering battery chemistry types (NMC, LFP, NCA, Solid State), charging systems (Level 1/2, DC Fast Charging), regenerative braking, electric motor torque, power electronics, battery thermal management, range optimization, safety systems, and battery degradation. **Tab 4 - Maintenance Interval Database**: Comprehensive service schedules by vehicle type (Gas, Hybrid, EV, Sports) across 4 major categories (Engine & Fluids, Brake System, Tires & Wheels, Electrical & Battery) with interval recommendations and important notes.
- **Parts Finder**: AI-powered price sorting with "AI Best Price" recommendations.
- **International Parts Finder**: Global OEM and manufacturer parts sourcing with filters.
- **3D Holographic Visualization**: An advanced search-based hologram viewer allowing users to view their vehicles in 3D with holographic materials, customizable wireframe colors, and functional parts toggles, including live interactive 3D previews on vehicle cards.
- **AI Assistant UI**: An iMessage-style chat interface with a cyberpunk theme, bubble messages, typing indicators, an animated AI avatar, and smart navigation. Supports multi-source file uploads.
- **Maintenance Entry & Import**: A consolidated three-tab interface for manual entry, photo import (via OpenAI Vision API), and text import (conversational AI parsing).
- **VIN Decoder Integration**: Auto-fills vehicle information using the NHTSA vPIC API.
- **Multilingual Support**: i18n infrastructure.
- **Payment Integration**: Stripe Elements for multi-payment method processing.
- **User Profile System**: A LinkedIn-style professional profile with verification badges and role-based badges.

### Technical Implementations
- **Frontend**: React with TypeScript, Vite, Wouter (routing), Shadcn UI (Radix UI + Tailwind CSS), TanStack Query, React Hook Form with Zod validation. Styling uses Tailwind CSS with custom glassmorphism utilities and electric cyan/purple accents.
- **Backend**: Express.js server with TypeScript, modular, route-based architecture. OIDC authentication with Replit Auth via Passport.js and PostgreSQL sessions. RESTful APIs, including `/api/maintenance/upcoming` for predictive maintenance and an intelligent oil interval system. Replit Object Storage for user uploads.
- **AI Service**: GPT-5 streaming chat with function tools for vehicle data access, maintenance stats, smart navigation, and intelligent car recommendations.
- **Database**: PostgreSQL (Neon serverless driver) with Drizzle ORM for type-safe operations. Schema includes `users`, `vehicles`, `maintenanceRecords`, `userVizos`, `vizoLikes`, `vizoComments`, and `userFollows`. Drizzle Kit for migrations.
- **Authentication**: Replit OAuth using OpenID Connect (OIDC) with HTTP-only, secure cookies, and resource-based access control.

## External Dependencies

### Third-Party Services
- **Replit Authentication**: OAuth provider.
- **Neon Database**: Serverless PostgreSQL hosting.
- **OpenAI**: GPT-5 and Vision API.
- **Stripe**: Payment processing.
- **Spotify Web API**: Music track search and metadata.
- **NHTSA vPIC API**: Vehicle information lookup and VIN decoding.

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