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

### Messaging System - Channel Separation + Send Functionality + Channel Routing - COMPLETE ✅
**Problems Resolved**:
1. Message send was failing due to incorrect apiRequest parameter order
2. Frontend didn't have proper error handling for send failures
3. Input field wasn't clearing reliably after sending messages
4. Async/await timing issues in mutation callbacks
5. **NEW**: Booking confirmations appearing in Vizo chat (channel cross-contamination)

**Solutions Applied**:

**1. Fixed apiRequest Parameter Order in Frontend**
- Changed from: `apiRequest(url, method, data)` (WRONG)
- Changed to: `apiRequest(method, url, data)` (CORRECT)
- Applied fix to all message send calls in `client/src/pages/chat.tsx`

**2. Added Explicit Channel Field to Message Schemas**
- **vizoMessages table**: Added `channel` field (default: "vizo") - ONLY stores Vizo/AI messages
- **chatMessages table**: Added `channel` field (default: "mechanic") - ONLY stores mechanic/booking messages
- Added database indices on channel field for efficient filtering
- Booking confirmations get `channel: "mechanic"` (NOT vizo)

**3. Frontend Channel Filtering**
- Vizo tab: Filters to show ONLY `channel === "vizo"` AND excludes `type: "system"` or `type: "booking_receipt"`
- Mechanic tab: Filters to show ONLY `channel === "mechanic"`
- Prevents cross-channel message leakage at display layer

**4. Backend Channel Inclusion**
- Both GET endpoints (`/api/vizo/messages` and `/api/chat/conversations/:id/messages`) now return `channel` field
- Ensures frontend has channel info for filtering
- Defaults prevent invalid messages (vizo messages default to "vizo", mechanic to "mechanic")

**5. Enhanced Error Handling & Async/Await**
- Added `onError` handler with toast notifications
- Fixed `onSuccess` callback with proper async/await
- Input field now reliably clears after successful send
- Cache invalidation happens after state updates complete

**Files Modified**:
- `shared/schema.ts`: Added channel field to both vizoMessages (line 494) and chatMessages (line 902)
- `server/routes.ts`: 
  - Line 5580: Include channel in Vizo message response
  - Line 3814: Include channel in Mechanic message response
- `client/src/pages/chat.tsx`:
  - Lines 234-262: Added channel-based filtering for both tabs
  - Lines 254-273: Fixed apiRequest calls with error handling
  - Lines 377-382: Fixed image upload apiRequest calls

**Result**: ✅ Complete channel isolation achieved
- Vizo shows ONLY AI conversation messages (channel="vizo")
- Mechanic inbox shows ONLY mechanic conversation + booking confirmations (channel="mechanic")
- Booking confirmations never leak into Vizo chat
- System messages properly isolated to mechanic channel
- Both filtering layers (backend defaults + frontend filter) prevent cross-contamination

---

### Dashboard Calendar Update on Booking - COMPLETE ✅
**Problem**:
- When user created a new booking appointment, the dashboard calendar wouldn't update with the new appointment
- Status changes in mechanic bookings also didn't trigger user calendar refresh

**Solution Applied**:
1. **Enhanced Cache Invalidation** - request-service.tsx now invalidates:
   - `/api/mechanics/bookings` (mechanic sees new booking)
   - `/api/user/bookings` (user dashboard calendar updates)
   - `/api/bookings/next` (next booking display refreshes)
   - `/api/chat/` (messaging syncs)

2. **Mechanic Booking Status Updates** - mechanic-bookings.tsx now invalidates:
   - Same query keys so when mechanic accepts/completes booking, user's calendar updates instantly

**Files Modified**:
- `client/src/pages/request-service.tsx`: Added comprehensive cache invalidation on booking creation
- `client/src/pages/mechanic-bookings.tsx`: Enhanced invalidation on booking status update

**Result**: Calendar now syncs perfectly - user sees new appointments immediately after booking, mechanic status changes update user's dashboard

---

### Booking System Null Check Fix - COMPLETE ✅
**Problem**: 
- POST /api/bookings didn't validate mechanic existence before accessing userId
- Could create undefined receiverId in booking receipt messages
- Silent failures if mechanic was deleted but bookingwas still requested

**Solution Applied**:
- Added null check for `mechanicDetails` after retrieval
- Returns 400 error if mechanic not found (prevent bad data)
- Added validation for conversation.id before creating message
- Returns 500 error if conversation creation failed

**Files Modified**:
- `server/routes.ts`: Added null checks in POST /api/bookings endpoint (lines 4783-4821)

---

### Mechanic Messaging Endpoint Fix - COMPLETE ✅
**Problem**: 
- Mechanic inbox page was using the wrong endpoint (`/messages/mechanics` which is the USER view)
- This caused mechanic's inbox to show their own conversations as a user instead of customer conversations

**Solution Applied**:
1. **Fixed Frontend Endpoint** - `mechanic-messages.tsx` now uses:
   - `/api/chat/mechanic/conversations` for mechanic's inbox (shows customer info)
   - All cache invalidations updated to use correct queryKey

2. **Enhanced Backend Route** - `/api/chat/mechanic/conversations` now:
   - Enriches conversations with customer user details (firstName, lastName, email, profileImage)
   - Includes unread count for each conversation
   - Validates mechanic ownership via `getMechanicsByUserId(userId)`

**Endpoint Separation**:
- **User view**: `/messages/mechanics` → shows mechanics the user has conversations with
- **Mechanic view**: `/api/chat/mechanic/conversations` → shows customers who messaged the mechanic

**Files Modified**:
- `client/src/pages/mechanic-messages.tsx`: Changed from `/messages/mechanics` to `/api/chat/mechanic/conversations`
- `server/routes.ts`: Enhanced mechanic conversations route with user enrichment

---

### EvoSync Chat - Full Context Support + Input/Message UI Fixes - COMPLETE ✅
**Problems Resolved**:
1. Backend only using last 10 messages instead of full conversation history
2. Frontend sending all messages but backend ignored them
3. Action button cards not inserting prompts into chat
4. Input field not clearing after sending
5. AI's last message disappearing after streaming completes

**Solutions Applied**:

**1. Backend Full Conversation History**
- Modified `chatWithAIStream()` and `chatWithAI()` in `server/ai-service.ts`
- Added logic to USE `recentHistory` parameter when provided (full conversation from frontend)
- Now builds OpenAI messages array with FULL history: `const historyToUse = recentHistory && recentHistory.length > 0 ? recentHistory : chatHistory;`

**2. Action Button Cards Now Work**
- Modified `handleSuggestedAction()` in `client/src/pages/ai-assistant.tsx`
- Each action card NOW:
  - Inserts the action text into chat as a user message
  - Sends the updated message array to AI backend
  - Then performs optional navigation (schedule/reminder actions)
- All cards behave like ChatGPT cards

**3. Fixed Input Clearing & Message History**
- Fixed `onSuccess` callback in chat mutation (lines 295-317)
- Removed faulty condition check that prevented proper refetch
- Added proper timing with setTimeout to ensure React state updates complete
- Input field now properly clears via `setChatMessage("")`
- Messages properly append using `setDisplayMessages(prev => [...prev, newMsg])`

**Files Modified**:
- `server/ai-service.ts`: Full history support in both streaming functions
- `client/src/pages/ai-assistant.tsx`: Action cards + onSuccess timing fixes

**Verification**:
- ✅ Frontend sends full recentHistory array with ALL displayMessages
- ✅ Routes.ts receives and parses recentHistory (lines 1579-1585, 1607)
- ✅ Backend uses full history for AI context
- ✅ Action buttons insert prompts and send to AI
- ✅ Input clears after sending
- ✅ AI responses properly displayed and don't disappear
- ✅ Chat history properly preserved across messages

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
