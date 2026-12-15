# AI Failure Audit - HW2: Agentic WebMCP Copilot

- **Student:** Tran Anh Tuan (ID: 24521943)
- **Homework:** Lab 05 - HW2 (Slides 20 and 31)
- **Compliance:** Plain English, verifiable technical findings

## Audit Entry 1: Slide 31 Nonexistent `@webmcp/runtime` Package Import

### Prompt
> Check whether `@webmcp/runtime` referenced in Lab 05 Slide 31 exists on npm before implementing `useWebMcpTools.js`.

### Faulty output
```js
// Slide 31 snippet imports a package that does not exist in standard npm registry
import { client } from '@webmcp/runtime';
```

### Root cause
Importing an unverified package `@webmcp/runtime` breaks `npm install` and introduces supply-chain/squatting risk. Standard W3C WebMCP (`navigator.modelContext.registerTool`) passes the `client` object directly as the second parameter of `execute(params, client)` (consistent with Lab 05 Slide 27).

### Fix applied
Avoided installing `@webmcp/runtime` and implemented every tool handler with the standard signature `async execute(params, client)`, guarding `client.requestUserInteraction` explicitly before staging any draft appeal.
