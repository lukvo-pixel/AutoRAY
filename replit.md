# AutoRAI - AI-Powered Vehicle Maintenance Platform

## Overview

AutoRAI is a next-generation, AI-powered vehicle maintenance tracking platform designed to help users manage maintenance records for both gas and electric vehicles. The application combines cutting-edge AI technology with comprehensive vehicle management, featuring the EVO AI Assistant for predictive maintenance, intelligent insights, and natural language interactions. Built with a modern tech stack, it features a futuristic cyberpunk/sci-fi aesthetic with neon cyan accents, deep blacks, and purple highlights for AI features, creating an interface that feels like technology from the near future.

## Recent Enhancements (November 2025)

### Dashboard Analytics (NEW)
- **Interactive maintenance graphs** using Recharts library for data visualization
- **Cost Trends Chart**: Area chart showing maintenance spending over the last 6 months with gradient fill and themed styling
- **Service Frequency Chart**: Bar chart displaying number of services per month with rounded bars
- **Intelligent zero-fill**: Graphs display zeros for months without maintenance records, filling in as data is added
- **Responsive design**: Charts adapt to screen size with consistent 250px height
- **Cyberpunk aesthetic**: Charts use HSL color variables matching the app's futuristic theme
- **Date-based aggregation**: Uses date-fns for reliable month-based grouping and formatting

### Landing Page Enhancements (NEW)
- **Apple-style scroll animations**: Smooth scroll-reveal effects using framer-motion with Apple's signature easing curve [0.4, 0, 0.2, 1]
- **Advanced Features Showcase**: Detailed section highlighting 3D Hologram, Car Finder, Parts Finder, and Analytics with descriptive content
- **Enhanced Benefits Grid**: 9 benefit items with icons, background gradients, and hover effects
- **EVO AI Feature List**: 4 detailed cards showcasing Predictive Maintenance, Natural Conversations, Cost Intelligence, and Smart Recommendations
- **Staggered animations**: Cascade effect with delays (0.05-0.1s) creating smooth, professional transitions
- **IntersectionObserver integration**: Animations trigger at viewport margin: "-100px" for optimal timing
- **Consistent animation pattern**: All sections use opacity 0→1 with y: 30→0 translate for uniform feel
- **Interactive navigation buttons**: Three CTA buttons with smooth scroll and login functionality
  - "Explore Features" - Smooth scroll to features section (id="features-section")
  - "Talk to EvoSync" - Redirects to authentication login
  - "See Demo" - Smooth scroll to EvoSync AI section (id="evosync-section")

### Car Finder (NEW)
- **Multi-marketplace integration** connecting users to 6 major car listing websites:
  - Autotrader (national search)
  - Cars.com (comprehensive filters)
  - CarGurus (deal ratings)
  - Edmunds (expert reviews)
  - CarMax (no-haggle pricing)
  - TrueCar (transparent pricing)
- **Intelligent make/model parsing** with support for multi-word makes (Land Rover, Mercedes-Benz, Rolls-Royce)
- **Make alias normalization** for branded variants (Mercedes-AMG → Mercedes-Benz, Maybach → Mercedes-Benz)
- **Advanced filters**: Year range (from/to), maximum price
- **EVO AI recommendations** providing smart car shopping tips
- **All marketplace links** properly formatted with normalized slugs and query parameters

### File Upload Component (NEW)
- **Multi-source upload support**: Image files, documents, camera capture
- **Real-time preview** for uploaded images with responsive layout
- **Integrated into AI Assistant** allowing EVO to analyze maintenance documents, receipts, and photos
- **Drag-and-drop interface** with file type validation
- **Camera access** for instant photo capture and analysis

### 3D Holographic Visualization
- **Completely redesigned car model** using smooth, organic geometries for a realistic, non-blocky appearance
- **Car body**: Constructed with CapsuleGeometry (chassis), SphereGeometry (all body panels, hood, trunk, cabin), curved windshield and windows
- **Wheels**: Realistic TorusGeometry tires with CylinderGeometry rims featuring 5 detailed spokes per wheel
- **New details**: Side mirrors (SphereGeometry), door handles (CapsuleGeometry), antenna (CylinderGeometry)
- **Lighting**: SphereGeometry for headlights and tail lights with holographic glow materials
- **Materials**: Chrome accents for mirrors/door handles, holographic cyan materials with proper reflections
- All geometries optimized for smooth curves while maintaining interactive performance
- **Fixed Three.js bundling issue** ensuring proper module imports and error handling

### Page Transitions
- **Smooth animations** implemented using framer-motion throughout the entire application
- **400ms fade and translate** animations on all route changes (fade-in with upward slide)
- **AnimatePresence** wrapper ensures smooth exit/enter transitions between pages
- Custom easing curve [0.4, 0, 0.2, 1] for professional, polished feel
- All routes wrapped with PageTransition HOC for consistent UX

### User Profile Management (NEW - November 2025)
- **Comprehensive profile system** with editable user information
- **Profile fields**: First name, last name, email (read-only), phone number, birthday (date picker), bio (multi-line)
- **Optional fields** - Phone, birthday, and bio can be cleared without errors
- **Database schema**: Added phoneNumber (varchar 20), birthday (timestamp), bio (text) to users table
- **Profile page** with form validation using React Hook Form and Zod
- **API endpoints**: GET /api/profile (fetch) and PATCH /api/profile (update) with authentication
- **Smart form handling** - Empty strings converted to undefined for optional fields
- **Sidebar integration** - User name displayed in sidebar, updates in real-time after profile save
- **Profile navigation** - Accessible from sidebar under user section

### AI Assistant Enhancements (November 2025)
- **iMessage-Style Chat Interface** - Complete redesign with bubble-style messages matching Apple Messages app
  - **User messages**: Right-aligned blue bubbles (#007AFF iMessage blue) with white text
  - **AI messages**: Left-aligned gray bubbles (#E9E9EB light / #3A3A3C dark) with EvoAvatar
  - **Bubble design**: Rounded-2xl with small tail effect (rounded-br-sm for user, rounded-bl-sm for AI)
  - **Single-column layout**: Scrollable chat with alternating bubble alignment
  - **70% max width**: Messages constrained for realistic bubble appearance
  - **iMessage typography**: 15px font size matching native Messages app
  - **Clean background**: White/black (#000000) instead of gradient for authentic feel
  - **Typing indicator**: Gray animated dots in bubble format on left side
- **GPT-5 Advanced Model** - Uses OpenAI's latest flagship model (released August 2025) with superior reasoning and multimodal capabilities
- **Real-time Streaming Responses** - Server-Sent Events (SSE) implementation for live AI message streaming
- **Typewriter Effect** - Messages appear character-by-character as AI thinks, creating natural conversation flow
- **Human-like conversational AI** - EvoSync talks like a friendly companion, using contractions, enthusiasm, and warm encouragement
- **Image analysis capability** - Upload up to 5 images for AI analysis using OpenAI Vision API (supports car photos, maintenance receipts, diagnostic screens)
- **Camera & Microphone Permissions** - Optional permission request for advanced features like voice commands and visual analysis
- **Multipart file uploads** - Backend configured with Multer for secure image processing with 10MB limit per file
- **Integrated file upload** - FileUpload component directly connected to chat, files automatically sent with messages
- **Smart message handling** - Send button enabled with files even without text message, auto-clears files after successful send
- **Natural language system prompts** - AI instructed to be supportive, celebratory of maintenance efforts, and genuinely helpful
- **Auto-clear chat history on page close** - Uses beforeunload event with fetch keepalive for reliable cleanup
- **Enhanced UI animations** - Smooth fade-in animations for chat messages, cursor blink effect, pulse glow for AI avatar
- **Floating sparkles avatar** - Smooth float-spin animation for EvoSync AI avatar showing it's always "alive"

### 3D Hologram Rebuild (November 2025)
- **Custom GLSL wireframe shaders** for authentic holographic effect
- **Infinite rotation** with continuous Y-axis animation at 0.003 radians per frame
- **Floating animation** using sine wave vertical movement for dynamic hologram feel
- **Cyan holographic lighting** with PointLight (0x00eaff) at intensity 3
- **Ground ring effect** with transparent cyan material (opacity 0.25) and slow rotation
- **Time-based shader animation** updating uniforms each frame for wave distortion and glow effects
- **Fallback geometry** with hologram shader if GLTF model fails to load
- Completely simplified architecture focusing on wireframe hologram visualization

### Multilingual Support (November 2025)
- **i18n infrastructure** using i18next with React integration and browser language detection
- **Language selector dropdown** in app header with flag icons (English 🇺🇸, Spanish 🇪🇸, Chinese 🇨🇳)
- **Translation files** for English, Spanish (Español), and Chinese (中文)
- **Comprehensive coverage** for common UI, navigation, landing page, dashboard, vehicles, maintenance, AI assistant, and payment sections
- **Persistent language preference** stored in localStorage
- **Ready for expansion** - translation infrastructure allows easy addition of more languages

### Payment Integration (November 2025)
- **Stripe payment processing** supporting multiple payment methods via Stripe Elements
- **Supported payment methods**: Credit/debit cards, PayPal, Apple Pay (through Stripe's automatic payment methods)
- **Backend endpoint** `/api/create-payment-intent` with authentication and amount validation
- **Frontend payment page** with amount input, payment method display, and real-time processing feedback
- **Conditional initialization** - Stripe only initialized when API keys are present (graceful degradation)
- **Error handling** for missing configuration, invalid amounts, and payment failures
- **Multilingual** payment UI using i18n translations
- **Test mode support** - Works with Stripe test keys for development

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool.
**Routing**: Wouter for client-side routing with authentication-based route protection.
**UI Component Library**: Shadcn UI (New York style variant) built on Radix UI primitives, styled with Tailwind CSS. The design system features a futuristic cyberpunk/sci-fi aesthetic with a deep black background, electric cyan primary color, purple AI accents, neon pink for destructive actions, neon green for success, and various glow/shadow effects.
**State Management**: TanStack Query for server state management, data fetching, caching, and synchronization.
**Form Handling**: React Hook Form with Zod validation for type-safe form management.
**Styling**: Tailwind CSS with a custom futuristic color palette, custom CSS variables, glow utilities, and neon borders. Optimized for dark mode.
**Typography**: Inter for UI elements and Roboto Mono for data displays.
**Design Patterns**: Component composition using Radix UI's slot pattern, custom hooks for authentication and mobile detection, centralized query client configuration, and reusable UI components following atomic design principles.

### Backend Architecture

**Framework**: Express.js server with TypeScript, using a modular, route-based architecture.
**Authentication**: OpenID Connect (OIDC) integration with Replit Auth via Passport.js, using session-based authentication with PostgreSQL storage.
**Data Layer**: Three-tier architecture (routes, storage interface, database access) providing abstraction and separation of concerns.
**API Design**: RESTful endpoints for authentication, vehicle management, maintenance records, and maintenance templates. All endpoints are protected with authentication middleware.
**Session Management**: PostgreSQL-backed sessions using `connect-pg-simple`, with a 7-day TTL.

### Data Storage

**Database**: PostgreSQL (via Neon serverless driver).
**ORM**: Drizzle ORM for type-safe database operations, utilizing a schema-first approach with TypeScript inference.
**Schema Design**:
- `users`: OAuth user data.
- `sessions`: Express session storage.
- `vehicles`: Vehicle information, including mileage.
- `maintenanceTemplates`: Reusable service templates with intervals and metadata.
- `maintenanceRecords`: Service history linked to vehicles, users, and templates.
- `vehicleMileageLogs`: History of odometer changes.
**Migrations**: Managed through Drizzle Kit.
**Validation**: Shared Zod schemas (via `drizzle-zod`) for consistent validation across database, API, and frontend.
**Data Relationships**: Users own vehicles, templates, and mileage logs. Vehicles have maintenance records and mileage logs. Maintenance records reference users, vehicles, and optionally templates. Templates can be system-wide or user-specific.

### Authentication & Authorization

**Strategy**: Replit OAuth using OpenID Connect (OIDC).
**Flow**: Redirect to login, OIDC authorization, token exchange, session creation, and user data upsert.
**Session Security**: HTTP-only, secure cookies with environment-variable-backed secret.
**Authorization**: Resource-based access control ensuring users can only access their own data, enforced at the route level.
**Frontend Auth Pattern**: `useAuth` hook for managing authentication state and protecting routes.

## External Dependencies

### Third-Party Services

**Replit Authentication**: OAuth provider.
**Neon Database**: Serverless PostgreSQL hosting.

### Key NPM Packages

**UI & Styling**: `@radix-ui/*`, `tailwindcss`, `class-variance-authority`, `lucide-react`.
**Data & Forms**: `@tanstack/react-query`, `react-hook-form`, `zod`, `drizzle-orm`, `drizzle-zod`, `date-fns`.
**Backend**: `express`, `passport`, `openid-client`, `express-session`, `connect-pg-simple`, `@neondatabase/serverless`.
**Development**: `vite`, `typescript`, `tsx`, `@replit/*`.

### Environment Variables Required

- `DATABASE_URL`
- `SESSION_SECRET`
- `ISSUER_URL`
- `REPL_ID`
- `NODE_ENV`