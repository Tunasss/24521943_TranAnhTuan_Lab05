export const SYNTHETIC_TELEMETRY_CLIPS = [
  {
    _id: 'clip-101',
    player: 'Himass',
    title: 'Synthetic Handcam Run 01 - Erangel',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
  },
  {
    _id: 'clip-102',
    player: 'TanVuu',
    title: 'Synthetic Handcam Run 02 - Miramar',
    fps: 59.8,
    verticalRecoilDeg: 13.5,
    syncOffsetMs: 1,
  },
  {
    _id: 'clip-103',
    player: 'Himass',
    title: 'Synthetic Handcam Run 03 - Taego',
    fps: 59.9,
    verticalRecoilDeg: 14.4,
    syncOffsetMs: 0,
  },
  {
    _id: 'clip-104',
    player: 'TanVuu',
    title: 'Synthetic Handcam Run 04 - Rondo',
    fps: 60.0,
    verticalRecoilDeg: 12.9,
    syncOffsetMs: 0,
  },
];

export function queryEvidenceClips(player = '') {
  const normalized = typeof player === 'string' ? player.trim().toLowerCase() : '';
  if (!normalized) {
    return SYNTHETIC_TELEMETRY_CLIPS;
  }
  return SYNTHETIC_TELEMETRY_CLIPS.filter(
    (clip) => clip.player.toLowerCase() === normalized
  );
}
