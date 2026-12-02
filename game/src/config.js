// config.js — every tuning number of SALT MIRROR in one place: field, parry timing, bolt kinds, wave growth.
export const FIELD = { width: 1280, height: 800, arena: { x: 70, y: 96, w: 1140, h: 640 } };
export const STEP = 1 / 60;
export const PLAYER = { radius: 24, speed: 330, startLives: 3, maxLives: 5, invulnSeconds: 1.2 };
export const PARRY = {
  radius: 96,
  perfectInner: 54,
  perfectOuter: 80,
  perfectWindowMs: 120,
  activeSeconds: 0.18,
  cooldownSeconds: 0.34,
  coneRadians: 1.45,
};
export const CHAIN = { maxMultiplier: 8, decaySeconds: 2.6, grazeRadius: 52, hitRadius: 27 };
export const SHATTER = { meterMax: 100, perfectCharge: 16, grazeCharge: 7, parryCharge: 5 };
export const WAVE_GROWTH = 1.18;
export const BOSS_EVERY = 5;

export const BOLT_KINDS = [
  { name: 'NEEDLE', shape: 'needle', speed: 430, radius: 13, score: 100, color: '#ff2e88', salt: 4 },
  { name: 'ORB', shape: 'orb', speed: 265, radius: 19, score: 150, color: '#ff8a1e', salt: 6 },
  { name: 'SHARD', shape: 'shard', speed: 340, radius: 16, score: 200, color: '#8b5cff', salt: 8 },
  { name: 'CRESCENT', shape: 'crescent', speed: 310, radius: 17, score: 250, color: '#12c2a0', salt: 10 },
  { name: 'CROSS', shape: 'cross', speed: 300, radius: 18, score: 300, color: '#ff3b30', salt: 12 },
  { name: 'HEX', shape: 'hex', speed: 235, radius: 21, score: 400, color: '#f5b301', salt: 16 },
];

export function boltKindByIndex(index) {
  return BOLT_KINDS[((index % BOLT_KINDS.length) + BOLT_KINDS.length) % BOLT_KINDS.length];
}

export function makeSeededRandom(seed) {
  let s = seed >>> 0 || 1;
  return function nextRandom() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function clampToArena(x, y, margin) {
  const a = FIELD.arena;
  return {
    x: Math.min(a.x + a.w - margin, Math.max(a.x + margin, x)),
    y: Math.min(a.y + a.h - margin, Math.max(a.y + margin, y)),
  };
}

export function angleBetween(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}
