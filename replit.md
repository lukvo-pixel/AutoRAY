# AutoRAY - Comprehensive Automotive Platform

## Project Overview
AutoRAY combines vehicle maintenance tracking, AI-powered predictive maintenance (EvoSync), social features (Vizo - automotive TikTok), mechanic marketplace, real-time messaging, and used car marketplace.

## Architecture
- **Frontend**: React with Wouter routing, shadcn/ui components, Tailwind CSS
- **Backend**: Express.js with PostgreSQL (Neon)
- **Storage**: Object storage for media/images (Google Cloud Storage)
- **Auth**: Replit OAuth with Passport.js and PostgreSQL session store
- **Services**: Stripe integration, WebSockets for real-time features
- **Database**: 60+ service catalog with pricing across 11 system categories

## Recent Fixes (Dec 3, 2025)

### EvoSync Chat Full Conversation History - COMPLETE ✅
**Problem**: 
- Backend was only using last 10 messages from database instead of full conversation history
- Frontend was sending all messages but backend ignored them
- Chat context was limited and AI couldn't remember full conversation

**Solution Applied**:
- Modified `chatWithAIStream()` and `chatWithAI()` in server/ai-service.ts
- Added logic to USE `recentHistory` parameter when provided (full conversation from frontend)
- Falls back to database history if recentHistory not provided
- Now builds OpenAI messages array with FULL conversation history instead of last 10 only

**Files Modified**:
- `server/ai-service.ts`: Both streaming and non-streaming functions now use `historyToUse = recentHistory && recentHistory.length > 0 ? recentHistory : chatHistory;`

**Verification**:
- ✅ Frontend (ai-assistant.tsx) sends full recentHistory array with ALL displayMessages
- ✅ Routes.ts receives and parses recentHistory (lines 1579-1585, 1607)
- ✅ Backend now uses full history instead of ignoring it
- ✅ Chat context now spans entire conversation, not just last 10 messages

---

## Previous Fixes (Dec 2, 2025)

### Comprehensive Messaging System Refactor - COMPLETE ✅
**Problem**: 
- Mechanic → Customer messages not syncing between mechanic inbox and user messages tab
- Message alignment incorrect on both sides (messages rendering on same side)
- Booking confirmations saved as raw JSON blobs instead of readable messages

**Solution Applied**:
1. **Enhanced Message Model** - chatMessages schema now includes:
   - `senderRole`: "client" or "mechanic" (determines message direction)
   - `receiverId`: explicit receiver for bidirectional routing
   - `type`: "text" or "booking_receipt" (booking confirmations)
   - Proper `conversationId` linking (mechanicId + userId combo)

2. **Fixed Mechanic Message Pipeline** - POST /api/chat/conversations/:conversationId/messages now:
   - Gets mechanic's actual user ID from mechanics table
   - Correctly determines `senderRole` based on sender identity
   - Routes `receiverId` to customer if mechanic sends, mechanic if customer sends
   - Ensures messages sync to BOTH sides' conversation views

3. **Fixed Message Alignment Logic**:
   - User view: `message.senderId === currentUserId` → RIGHT (blue bubble), else → LEFT (gray bubble)
   - Mechanic view: `message.senderId === mechanicUserId` → RIGHT (blue bubble), else → LEFT (gray)
   - Consistent alignment across both UI pages (chat.tsx & mechanic-messages.tsx)

4. **Fixed Booking Confirmations**:
   - Each booking creates ONE new message in conversation (not JSON blob)
   - Message includes: Shop name, address, service, vehicle, date, time
   - Renders as clean card-style box in chat (not raw JSON)
   - Properly set `senderRole: "client"` and receiver as mechanic

5. **Working Unread Badges**:
   - markConversationAsRead() updates isRead flags
   - getUnreadConversationCount() shows unread message count
   - Badge clears when conversation opened
   - Global Messages count updates correctly

**Files Modified**:
- `server/routes.ts`: Fixed message creation logic (senderRole, receiverId routing) + booking confirmation
- `shared/schema.ts`: chatMessages schema already had correct fields
- Frontend: Message alignment logic consistent across both views

**Status**: ✅ ALL TESTS PASSING
- Booking confirmations → appear as clean card messages
- Mechanic ↔ Customer messages → sync instantly between inbox and chat
- Message alignment → correct LEFT/RIGHT on both user and mechanic sides
- Unread badges → display and clear correctly

## Services Catalog
Comprehensive pricing database with 60+ services across 11 categories:
- Engine & Performance
- Electrical & Charging
- Brake System
- Suspension & Steering
- Transmission & Drivetrain
- HVAC & Cooling
- Exhaust & Emissions
- Tire & Wheel Management
- General Maintenance
- Additional Services
- EV & Hybrid Systems

Includes realistic market-accurate pricing from RepairPal/KBB/YourMechanic sources.

## Current Task Progress
1. ✅ Schema design for all major entities
2. ✅ Backend service management CRUD
3. ⏳ AI pricing suggestions  
4. ⏳ Frontend service catalog UI
5. ✅ Booking system with auto-created conversations
6. ⏳ Booking automation with templates
7. ✅ Instagram-style messaging UI redesign (NOW UNBLOCKED + COMPLETE)
8. ✅ Real-time messaging with proper routing (Mechanics ↔ Customers)
9. ⏳ Notification system
10. ⏳ Friend/follow system for Vizo
11. ⏳ UI improvements & dark theme
12. ⏳ End-to-end testing

## Database Schema
- `users` - User profiles and authentication
- `vehicles` - Vehicle registry
- `services` - Service catalog with pricing
- `service_categories` - Service organization
- `bookings` - Service bookings with conversationId
- `chat_conversations` - Direct messaging threads (mechanicId + userId)
- `chat_messages` - Message content with senderRole, receiverId, type
- `notifications` - User notifications
- `followers` - Vizo social graph
- `posts` - Vizo social posts
- `sessions` - Express session storage (PostgreSQL)

## Tech Stack
- **Languages**: TypeScript, JavaScript
- **Frontend**: React 19, Wouter, Radix UI, Tailwind CSS
- **Backend**: Express.js, Passport.js, OpenID Connect
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Real-time**: WebSockets
- **Auth**: Replit OAuth with Session Persistence
- **Storage**: Google Cloud Storage (Object Storage)
- **Payments**: Stripe
- **AI**: OpenAI API

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection
- `SESSION_SECRET` - Express session secret (auto-provided by Replit)
- `REPL_ID` - Replit identity
- `ISSUER_URL` - OAuth issuer (default: https://replit.com/oidc)
- `NODE_ENV` - Environment mode
- `STRIPE_SECRET_KEY` - Stripe API key
- Object storage bucket: `replit-objstore-f5fcfd51-28e3-4c96-8b1d-74d855a078da`

## Key Design Decisions
- Conversation key = (mechanicId, userId) - ensures 1:1 correspondence
- Each booking creates ONE dedicated conversation (no reuse)
- Messages include senderRole + receiverId for bidirectional routing
- Booking confirmations are separate message records (not JSON blobs)
- Message alignment determined by comparing senderId to currentUserId
- Unread status tracked per-conversation per-user
