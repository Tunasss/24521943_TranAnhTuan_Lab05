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

## Audit Entry 2: Control-Character Regex Gluing Words Across Newlines and Tabs in `sanitizeUntrustedText`

### Prompt
> Write `sanitizeUntrustedText(s)` to strip control characters, zero-width and bidi Unicode characters, collapse whitespace, and cap at 500 characters.

### Faulty output
```js
const UNSAFE_CHARS_REGEX = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
// Input "test\n\tline" produced "testline" instead of "test line"
```

### Root cause
The range `\u0000-\u001F` includes `\t` (`\u0009`), `\n` (`\u000A`), and `\r` (`\u000D`). Running `.replace(UNSAFE_CHARS_REGEX, '')` before `.replace(/\s+/g, ' ')` deleted line breaks and tabs instead of collapsing them into spaces, failing the Vitest assertion (`expected 'Helloworld! testline' to be 'Helloworld! test line'`).

### Fix applied
Narrowed the control-character range to `[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]` so `\t`, `\n`, and `\r` are preserved for whitespace collapsing. Re-ran `npm test` and verified 5/5 tests pass.

