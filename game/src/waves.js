// waves.js — readable escalation: the threat budget grows +18% a wave, crowned elites join late waves.
import { BOSS_EVERY, FIELD, WAVE_GROWTH } from './config.js';
import { fireBoltFromSentry } from './bolts.js';
import { recordEvent } from './state.js';

let nextSentryId = 1;

export function scaleWaveThreatBudget(wave) {
  return Math.round(6 * Math.pow(WAVE_GROWTH, wave - 1));
}

export function threatBudgetGrowthLabel(wave) {
  const now = scaleWaveThreatBudget(wave);
  const next = scaleWaveThreatBudget(wave + 1);
  const pct = Math.round((WAVE_GROWTH - 1) * 100);
  return `THREAT ${now} → ${next} (+${pct}% PER WAVE)`;
}

export function isBossWave(wave) {
  return wave > 0 && wave % BOSS_EVERY === 0;
}

export function nextBossWave(wave) {
  return wave + (BOSS_EVERY - (wave % BOSS_EVERY || BOSS_EVERY)) % BOSS_EVERY + (wave % BOSS_EVERY === 0 ? BOSS_EVERY : 0);
}

export function spawnWaveSentries(state) {
  const budget = scaleWaveThreatBudget(state.wave);
  const a = FIELD.arena;
  const count = isBossWave(state.wave) ? Math.max(6, Math.round(budget * 0.45)) : budget;
  state.sentries = [];
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const side = i % 4;
    let x; let y;
    if (side === 0) { x = a.x + 60 + t * (a.w - 120); y = a.y + 54; }
    else if (side === 1) { x = a.x + a.w - 54; y = a.y + 70 + t * (a.h - 140); }
    else if (side === 2) { x = a.x + 60 + t * (a.w - 120); y = a.y + a.h - 54; }
    else { x = a.x + 54; y = a.y + 70 + t * (a.h - 140); }
    x += (state.rand() - 0.5) * 36;
    y += (state.rand() - 0.5) * 24;
    state.sentries.push(makeSentry(state, x, y, false));
  }
  if (state.wave >= 7) spawnCrownedElites(state, Math.min(5, 1 + Math.floor(state.wave / 3)));
  state.waveBanner = { text: isBossWave(state.wave) ? `WAVE ${state.wave} — GLAZIER` : `WAVE ${state.wave}`, age: 0 };
  recordEvent(state, 'wave-spawn', state.wave);
  return state.sentries.length;
}

export function spawnCrownedElites(state, count) {
  const a = FIELD.arena;
  for (let i = 0; i < count; i += 1) {
    const x = a.x + 160 + state.rand() * (a.w - 320);
    const y = a.y + 90 + state.rand() * 130;
    state.sentries.push(makeSentry(state, x, y, true));
  }
  recordEvent(state, 'crowned-elites', count);
}

function makeSentry(state, x, y, crowned) {
  return {
    id: nextSentryId++,
    x, y,
    radius: crowned ? 30 : 24,
    hp: crowned ? 3 : 1,
    maxHp: crowned ? 3 : 1,
    crowned,
    alive: true,
    fireTimer: 0.7 + state.rand() * 1.6,
    fireInterval: Math.max(1.35, 2.9 - state.wave * 0.12) * (crowned ? 0.82 : 1),
    kindCursor: Math.floor(state.rand() * 6),
    flash: 0,
  };
}

export function advanceSentries(state, dt) {
  for (const s of state.sentries) {
    if (!s.alive) continue;
    if (s.flash > 0) s.flash -= dt;
    s.fireTimer -= dt;
    if (s.fireTimer <= 0) {
      s.fireTimer = s.fireInterval * (0.8 + state.rand() * 0.45);
      s.kindCursor += 1 + Math.floor(state.rand() * 2);
      fireBoltFromSentry(state, s, s.kindCursor);
      if (s.crowned && state.rand() < 0.4) fireBoltFromSentry(state, s, s.kindCursor + 3);
    }
  }
}

export function damageSentry(state, sentry, shot) {
  sentry.hp -= 1;
  sentry.flash = 0.15;
  if (sentry.hp <= 0 && sentry.alive) {
    sentry.alive = false;
    state.stats.sentriesDown += 1;
    const points = (sentry.crowned ? 500 : 150);
    state.score += points;
    const salt = Math.round((sentry.crowned ? 24 : 8) * state.upgrades.saltRate);
    state.salt += salt;
    state.stats.saltEarned += salt;
    recordEvent(state, 'sentry-down', sentry.crowned ? 'crowned' : 'plain');
    return points;
  }
  return 0;
}

export function waveCleared(state) {
  if (state.boss && state.boss.alive) return false;
  return state.sentries.every((s) => !s.alive);
}
