// Strips non-whitespace C0/C1 control characters, zero-width characters, and Unicode bidi overrides.
// oxlint-disable-next-line no-control-regex
const UNSAFE_CHARS_REGEX =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export function sanitizeUntrustedText(input, maxLength = 500) {
  const coerced = input === null || input === undefined ? '' : String(input);
  const cleaned = coerced
    .replace(UNSAFE_CHARS_REGEX, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return cleaned.slice(0, maxLength);
}
