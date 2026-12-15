import telemetryData from '../data/telemetry.json';
import banLogData from '../data/banLog.json';

let stagedAppeals = [];
const listeners = new Set();

function notifyListeners() {
  const snapshot = [...stagedAppeals];
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function listReelIds() {
  return telemetryData.map((item) => item.reelId);
}

export function queryTelemetry(reelId) {
  const found = telemetryData.find((item) => item.reelId === reelId);
  if (!found) {
    return null;
  }
  return { ...found };
}

export function compareBanTimeline(reelId) {
  const record = banLogData.find((item) => item.reelId === reelId);
  if (!record) {
    return null;
  }

  const banMs = Date.parse(record.banTimestamp);
  const clipMs = Date.parse(record.clipEventTimestamp);
  const deltaSeconds = Math.round((banMs - clipMs) / 1000);
  const absDelta = Math.abs(deltaSeconds);

  const summary =
    absDelta <= 5
      ? 'timestamps consistent'
      : `timestamps differ by ${absDelta} s`;

  return {
    reelId: record.reelId,
    banTimestamp: record.banTimestamp,
    clipEventTimestamp: record.clipEventTimestamp,
    deltaSeconds,
    summary,
    sourceLabel: record.sourceLabel,
  };
}

export function stageAppeal(payload, source = 'human-staged') {
  const draftId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `draft-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

  const draft = {
    draftId,
    reelId: payload.reelId,
    verifiedData: { ...payload.verifiedData },
    message: payload.message,
    status: 'draft',
    source,
    createdAt: new Date().toISOString(),
  };

  stagedAppeals = [draft, ...stagedAppeals];
  notifyListeners();
  return draft;
}

export function discardAppeal(draftId) {
  stagedAppeals = stagedAppeals.filter((item) => item.draftId !== draftId);
  notifyListeners();
}

export function getStagedAppeals() {
  return [...stagedAppeals];
}

export function clearStagedAppeals() {
  stagedAppeals = [];
  notifyListeners();
}

export function subscribeStagedAppeals(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
