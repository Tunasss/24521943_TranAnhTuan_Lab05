# Code Contract Reference - HW2

| Contract item | Where implemented |
| :--- | :--- |
| Tool 1: `queryEvidenceTelemetry` (`readOnlyHint: true`) | `HW/HW2/app/src/agent/useWebMcpTools.js` (`queryTelemetryTool`) |
| Tool 2: `compareBanTimeline` (`readOnlyHint: true`) | `HW/HW2/app/src/agent/useWebMcpTools.js` (`compareTimelineTool`) |
| Tool 3: `draftCommunityAppeal` (`readOnlyHint: false`) | `HW/HW2/app/src/agent/useWebMcpTools.js` (`draftAppealTool`) |
| Explicit human-in-the-loop consent gate (`await client.requestUserInteraction`) | `HW/HW2/app/src/agent/useWebMcpTools.js` (`draftAppealTool.execute`) |
| Zod `.strict()` schema validation executed BEFORE consent prompt | `HW/HW2/app/src/agent/schemas.js` (`reelQuerySchema`, `appealSchema`, `z.toJSONSchema`), `useWebMcpTools.js` |
| Unmount cleanup (`navigator.modelContext.unregisterTool` for all 3 tools) | `HW/HW2/app/src/agent/useWebMcpTools.js` (`useEffect` cleanup) |
| Progressive enhancement feature guard (`if (!('modelContext' in navigator)) return`) | `HW/HW2/app/src/agent/useWebMcpTools.js` |
| Rate limiter (60-second window, max 100 calls for read-only tools) | `HW/HW2/app/src/agent/rateLimit.js` (`createRateLimiter`), `rateLimit.test.js` |
| Prompt-injection boundary (`sanitizeUntrustedText` + `UNTRUSTED_NOTICE`) | `HW/HW2/app/src/agent/sanitize.js`, `sanitize.test.js`, `useWebMcpTools.js`, `hw2.test.jsx` |
| Dual interface sharing one service (`evidenceService.js`) | `HW/HW2/app/src/services/evidenceService.js`, `TelemetryPanel.jsx`, `BanTimelinePanel.jsx`, `AppealComposer.jsx`, `StagedAppeals.jsx` |
| Dev-only `modelContext` mock (`window.__mcp`) | `HW/HW2/app/src/dev/mockModelContext.js`, `HW/HW2/app/src/main.jsx` (guarded by `import.meta.env.DEV`) |
| Agent discovery policy (`public/llms.txt`) | `HW/HW2/app/public/llms.txt` |
| Crawler policy (`public/robots.txt`) | `HW/HW2/app/public/robots.txt` (allows `/` and `/llms.txt`, disallows `/api/` and `/internal/`; note: `robots.txt` is a voluntary crawler directive, not a security mechanism) |
