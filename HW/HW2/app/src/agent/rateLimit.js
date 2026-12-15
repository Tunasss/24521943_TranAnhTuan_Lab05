export function createRateLimiter({ maxCalls = 100, windowMs = 60_000, now = () => Date.now() } = {}) {
  const timestamps = [];

  return {
    consume(toolName = 'read-only-tool') {
      const current = now();
      while (timestamps.length > 0 && current - timestamps[0] >= windowMs) {
        timestamps.shift();
      }

      if (timestamps.length >= maxCalls) {
        throw new Error(
          `Rate limit exceeded for ${toolName}: maximum ${maxCalls} calls per ${Math.round(
            windowMs / 1000
          )} seconds.`
        );
      }

      timestamps.push(current);
      return maxCalls - timestamps.length;
    },
    reset() {
      timestamps.length = 0;
    },
  };
}
