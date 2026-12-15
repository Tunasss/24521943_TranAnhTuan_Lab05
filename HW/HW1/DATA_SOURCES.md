# Data Sources and Grounding Disclosure - HW1

## Neutrality Policy

All records rendered in the HW1 Telemetry Reels application are **illustrative synthetic sample data** labeled in the user interface as `community-submitted, unverified`. No real player accusation, disciplinary ruling, or verified incident log is asserted by this application.

## Seed Dataset Disclosure

| Dataset Item | Source Classification | Notes |
| :--- | :--- | :--- |
| 8 telemetry reel records (`Himass`, `TanVuu`, `Qualifier A`, `Grand Final`) | Illustrative synthetic sample | Created strictly to exercise `getBadgeState(fps)` across `NOMINAL` (>= 59.4), `MARGINAL` (55.0-59.39), and `DESYNC` (< 55.0), player/stage filtering, and idempotent endorsement concurrency. |
| Video canvas / media streams | Generated local synthetic media (or neutral open test sample) | Used solely to demonstrate `100dvh` `object-fit: cover`, `muted`, `playsInline`, and `IntersectionObserver` pause/play behavior without external copyright dependencies. |
| Ticker headlines | Neutral illustrative status strings | Explicitly marked as unverified community telemetry demos; no factual claim is made against any individual. |
