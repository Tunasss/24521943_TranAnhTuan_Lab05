function generateFallbackUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateVoterId() {
  try {
    const existing = window.localStorage.getItem('voterId');
    if (existing) {
      return existing;
    }
    const created = generateFallbackUuid();
    window.localStorage.setItem('voterId', created);
    return created;
  } catch {
    return generateFallbackUuid();
  }
}
