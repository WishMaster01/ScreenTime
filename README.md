# ScreenTime

<div align="center">
  <p><strong>An AI-powered movie discovery, ticket booking, and social cinema platform.</strong></p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white">
    <img alt="Express" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white">
    <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white">
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white">
  </p>
</div>

ScreenTime combines a responsive cinema booking experience with personalized discovery, smart seat selection, dynamic pricing, social planning, reviews, loyalty rewards, notifications, and operational analytics. The application uses Clerk for authentication, TMDB for movie data, Neon PostgreSQL for persistence, and an optional OpenRouter integration for conversational AI.

## Highlights

| Area | Capabilities |
| --- | --- |
| Discovery | Personalized recommendation rails, trending titles, hidden gems, global search, favorites, and interaction tracking |
| AI assistant | Catalog-aware movie concierge with OpenRouter support and a deterministic local fallback |
| Booking | Live seat availability, contiguous-seat recommendations, dynamic price quotes, and conflict-safe booking transactions |
| Social | Shareable watch parties, participant management, voting, deterministic tie-breaking, and plan finalization |
| Engagement | Reviews, moderation, audience summaries, preferences, loyalty points, badges, and in-app notifications |
| Operations | Show management, booking management, revenue metrics, city demand, occupancy, popular titles, and showtime analytics |
| Experience | Dark cinematic interface, responsive layouts, accessible focus states, loading states, and empty states |

## Architecture

```text
React + Vite + Tailwind CSS
          │
          │ HTTPS / Clerk bearer token
          ▼
Express API ───── Clerk authentication and RBAC
    │   │
    │   ├──────── TMDB movie metadata
    │   └──────── OpenRouter (optional)
    ▼
Prisma ORM + Neon serverless adapter
    ▼
Neon PostgreSQL
```

Application traffic uses Neon's pooled connection through `DATABASE_URL`. Prisma migrations use the non-pooled `DIRECT_URL`.

## Technology stack

- Frontend: React 19, React Router, Vite, Tailwind CSS, Axios, Lucide, Clerk React
- Backend: Node.js, Express 5, Prisma ORM, Neon serverless driver, Clerk Express, Inngest
- Data: Neon PostgreSQL and Prisma Migrate
- External services: TMDB, Clerk, optional OpenRouter
- Tooling: ESLint, npm audit, Vercel configuration

## Project structure

```text
ScreenTime/
├── backend/
│   ├── configs/          # Database and environment configuration
│   ├── controllers/      # HTTP request handlers
│   ├── inngest/          # Clerk synchronization functions
│   ├── lib/              # Validation and serialization helpers
│   ├── middleware/       # Authentication and rate limiting
│   ├── prisma/           # Schema and migrations
│   ├── routes/           # Express route definitions
│   ├── services/         # AI, pricing, seats, recommendations, reviews
│   └── server.js         # API entry point
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/   # Shared UI and feature components
│       ├── context/      # Application state and API access
│       ├── pages/        # Customer and admin screens
│       └── library/      # Formatting utilities
└── README.md
```

## Prerequisites

- Node.js 20.19 or newer
- npm 10 or newer
- A Neon PostgreSQL project
- A Clerk application
- A TMDB API read-access token
- An OpenRouter key and model name only if external AI responses are required

## Getting started

### 1. Clone and install

```bash
git clone <your-repository-url>
cd ScreenTime

cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure environment files

Create local files from the committed templates:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Never commit `.env` files. They are ignored intentionally; only `.env.example` templates belong in source control.

#### Backend variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Pooled Neon connection used by the running application |
| `DIRECT_URL` | Yes | Direct Neon connection used by Prisma CLI and migrations |
| `CLERK_SECRET_KEY` | Yes | Server-side Clerk credential |
| `CLERK_PUBLISHABLE_KEY` | Yes | Clerk application identifier |
| `TMDB_API_KEY` | Yes | TMDB API read-access token |
| `FRONTEND_URL` | Yes | Allowed frontend origin, such as `http://localhost:5173` |
| `PORT` | No | API port; defaults to `3000` |
| `OPENROUTER_API_KEY` | No | Enables external AI assistant responses |
| `OPENROUTER_BASE_URL` | No | Defaults to `https://openrouter.ai/api/v1` |
| `AI_MODEL` | No | OpenRouter model identifier |

#### Frontend variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_BASE_URL` | Yes | Backend origin, such as `http://localhost:3000` |
| `VITE_CLERK_PUBLISHABLE_KEY` | Yes | Public Clerk key |
| `VITE_TMDB_IMAGE_BASE_URL` | Yes | TMDB image base URL |
| `VITE_CURRENCY` | Yes | Display currency, such as `₹` or `$` |

### 3. Prepare Neon and Prisma

```bash
cd backend
npm run prisma:generate
npm run prisma:deploy
npm run db:check
```

For local schema development, create a migration with:

```bash
npm run prisma:migrate -- --name describe_your_change
```

### 4. Run locally

Open two terminals:

```bash
# Terminal 1
cd backend
npm run server
```

```bash
# Terminal 2
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173` and the API defaults to `http://localhost:3000`.

## API overview

All responses use JSON. Protected routes require `Authorization: Bearer <clerk-token>`.

| Base path | Selected endpoints | Access |
| --- | --- | --- |
| `/api/show` | `GET /all`, `GET /:movieId`, `GET /now-playing`, `POST /add` | Public; add is admin-only |
| `/api/booking` | `GET /seats/:showId`, `GET /recommend-seats/:showId`, `GET /pricing/:showId`, `POST /create` | Booking creation requires authentication |
| `/api/platform` | `GET /recommendations`, `POST /interactions` | Public with optional personalization |
| `/api/ai` | `POST /movie-assistant`, `POST /review-summary` | Rate limited |
| `/api/reviews` | `GET /:movieId`, `POST /:movieId` | Reading is public; writing requires authentication |
| `/api/watch-parties` | Create, read, join, vote, and finalize | Reading is public; mutations require authentication |
| `/api/user` | Bookings, favorites, dashboard, preferences, notifications | Authenticated users |
| `/api/admin` | Dashboard, shows, bookings, analytics | Admin role required |

Admin authorization requires the Clerk user metadata value:

```json
{
  "privateMetadata": {
    "role": "admin"
  }
}
```

## Data model

The Prisma schema includes:

- Users, movies, shows, and bookings
- User preferences and behavioral interactions
- Reviews and moderation metadata
- AI conversation history
- Notifications and loyalty ledger entries
- Watch-party plans, participants, and votes

Booking creation runs in a serializable transaction and locks the selected show row before checking or updating occupied seats. This prevents concurrent requests from reserving the same seat.

## Recommendation and AI behavior

The recommendation service uses weighted content and activity signals, including genres, bookings, interactions, ratings, freshness, and popularity. It produces sections such as Recommended for You, Because You Watched, Trending Near You, Best for the Weekend, and Hidden Gems.

When OpenRouter is configured, the assistant receives the currently available ScreenTime catalog and show information. Without OpenRouter credentials, it remains functional through the local ranking fallback and never invents unavailable shows.

## Security

- Clerk authentication on user mutations
- Clerk metadata-based admin authorization
- Input validation and normalized safe error responses
- Rate limiting on AI endpoints
- Strict CORS allowlist
- Request-body size limits
- Serializable booking transactions and row locking
- Separate pooled and direct database connections
- Environment validation at startup
- Review spam and toxicity checks
- Environment files excluded from Git

Run a dependency audit with:

```bash
cd backend && npm audit
cd ../frontend && npm audit
```

## Quality checks

```bash
# Frontend
cd frontend
npm run lint
npm run build

# Backend
cd ../backend
npm run prisma:generate
npm run db:check
```

The current project passes frontend lint and production build, Prisma validation and generation, Neon migration checks, API smoke tests, and production dependency audits.

## Deployment

The repository contains separate Vercel configurations for the frontend and backend.

1. Deploy `backend` as one Vercel project and configure every required backend variable.
2. Run `npm run prisma:deploy` against the production Neon branch before serving new schema-dependent code.
3. Deploy `frontend` as a second project.
4. Set `VITE_BASE_URL` to the deployed backend URL.
5. Set backend `FRONTEND_URL` to the deployed frontend origin.
6. Add both deployment URLs to the appropriate Clerk configuration.

Use a dedicated Neon branch for preview environments when possible.

## Available scripts

### Backend

| Command | Description |
| --- | --- |
| `npm run server` | Start the development API with Nodemon |
| `npm start` | Start the production API |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Create and apply a development migration |
| `npm run prisma:deploy` | Apply committed migrations |
| `npm run prisma:studio` | Open Prisma Studio |
| `npm run db:check` | Verify Neon connectivity |
| `npm run seed` | Seed development data |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

## Contributing

Create focused branches, include Prisma migrations with schema changes, run the quality checks above, and never commit credentials or generated build output. Keep API changes backward-compatible unless a versioned migration plan is included.
