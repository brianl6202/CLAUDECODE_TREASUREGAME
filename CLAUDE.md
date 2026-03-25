# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install         # Install dependencies
npm run dev:all     # Start both Vite dev server (port 3000) and Express API server (port 3001)
npm run dev         # Start Vite dev server only (port 3000, auto-opens browser)
npm run server      # Start Express API server only (port 3001)
npm run build       # Build production output to /build directory
```

There is no test framework configured in this project.

## Architecture

This is a fullstack React 18 game: a Vite + SWC frontend and an Express 5 backend with SQLite.

**Entry points:**
- `index.html` → `src/main.tsx` → `src/App.tsx`

**Game logic (`src/App.tsx`):**
- Three treasure boxes, one randomly assigned treasure at game start
- State: `boxes[]` (open/treasure status), `score`, `gameEnded`
- Scoring: +$100 for treasure, −$50 for skeleton
- Game ends when treasure is found OR all boxes are opened
- Animations via Framer Motion (`rotateY` flip on open, scale/bounce effects)
- Audio files are imported (`chest_open.mp3`, `chest_open_with_evil_laugh.mp3`) but playback is not yet wired to click handlers

**Auth system:**
- `src/context/AuthContext.tsx` — React context providing `user`, `token`, `signIn`, `signUp`, `signOut`; persists token in `localStorage`
- `src/components/AuthModal.tsx` — Sign-up / sign-in modal UI, consumed by `App.tsx`
- Auth state gates score saving: scores are posted to the API only when a user is signed in

**Backend (`server/`):**
- `server/index.js` — Express 5 app on port 3001; endpoints: `POST /api/signup`, `POST /api/signin`, `POST /api/signout`, `POST /api/scores`, `GET /api/scores`
- `server/db.js` — better-sqlite3 (synchronous) wrapper around `game.db`; tables: `users`, `sessions`, `scores`
- Auth uses Bearer token sessions stored in the `sessions` table; passwords hashed with bcrypt
- CORS is configured to allow only `http://localhost:3000`

**Assets:**
- `src/assets/` — treasure chest images (closed, opened, opened-with-skeleton) and key icon
- `src/audios/` — MP3 sound effects

**UI components:**
- `src/components/ui/` — 30+ shadcn/ui (Radix UI) components, available for use in game features
- `src/components/figma/ImageWithFallback.tsx` — image component with SVG fallback on error

**Styling:**
- Tailwind CSS v4 via `src/index.css` (compiled output; no `postcss.config.js` needed)
- Path alias `@` maps to `./src`

**Build config (`vite.config.ts`):**
- Output: `build/` directory, target `esnext`
- Extensive Radix UI module aliasing to resolve peer dependency versions
