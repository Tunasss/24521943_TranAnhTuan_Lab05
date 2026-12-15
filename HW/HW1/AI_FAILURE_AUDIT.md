# AI Failure Audit - HW1: Telemetry Reels and Idempotent Atomic Endorsement

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Homework:** Lab 05 - HW1 (Slides 19 and 30)
- **Compliance:** Plain English, structured entries, genuine observed defects only

## Audit Entry 1: Slide 30 Undefined `calcZoneDelta` Reference and Unkeyed SHA-256 Hash

### Prompt
> Review the Lab 05 Slide 30 telemetry HUD and voter hashing contract before implementing HW1.

### Faulty output
```js
// Slide 30 reference issues:
// 1. HUD snippet invokes calcZoneDelta(clip) which is never defined or required in HW1
const zoneDelta = calcZoneDelta(reel);

// 2. Unkeyed SHA-256 hash of req.ip + voterId can be rainbow-table reversed for IPv4 space
const voterHash = crypto.createHash('sha256').update(req.ip + voterId).digest('hex');
```

### Root cause
1. Calling an undefined `calcZoneDelta` helper causes an immediate `ReferenceError` at runtime when rendering `RecoilTelemetryHud`.
2. Using plain SHA-256 without a server secret over low-entropy inputs (such as IPv4 addresses) allows offline brute-force reversal if database records leak.

### Fix applied
1. Omitted `calcZoneDelta` from `RecoilTelemetryHud.jsx` and kept HUD rendering strictly grounded on `fps`, `verticalRecoilDeg`, `syncOffsetMs`, and the tested pure function `getBadgeState(fps)`.
2. Replaced plain SHA-256 with `crypto.createHmac('sha256', process.env.VOTER_HASH_SECRET)` so voter signatures remain irreversible without the server secret and raw IPs are never persisted.
