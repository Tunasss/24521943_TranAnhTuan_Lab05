# AI Failure Audit - Ex2: 60fps Vertical Reels and Express 5 Atomic $inc

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Exercise:** Lab 05 - Ex2 (Exercises 1.1 and 1.2, Sprint 2)
- **Compliance:** Plain English, structured headings, verifiable diffs

## Audit Entry 1: Obsolete Mongoose Callbacks and Deprecated Connection Flags (Slide 29 Hallucination 03)

### Prompt Used

> Write an Express route to increment endorsements on an EvidenceReel document in MongoDB using Mongoose.

### Broken AI or Legacy Code

```js
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

router.patch('/api/v2/reels/:id/endorse', (req, res) => {
  EvidenceReel.findById(req.params.id, (err, reel) => {
    if (err) return res.status(500).json({ error: err.message });
    reel.endorsements = String(Number(reel.endorsements) + 1);
    reel.save((saveErr, saved) => res.json(saved));
  });
});
```

### Root Cause

1. Mongoose 8 removed callback support completely; calling `EvidenceReel.findById(id, cb)` throws a fatal `MongooseError: Model.findById() no longer accepts a callback`.
2. Connection options `useNewUrlParser` and `useUnifiedTopology` are removed in MongoDB Node driver v6 / Mongoose 8.
3. Read-modify-write (`findById` -> increment in memory -> `save()`) suffers from lost-update race conditions when 50 parallel requests execute simultaneously, and storing counters as `String` breaks numeric invariants.
4. Omitting `mongoose.isValidObjectId(id)` turns malformed IDs into unhandled `CastError` 500 responses instead of HTTP 400.

### Verified Manual Fix

Implemented `server/models/EvidenceReel.js` with `endorsements: { type: Number, default: 0, min: 0 }` and `{ timestamps: true }`, connected cleanly via `await mongoose.connect(MONGODB_URI)`, validated `mongoose.isValidObjectId(id)` to return HTTP 400, and executed `await EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })` in `server/routes/reels.js`. Verified with 50 concurrent Supertest PATCH requests in `server/reels.test.js`.

## Audit Entry 2: Dead UI Dependencies (`react-ticker` and Material-UI v4) (Slide 29 Hallucination 04)

### Prompt Used

> Build a ReelCard footer with a scrolling telemetry marquee and accessible action buttons.

### Broken AI or Legacy Code

```jsx
import Ticker from 'react-ticker';
import { IconButton } from '@material-ui/core';

<Ticker>{() => <p>{telemetryText}</p>}</Ticker>
<IconButton onClick={handleEndorse}>Endorse</IconButton>
```

### Root Cause

1. `react-ticker` is unmaintained and incompatible with React 19 peer dependencies.
2. `@material-ui/core` (Material-UI v4) reached End-of-Life and fails under React 19 while adding unnecessary bundle bloat.
3. Uncontrolled JavaScript marquee animations ignore `prefers-reduced-motion: reduce`, failing WCAG motion safeguards.

### Verified Manual Fix

Replaced dead dependencies with a GPU-accelerated pure CSS `@keyframes marquee` using `transform: translate3d(...)`, paired with `@media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; transform: none; } }` in `app/src/styles/Reels.css`, and native semantic `<button type="button">` controls sized at `>= 44px` by `44px` in `app/src/components/ReelCard.jsx`.

## Audit Entry 3: Unmuted Video Autoplay Rejection on Initial Viewport Entry

### Prompt Used

> Write a ReelCard component that auto-plays a video when 75% visible using IntersectionObserver.

### Broken AI or Legacy Code

```jsx
<video ref={videoRef} src={reel.videoUrl} style={{ objectFit: 'fill' }} />
// Attempted to call setMuted(true) only after play() already rejected
```

### Root Cause

1. Modern browsers block unmuted programmatic `video.play()` before a user gesture; muting inside `.catch()` occurs after the first autoplay attempt has already failed.
2. Using `object-fit: fill` distorts video aspect ratios across mobile and desktop viewports.

### Verified Manual Fix

Initialized `isMuted` to `true` (`muted={isMuted}` and `playsInline` on `<video>`), guarded `videoEl.play()` with `.catch()`, applied `object-fit: cover; width: 100%; height: 100%`, and disconnected the observer on unmount. Verified via `app/src/ex2.test.jsx`.
