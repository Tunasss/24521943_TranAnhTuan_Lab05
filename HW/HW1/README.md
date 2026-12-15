# HW1 — Telemetry Reels & Idempotent Atomic Endorsement

## Overview

HW1 is a standalone full-stack telemetry reels platform built with React 19 (Vite), Express 5, and Mongoose 8. All clips are illustrative synthetic samples labeled `community-submitted, unverified`.

## Running Locally

### 1. Server (`HW/HW1/server`)
```bash
cd HW/HW1/server
cp .env.example .env
# Edit .env and set MONGODB_URI and a long random VOTER_HASH_SECRET
npm install
npm run seed
npm start
```

### 2. Backend Concurrency Stress Test & Unit Tests
```bash
cd HW/HW1/server
npm run stress   # Runs 20 duplicate + 30 distinct concurrent requests + 400/404 + DB count check
npm test         # Vitest + Supertest + real in-memory MongoDB
```

### 3. Client (`HW/HW1/app`)
```bash
cd HW/HW1/app
npm install
npm test         # Vitest + React Testing Library
npm run lint     # oxlint
npm run build    # Vite production build
npm run dev      # Starts on http://localhost:5173 with /api proxy -> http://localhost:5000
```

## `useEffect` Audit (`grep -rn "useEffect" app/src`)

Only two `useEffect` hooks exist in `HW/HW1/app/src`, both exclusively for external side effects with proper cleanup:
1. `src/App.jsx` — Initial `fetch('/api/v2/reels')` guarded by `AbortController` (`controller.abort()` on unmount).
2. `src/components/ReelCard.jsx` — `IntersectionObserver({ threshold: 0.75 })` media playback controller (`observer.disconnect()` and `video.pause()` on unmount).

Zero `useEffect` hooks are used for filtering or derived state (`visibleReels` and `stages` are computed synchronously via `useMemo`).
