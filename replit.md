# AutoRAY - Comprehensive Automotive Platform

### Overview
AutoRAY is a comprehensive automotive platform integrating vehicle maintenance tracking, AI-powered predictive maintenance (EvoSync), social features (Vizo - automotive TikTok), a mechanic marketplace, real-time messaging, and a used car marketplace. The project aims to provide a holistic solution for vehicle owners, mechanics, and car enthusiasts, enhancing the automotive experience through technology.

### User Preferences
The user prefers a structured, iterative development approach. They value clear communication on bug fixes and feature implementations, including the problems resolved, solutions applied, and specific files modified. The user expects explicit confirmation of completion for tasks and detailed explanations of how new features or fixes function, particularly regarding security implications and cross-component interactions. They want the agent to prioritize architectural decisions and ensure data integrity, especially in critical systems like messaging and booking. The user prefers that all changes are thoroughly tested and verified against initial problems.

### System Architecture
The platform utilizes a modern web stack with **React 19, Wouter, Radix UI, and Tailwind CSS** for the frontend, ensuring a responsive and intuitive user interface. The backend is built with **Express.js** and **TypeScript**, interacting with a **PostgreSQL (Neon)** database via **Drizzle ORM**. Real-time functionalities, such as messaging, are powered by **WebSockets**. User authentication is handled through **Replit OAuth** with **Passport.js** and PostgreSQL for session persistence.

Key architectural decisions include:
- **Conversation Keying**: Each conversation is uniquely identified by a (mechanicId, userId) pair, ensuring 1:1 correspondence. Each booking generates a dedicated conversation.
- **Message Model**: `chatMessages` schema includes `senderRole` ("client" or "mechanic"), `receiverId` for bidirectional routing, and `type` ("text" or "booking_receipt"). Booking confirmations are stored as structured message records, not raw JSON.
- **Message Alignment**: UI logic consistently aligns messages based on `senderId` versus `currentUserId` for both user and mechanic views.
- **Unread Status**: Tracked per-conversation and per-user, with badge updates upon message arrival and clearance upon viewing.
- **Channel Isolation**: Messaging system explicitly separates Vizo (social/AI) and Mechanic (booking/direct) conversations using a `channel` field, preventing cross-contamination.
- **AI Context Management**: EvoSync AI chat leverages full conversation history for improved context.
- **Robust Cache Invalidation**: Comprehensive React Query cache invalidation ensures real-time UI updates for bookings and messages across dashboards.
- **Dashboard-Maintenance Sync**: Shared `useVehicleHealth` hook provides system health, predictions, and proactive insights data. SSE events from `usePredictionSSE` invalidate maintenance queries (`/api/maintenance/*`) alongside health queries, ensuring real-time synchronization between Dashboard and Maintenance Plan without redundant refetch storms.
- **Service Catalog**: A comprehensive database of 60+ automotive services across 11 categories, including market-accurate pricing.

### External Dependencies
- **Database**: PostgreSQL (Neon)
- **Object Storage**: Google Cloud Storage
- **Authentication**: Replit OAuth (via Passport.js and OpenID Connect)
- **Payments**: Stripe
- **Artificial Intelligence**: OpenAI API