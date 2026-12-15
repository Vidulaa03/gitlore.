# GitWrapped Deployment Guide

## 1. Frontend (Render)
1. Import the repository into Render and set the **Root Directory** to `frontend`.
2. Configure environment variables:
   - `NEXT_PUBLIC_APP_URL=https://your-frontend.onrender.com`
   - `NEXT_PUBLIC_API_BASE_URL=https://your-backend.onrender.com`
   - `GITHUB_PUBLIC_API_TOKEN=<server-side token for public GitHub API lookups>`
3. Set the root directory to `frontend`, use `pnpm install --frozen-lockfile` as the build command, and `pnpm start` as the start command.

## 2. Database (SQLite)
The backend creates and initializes its SQLite database at `backend/data/gitlore.sqlite` by default. In production, set `DATABASE_PATH` to a persistent mounted volume path and deploy a single backend instance; ephemeral storage or multiple instances will not share database state.

## 3. Backend (Node.js Hosting: Railway / Fly.io / Render / Cloud Run)
1. Use Node.js 20 or newer, set the backend root directory to `backend`, install dependencies with `npm install`, and start it with `npm start`.
2. Set required environment variables:
   - `SERVER_PORT=8080`
   - `FRONTEND_ORIGIN=https://your-gitwrapped-domain.vercel.app`
   - `DATABASE_PATH=/path/to/persistent/gitlore.sqlite`
   - `GITHUB_CLIENT_ID=<your-oauth-client-id>`
   - `GITHUB_CLIENT_SECRET=<your-oauth-client-secret>`
   - `GITHUB_REDIRECT_URI=https://api.your-gitwrapped-domain.com/api/auth/github/callback`
   - `GITLORE_JWT_SECRET=<32+ random bytes>`
   - `GITLORE_TOKEN_ENCRYPTION_KEY=<32+ random bytes>`
3. Register the production callback URL in your GitHub OAuth App settings.
