# AutoRAY - AI-Powered Vehicle Maintenance Platform

## Overview
AutoRAY is an AI-powered vehicle maintenance tracking platform for gas, electric, and hybrid vehicles. It offers an Apple-inspired user experience with an AI Assistant, EvoSync, for predictive maintenance and intelligent insights. The platform aims to be a leading solution for vehicle owners through comprehensive vehicle management, interactive data visualization, and a premium, AI-driven experience, focusing on market potential and advanced functionalities.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform features an Apple-inspired glassmorphism aesthetic with frosted glass effects, backdrop blur, semi-transparent surfaces, and rounded corners, complemented by 5 animated gradient themes. Key UI components include:
- **Dashboard Analytics**: Interactive Recharts graphs with a cyberpunk aesthetic, integrating EvoSync AI Insights for predictive maintenance, system health scores, long-term forecasts, and predictive analytics, presented in glassmorphism cards with neon accents.
- **Mileage-Based Service Alerts**: Priority-filtered dashboard alerts with an intelligent oil interval system.
- **Full Maintenance Plan**: Universal mileage-based recommendations with a cyberpunk glassmorphism design.
- **Vizo Clips**: A TikTok-style user-generated content platform with a premium glassmorphism aesthetic, vertical scrolling, and social features.
- **Landing Page**: A Cluely-style redesign with Apple-style scroll animations and detailed feature showcases.
- **Car Finder**: Integrates multiple marketplaces with intelligent parsing and advanced filters.
- **VizoTech Knowledge Grid**: A comprehensive AI-powered automotive reference with a 4-tab navigation system featuring cyberpunk glassmorphism UI.
- **Parts Finder**: AI-powered price sorting with "AI Best Price" recommendations, including an international parts finder.
- **3D Holographic Visualization**: An advanced search-based hologram viewer for interactive 3D vehicle models.
- **AI Assistant UI (EvoSync)**: An iMessage-style chat interface with a cyberpunk theme, supporting multi-source file uploads and integrated with predictive maintenance tools.
- **Maintenance Entry & Import**: Consolidated interface for manual entry, photo import (via OpenAI Vision API), and text import.
- **VIN Decoder Integration**: Auto-fills vehicle information using the NHTSA vPIC API.
- **Multilingual Support**: Full i18n infrastructure across all features in English, Spanish, and Chinese.
- **Payment Integration**: Stripe Elements for multi-payment method processing.
- **User Profile System**: A LinkedIn-style professional profile with verification and role-based badges.
- **@Username Social System**: Complete Instagram-style @mention autocomplete, verified badges, profile hover cards, and friend discovery with suggested users.
- **Friend Request System**: Complete friend request workflow with accept/decline buttons and real-time status updates.
- **Vizo Messages (Instagram-style)**: Follow-based messaging system where following enables instant messaging without mutual follow requirement, with persistent conversations.
- **Chat Message Status & Image Support**: Message status tracking (sent/delivered/read) with visual indicators, image upload capability, and per-room typing indicators.

### Technical Implementations
- **Frontend**: React with TypeScript, Vite, Wouter, Shadcn UI (Radix UI + Tailwind CSS), TanStack Query, React Hook Form with Zod validation. Styling uses Tailwind CSS with custom glassmorphism utilities.
- **Backend**: Express.js server with TypeScript, modular, route-based architecture. OIDC authentication with Replit Auth via Passport.js and PostgreSQL sessions. RESTful APIs support maintenance, predictions, system health, forecasts, analytics, and social features. Replit Object Storage for user uploads.
- **Vizo Messaging**: Custom queryFn pattern for loading messages, auto-creates conversations on follow, separate from Mechanic messaging.
- **Chat Messaging System (Mechanic)**: Independent from Vizo with separate message tables, endpoints, and notification handling, including message status and image upload.
- **AI Service**: GPT-5 streaming chat with comprehensive function tools, including vehicle data access, smart navigation, intelligent car recommendations, VIN decoding, and predictive maintenance tools.
- **Database**: PostgreSQL (Neon serverless driver) with Drizzle ORM. Schema includes core tables, social tables, chat tables, and predictive maintenance tables. Message tables include status, readAt, deliveredAt, imageUrl, type fields for full delivery/read tracking. Users table extended with social arrays.
- **Authentication**: Replit OAuth using OpenID Connect (OIDC) with HTTP-only, secure cookies, and resource-based access control.

### Feature Specifications
- **Mechanic Marketplace Search Bar**: Redesigned with a single horizontal row layout, premium glassmorphism styling, and optimized layout.
- **Service Catalog System**: Comprehensive 60+ services across 11 system categories (Engine System, Electrical System, Brake System, Suspension & Steering, Transmission & Drivetrain, HVAC & Cooling, Exhaust & Emissions, Tire & Wheel, General Maintenance, Additional Services, EV & Hybrid) with market-accurate pricing, labor hours, searchable interface, category filters, expandable sections, editable pricing/labor fields, and toggle enable/disable. Includes EV/Hybrid-specific services and Smog Check. Integrated into mechanic onboarding for shop setup.
- **Mechanic Onboarding**: Multi-step form with business details, location (lat/lon optional), and integrated Services & Pricing Catalog for service selection and pricing configuration during shop setup.
- **Mechanic Dashboard**: Redesigned with a RepairPal-inspired layout, including shop header, quick stat cards, customer activity analytics, quick action buttons, AI tools, and an active jobs table.
- **Mechanic Bookings & Appointments Page**: Complete redesign with a page header, search bar, filter bar, professional card grid layout for bookings, and a detailed booking details modal.
- **Messaging System Separation**: Vizo Messaging and Mechanic Messaging are completely independent with separate database tables, ensuring no cross-contamination. This includes message delivery & read status tracking and image upload functionality.
- **Route Organization Fix**: Fixed route ordering in App.tsx to place specific routes (`/mechanics/new`) before catch-all dynamic routes (`/mechanic/:id`) to prevent route conflicts.

## External Dependencies

### Third-Party Services
- **Replit Authentication**: OAuth provider.
- **Neon Database**: Serverless PostgreSQL hosting.
- **OpenAI**: GPT-5 for predictive maintenance generation, streaming chat, and Vision API for photo imports.
- **Stripe**: Payment processing.
- **NHTSA vPIC API**: Vehicle information lookup and VIN decoding.

### Key NPM Packages
- **UI & Styling**: `@radix-ui/*`, `tailwindcss`, `lucide-react`, `framer-motion`, `recharts`, `react-markdown`, `remark-gfm`.
- **Data & Forms**: `@tanstack/react-query`, `react-hook-form`, `zod`, `drizzle-orm`, `drizzle-zod`.
- **Backend**: `express`, `passport`, `openid-client`, `express-session`, `connect-pg-simple`, `@neondatabase/serverless`.
- **3D Graphics**: `three`, `@react-three/fiber`, `@react-three/drei`.
- **Internationalization**: `i18next`, `i18next-browser-languagedetector`, `react-i18next`.
- **File Upload**: `multer` for multipart form data handling.