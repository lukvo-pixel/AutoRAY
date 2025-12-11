# AutoRAY - Comprehensive Automotive Platform

AutoRAY is a comprehensive automotive platform integrating vehicle maintenance tracking, AI-powered predictive maintenance (EvoSync), social features (Vizo), a mechanic marketplace, real-time messaging, and a used car marketplace.

## Features

- **Vehicle Management**: Track multiple vehicles with detailed maintenance history
- **Predictive Maintenance (EvoSync)**: AI-powered maintenance predictions and recommendations
- **NHTSA Intelligence**: VIN-specific recalls, safety ratings, complaints, and investigations
- **Mechanic Marketplace**: Find and book trusted mechanics with review system
- **Vizo Social Platform**: Automotive TikTok-style content sharing
- **Warning Light Encyclopedia**: 94+ warning lights across 8 severity categories
- **Real-time Messaging**: WebSocket-based chat between users and mechanics

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Radix UI, Framer Motion
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL (Neon)
- **AI**: OpenAI GPT-4
- **Payments**: Stripe
- **Object Storage**: Google Cloud Storage

## Prerequisites

- Node.js 20+
- PostgreSQL database (Neon recommended)
- OpenAI API key (for AI features)
- Stripe account (for payments)
- Google Cloud Storage bucket (for file uploads)

## Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/autoray.git
cd autoray
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Session
SESSION_SECRET=your-secure-random-string-32-chars

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OpenAI
OPENAI_API_KEY=sk-...

# Google Cloud Storage (for file uploads - optional)
# Option 1: Service account JSON as single line
GCS_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}
# Option 2: Point to service account file
# GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json

# Object storage paths
PUBLIC_OBJECT_SEARCH_PATHS=your-bucket/public
PRIVATE_OBJECT_DIR=your-bucket/.private

# Server
NODE_ENV=development
PORT=5000
```

4. **Set up the database**
```bash
npm run db:push
```

5. **Start the development server**
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push database schema changes
- `npm run check` - TypeScript type checking

## Deployment

### Vercel (Frontend + Serverless)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy

### Render (Full Stack)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `npm run build`
4. Set start command: `npm run start`
5. Add environment variables
6. Deploy

### Railway

1. Connect GitHub repository
2. Add PostgreSQL database plugin
3. Set environment variables
4. Deploy

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "run", "start"]
```

## Project Structure

```
autoray/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions
│   │   └── App.tsx         # Main app component
│   └── index.html
├── server/                 # Express backend
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── auth.ts             # Authentication
│   ├── storage.ts          # Database operations
│   ├── db.ts               # Database connection
│   └── services/           # Business logic
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Drizzle schema & types
├── drizzle.config.ts       # Drizzle ORM config
└── vite.config.ts          # Vite config
```

## Authentication

AutoRAY uses username/password authentication with bcrypt hashing. Sessions are stored in PostgreSQL using `connect-pg-simple`.

### API Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/logout` - Logout
- `GET /api/auth/user` - Get current user

## Database

The project uses Drizzle ORM with PostgreSQL. Schema is defined in `shared/schema.ts`.

To update the database schema:
```bash
npm run db:push
```

## API Documentation

See the routes in `server/routes.ts` for the full API. Key endpoints:

- `/api/vehicles/*` - Vehicle CRUD
- `/api/maintenance/*` - Maintenance records
- `/api/mechanics/*` - Mechanic marketplace
- `/api/nhtsa/*` - NHTSA data
- `/api/vizo/*` - Social features
- `/api/ai/*` - AI predictions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT
