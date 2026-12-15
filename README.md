# GitWrapped

**Your commits have a story. We tell it.**

GitWrapped transforms a developer's GitHub activity into a playful, maximalist, Spotify-Wrapped-inspired annual recap, interactive mini-games, unlockable achievements, and exportable developer identity cards.

---

## Architecture

- **Frontend (`frontend/`)**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, GSAP, Recharts, Lucide icons, Canvas PNG exporter.
- **Backend (`backend/`)**: Node.js 20+, Express, SQLite, AES-GCM encrypted GitHub OAuth tokens, HMAC-signed HttpOnly session cookies, and modular analytics, personality, and achievement engines.
- **Database**: SQLite (`backend/data/gitlore.sqlite` by default, initialized automatically at backend startup).

## Routes

- `/` — Landing page (hero, how it works, illustrative feature previews, final CTA)
- `/connect` — GitHub OAuth connection, optional private repository scope toggle, error handling, and loading sequence
- `/recap` — 10-slide full-screen interactive story experience (swipe, click, keyboard `←`/`→`, sound toggle OFF by default, metric definitions, downloadable card, confetti finale)
- `/arcade` — Developer Arcade (Guess Your Stats, This or That, GitHub DNA, Year vs Year)
- `/arcade/roast` — Roast My GitHub (Mild / Spicy / Unhinged, strictly grounded in observable stats)
- `/arcade/twin` — Coding Twin opt-in preview (does not fabricate fake matches)
- `/achievements` — 7 unlockable achievements evaluated strictly from real criteria
- `/profile` — Interactive 3D-tilt Developer Card studio & PNG exporter (`1080×1920` Story, `1080×1080` Square, `1200×627` LinkedIn)
- `/privacy` — Data accuracy, metric definitions, OAuth permissions, and 1-click Disconnect & Delete Stored Data

---

## Local Development

### 1. Environment Configuration
Copy `.env.example` to `.env` and fill in your GitHub OAuth credentials from [GitHub Developer Settings](https://github.com/settings/developers):
- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:8080/api/auth/github/callback`

### 2. Frontend (works immediately in Demo Mode even without backend)
```bash
cd frontend
pnpm install
pnpm dev
```

### 3. Backend
No database server or separate database installation is needed. Copy `.env.example` to `.env` if you have not already, then start the backend:
```bash
cd backend
npm install
npm run dev
```
The backend loads the root `.env`, listens on port `8080`, and creates `backend/data/gitlore.sqlite` with the required tables on startup. It keeps the existing API routes, so the frontend does not need changes. Node.js 20 or newer is required.

---

## Data Accuracy & Privacy Commitments

- **Clearly separated metrics**: Commits, Contributions, Pull Requests, Issues, and Repositories Touched are calculated independently and documented in `/privacy`.
- **No productivity scoring**: GitWrapped never claims commit volume reflects engineering skill or hours worked, and never infers coding hours from commit timestamps.
- **Demo Mode transparency**: When unauthenticated or offline, GitWrapped displays clearly labelled illustrative demo data (`DEMO_RECAP_DATA`) and never fakes OAuth success.
- **Token security**: GitHub OAuth tokens remain strictly on the backend, encrypted via AES-GCM, and are never sent to browser JavaScript.
