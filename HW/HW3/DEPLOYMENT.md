# Deployment Runbook - HW3 Multi-Room Chat Workspace

## 1. Architecture Overview

- **Database**: MongoDB Atlas (Replica Set — required for MongoDB Change Streams `Message.watch()`).
- **Backend Server (`HW/HW3/server`)**: Express 5 + Mongoose 8 + Pusher + Firebase Admin SDK (Render or Railway).
- **Frontend Client (`HW/HW3/app`)**: React 19 Vite static bundle (Vercel or Netlify).

## 2. Server Environment Variables (Render / Railway)

Configure every variable from `HW/HW3/server/.env.example` directly in the host's Environment dashboard (never commit `.env` or `serviceAccount*.json`):

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB Atlas SRV connection string (replica set enabled) |
| `PORT` | Assigned automatically by host (fallback `5000`) |
| `CLIENT_ORIGIN` | Deployed frontend URL (for example `https://your-hw3-app.vercel.app`) |
| `PUSHER_APP_ID` | Pusher Channels App ID |
| `PUSHER_KEY` | Pusher public key |
| `PUSHER_SECRET` | Pusher server secret (keep strictly server-side) |
| `PUSHER_CLUSTER` | Pusher cluster region (for example `ap1`) |
| `FIREBASE_PROJECT_ID` | Firebase project ID used by Admin SDK `verifyIdToken()` |

- **Start Command**: `npm start`
- **Health Check Path**: `/health` (returns HTTP `200` without authentication)
- **Free Tier Cold Start Note**: Render free-tier web services spin down after 15 minutes of inactivity. Before live grading or demo sessions, ping `GET https://<server-url>/health` once to wake the container and confirm MongoDB Change Streams are attached.

## 3. MongoDB Atlas Network Access

1. In MongoDB Atlas -> **Network Access**, allow the outbound IP addresses of your server host (or temporarily `0.0.0.0/0` only after confirming strong database user credentials and TLS).
2. Confirm the cluster supports Change Streams (Atlas M0/M2/M5/dedicated clusters are replica sets and support `watch()`).

## 4. Client Environment Variables (Vercel / Netlify)

Configure every variable from `HW/HW3/app/.env.example`:

- `VITE_API_URL`: Full deployed server base URL (leave empty during local dev so Vite `/api` proxy forwards to `http://localhost:5000`).
- `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## 5. Firebase Console & CORS Sync

1. Open **Firebase Console -> Authentication -> Settings -> Authorized domains** and add the deployed client domain (for example `your-hw3-app.vercel.app`); otherwise Google popup sign-in is blocked by Firebase.
2. Update `CLIENT_ORIGIN` on the server to match the exact client origin (no trailing slash) and redeploy.

## 6. Why Per-Room Change Streams vs Single `$in` Stream

HW3 opens one Change Stream per whitelisted room (`appeal-hub`, `hen-ho`) in `server/changeStream.js`:
- **Isolation & Blast Radius**: A transient stream error or resume-token reset on one room recovers independently without disrupting broadcasts in other rooms.
- **Direct Channel Mapping**: Each stream maps 1-to-1 to `room-${roomId}`, making room isolation trivial to audit and test.
- **Trade-off**: For small fixed room whitelists (2 rooms), per-room streams are clean and low overhead; for hundreds of dynamic rooms, a single `$in` filtered stream would conserve Atlas open-cursor limits.
