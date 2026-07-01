# ScreenTime

ScreenTime is an AI-assisted movie discovery, booking, and social planning platform built with React, Express, Clerk, Prisma, and Neon PostgreSQL.

## Included platform features

- Personalized movie rails driven by bookings, genres, ratings, and interaction signals
- Catalog-aware movie assistant with an OpenRouter integration and deterministic local fallback
- Smart contiguous-seat recommendations and live demand-aware pricing
- Serializable booking transactions with PostgreSQL row locking for conflict prevention
- Watch-party invite links, participants, voting, deterministic tie breaking, and finalization
- Reviews, moderation, spoiler-free audience summaries, preferences, loyalty points, badges, and notifications
- User dashboard, global movie search, premium responsive UI, and filter-ready admin analytics

## Local setup

1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
2. In Neon, use the pooled connection string for `DATABASE_URL` and the non-pooled string for `DIRECT_URL`.
3. Configure Clerk and TMDB values. OpenRouter variables are optional; without them the assistant uses its local ranking fallback.
4. Install and prepare the database:

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:deploy
npm run db:check
npm run server
```

5. Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

## Environment variables

Backend: `DATABASE_URL`, `DIRECT_URL`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `TMDB_API_KEY`, `FRONTEND_URL`, and optional `OPENROUTER_API_KEY`, `OPENROUTER_BASE_URL`, `AI_MODEL`.

Frontend: `VITE_BASE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_TMDB_IMAGE_BASE_URL`, `VITE_CURRENCY`.

## New API groups

- `GET /api/platform/recommendations`, `POST /api/platform/interactions`
- `POST /api/ai/movie-assistant`, `POST /api/ai/review-summary`
- `GET|POST /api/reviews/:movieId`
- `GET /api/booking/recommend-seats/:showId`, `GET /api/booking/pricing/:showId`
- `POST /api/watch-parties`, `GET /api/watch-parties/:code`, plus join, vote, and finalize actions
- `GET /api/user/dashboard`, preferences and notification endpoints
- `GET /api/admin/analytics` with date, city, and movie filters

Protected endpoints require a Clerk bearer token. Admin analytics and show management additionally require `privateMetadata.role` to be `admin`.
