# HW3 — Multi-Room Chat, Auth Guard & Deployment

## Overview

HW3 is a standalone full-stack real-time chat workspace with two whitelisted rooms (`appeal-hub` — **Community Appeal Hub** and `hen-ho` — **Hen Ho Nhung Khong Yeu**), Firebase v10 modular Google authentication, Firebase Admin Bearer token verification (`401`), per-room MongoDB Change Streams fanning out via Pusher (without exposing `senderUid`), and a `@container chatWorkspace (max-width: 600px)` accessible drawer.

## Running Locally

### 1. Server (`HW/HW3/server`)
```bash
cd HW/HW3/server
cp .env.example .env
# Populate MONGODB_URI, CLIENT_ORIGIN=http://localhost:5173, PUSHER_*, FIREBASE_PROJECT_ID
npm install
npm test        # Vitest + Supertest (401 auth guard, 400 room whitelist, Change Stream recovery)
npm start       # Starts Express 5 API + per-room Change Streams
```

### 2. Client (`HW/HW3/app`)
```bash
cd HW/HW3/app
cp .env.example .env
# Leave VITE_API_URL empty for local Vite proxy (/api -> http://localhost:5000)
# Populate VITE_PUSHER_* and VITE_FIREBASE_*
npm install
npm test        # Vitest + RTL (single WS across 20 messages, Escape drawer focus return)
npm run lint    # oxlint
npm run build   # Production Vite build
npm run dev     # Starts on http://localhost:5173
```

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete step-by-step runbook covering MongoDB Atlas, Render/Railway server hosting (including `/health` cold-start warm-up), Vercel/Netlify client hosting, `CLIENT_ORIGIN` CORS synchronization, and Firebase Authorized domains.
