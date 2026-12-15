export function getBadgeState(fps) {
  if (fps >= 59.4) {
    return 'NOMINAL';
  }
  if (fps >= 55) {
    return 'MARGINAL';
  }
  return 'DESYNC';
}
