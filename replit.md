# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview
AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles, offering an Apple-inspired user experience with an AI Assistant, EvoSync, for predictive maintenance and intelligent insights. The platform aims to be a leading solution for vehicle owners through comprehensive vehicle management, interactive data visualization, and a premium, AI-driven experience, focusing on market potential and advanced functionalities.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform features an Apple-inspired glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners, complemented by 5 animated gradient themes. Key UI components include:
- **Dashboard Analytics**: Interactive Recharts graphs with a cyberpunk aesthetic, integrating EvoSync AI Insights for predictive maintenance forecasts, smart analytics, anomaly detection, and quick actions, displaying severity indicators, failure risk percentages, estimated costs, and timeframes.
- **Predictive Maintenance Page**: A dedicated four-tab interface at `/predictive-maintenance` for detailed predictions, system health visualizations (radar chart), long-term forecasts (30,000+ miles), and comprehensive analytics. All tabs feature cyberpunk glassmorphism styling with neon accents and multilingual support.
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

### Technical Implementations
- **Frontend**: React with TypeScript, Vite, Wouter, Shadcn UI (Radix UI + Tailwind CSS), TanStack Query, React Hook Form with Zod validation. Styling uses Tailwind CSS with custom glassmorphism utilities and electric cyan/purple accents.
- **Backend**: Express.js server with TypeScript, modular, route-based architecture. OIDC authentication with Replit Auth via Passport.js and PostgreSQL sessions. RESTful APIs support maintenance, predictions, system health, forecasts, and analytics. Replit Object Storage for user uploads.
- **AI Service**: GPT-5 streaming chat with comprehensive function tools, including vehicle data access, smart navigation, intelligent car recommendations, VIN decoding, and predictive maintenance tools (`generate_predictive_maintenance`, `get_predictive_maintenance`, `get_system_health`, `suggest_predictive_maintenance`).
- **Database**: PostgreSQL (Neon serverless driver) with Drizzle ORM. Schema includes core tables (`users`, `vehicles`, `maintenanceRecords`, `userVizos`) and new predictive maintenance tables (`predictiveMaintenancePredictions`, `systemHealthScores`, `maintenanceForecasts`, `predictiveAnalytics`) with UUID-based varchar IDs and Drizzle Kit for migrations.
- **Authentication**: Replit OAuth using OpenID Connect (OIDC) with HTTP-only, secure cookies, and resource-based access control.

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