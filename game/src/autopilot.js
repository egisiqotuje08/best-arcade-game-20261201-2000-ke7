// autopilot.js — a deterministic pilot that plays the real rules: intercept, parry in the perfect band, draft, survive.
import { PARRY, STEP } from './config.js';
import { PHASE, createGameState } from './state.js';
import { idleIntent } from './input.js';
import { findNearestThreat, fireBoltFromSentry } from './bolts.js';
import { growChainMultiplier } from './chain.js';
import { queueCombatCalloutsByPriority, advanceCalloutQueue } from './callouts.js';
import { offerSaltDraft } from './draft.js';
import { spawnGlazierBoss, fireBossSpiral } from './boss.js';
import { spawnWaveSentries } from './waves.js';

export function autopilotIntent(state) {
  const intent = idleIntent(state.player);
  if (state.phase === PHASE.TITLE) { intent.start = true; return intent; }
  if (state.phase === PHASE.OVER) { intent.restart = true; return intent; }
  if (state.phase === PHASE.DRAFT) {
    const idx = state.draftOffers.findIndex((o) => o.cost <= state.salt);
    intent.draftPick = idx >= 0 ? idx : 0;
    return intent;
  }
  const p = state.player;
  const bolt = mostUrgentThreat(state);
  if (state.shatterReady && state.bolts.length >= 4) intent.shatter = true;
  if (!bolt) {
    intent.aimX = p.x; intent.aimY = p.y - 160;
    return intent;
  }
  intent.aimX = bolt.x;
  intent.aimY = bolt.y;
  const dx = bolt.x - p.x;
  const dy = bolt.y - p.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const inner = PARRY.perfectInner - state.upgrades.perfectBandBonus;
  const outer = PARRY.perfectOuter + state.upgrades.perfectBandBonus;
  const bandCentre = (inner + outer) / 2;
  if (p.parryCooldown > 0 && dist < 150) {
    // Parry is recharging: sidestep perpendicular to the bolt's flight line.
    const side = (p.x * 7 + p.y * 13) % 2 < 1 ? 1 : -1;
    intent.moveX = -uy * side;
    intent.moveY = ux * side;
  } else if (dist > bandCentre + 10) {
    intent.moveX = ux;
    intent.moveY = uy;
  } else if (dist < bandCentre - 12) {
    intent.moveX = -ux;
    intent.moveY = -uy;
  }
  if (p.parryCooldown <= 0 && dist <= outer + 12) intent.parry = true;
  return intent;
}

export function mostUrgentThreat(state) {
  const p = state.player;
  let best = null;
  let bestTime = Infinity;
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    const dx = p.x - bolt.x;
    const dy = p.y - bolt.y;
    const dist = Math.hypot(dx, dy) || 1;
    const closing = (bolt.vx * dx + bolt.vy * dy) / dist;
    const time = closing > 20 ? dist / closing : dist / 60 + 2;
    if (time < bestTime) { bestTime = time; best = bolt; }
  }
  return best;
}

export function runAutopilotSeconds(state, stepGame, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepGame(state, autopilotIntent(state), STEP);
    if (state.phase === PHASE.OVER) break;
  }
  return state;
}

export function runAutopilotUntilWave(state, stepGame, targetWave, maxSeconds) {
  const maxSteps = Math.round(maxSeconds / STEP);
  for (let i = 0; i < maxSteps; i += 1) {
    if (state.wave >= targetWave && state.phase === PHASE.PLAY) return state;
    stepGame(state, autopilotIntent(state), STEP);
    if (state.phase === PHASE.OVER) return state;
  }
  return state;
}

export function topUpBoltsInFlight(state, wanted) {
  const alive = state.sentries.filter((s) => s.alive);
  let guard = 0;
  while (state.bolts.length < wanted && alive.length > 0 && guard < 60) {
    const sentry = alive[guard % alive.length];
    fireBoltFromSentry(state, sentry, guard + 1);
    guard += 1;
  }
  return state.bolts.length;
}

export function stageCoverShot(state, stepGame) {
  runAutopilotUntilWave(state, stepGame, 9, 900);
  if (state.phase === PHASE.OVER || state.wave < 9) {
    const retry = createGameState(state.seed + 7);
    retry.phase = PHASE.PLAY;
    runAutopilotUntilWave(retry, stepGame, 9, 900);
    Object.assign(state, retry);
  }
  runAutopilotSeconds(state, stepGame, 3);
  state.player.invulnTimer = 3;
  topUpBoltsInFlight(state, 22);
  for (let i = 0; i < 55; i += 1) {
    const near = state.bolts.filter((b) => Math.hypot(b.x - state.player.x, b.y - state.player.y) < 340).length;
    if (near >= 10) break;
    const intent = autopilotIntent(state);
    intent.parry = false;
    intent.shatter = false;
    stepGame(state, intent, STEP);
  }
  state.player.invulnTimer = 0;
  state.killerBanner = null;
  topUpBoltsInFlight(state, 16);
  growChainMultiplier(state, 16);
  state.shatterMeter = 100;
  state.shatterReady = true;
  state.callouts.length = 0;
  state.visibleCallout = null;
  state.calloutGapUntil = 0;
  const bolt = findNearestThreat(state);
  const calloutY = bolt && bolt.y < state.player.y ? state.player.y + 104 : Math.max(216, state.player.y - 116);
  queueCombatCalloutsByPriority(state, {
    kind: 'PERFECT',
    text: 'PERFECT +600 x2',
    x: state.player.x,
    y: calloutY,
  });
  advanceCalloutQueue(state, 0.01);
  if (state.visibleCallout) state.visibleCallout.age = 0.3;
  if (bolt) state.player.aim = Math.atan2(bolt.y - state.player.y, bolt.x - state.player.x);
  state.fracture = { x: state.player.x, y: state.player.y, age: 0.08 };
  state.waveBanner = null;
  return state;
}

export function stageBossShot(state, stepGame) {
  runAutopilotUntilWave(state, stepGame, 10, 1200);
  if (!state.boss || !state.boss.alive || state.phase === PHASE.OVER) {
    const fresh = createGameState(state.seed + 11);
    fresh.phase = PHASE.PLAY;
    runAutopilotUntilWave(fresh, stepGame, 10, 1200);
    Object.assign(state, fresh);
  }
  if (!state.boss || !state.boss.alive) {
    state.wave = 10;
    spawnWaveSentries(state);
    spawnGlazierBoss(state);
  }
  runAutopilotSeconds(state, stepGame, 1.2);
  state.player.x = 640;
  state.player.y = 540;
  state.player.invulnTimer = 3;
  state.bolts.length = 0;
  if (state.boss && state.boss.alive) {
    state.boss.x = 640;
    state.boss.driftPhase = 0;
    fireBossSpiral(state, state.boss);
  }
  topUpBoltsInFlight(state, 10);
  for (let i = 0; i < 26; i += 1) stepGame(state, idleIntent(state.player), STEP);
  state.player.invulnTimer = 0;
  state.killerBanner = null;
  state.callouts.length = 0;
  state.visibleCallout = null;
  growChainMultiplier(state, 10);
  state.player.aim = Math.atan2(state.boss.y - state.player.y, state.boss.x - state.player.x);
  state.waveBanner = null;
  return state;
}

export function stageDraftShot(state, stepGame) {
  runAutopilotUntilWave(state, stepGame, 9, 900);
  state.wave = 9;
  state.salt = Math.max(state.salt, 160);
  state.bolts.length = 0;
  state.reflected.length = 0;
  state.boss = null;
  for (const s of state.sentries) s.alive = false;
  state.callouts.length = 0;
  state.visibleCallout = null;
  state.waveBanner = null;
  state.fracture = null;
  state.shatterRing = null;
  offerSaltDraft(state);
  state.phase = PHASE.DRAFT;
  return state;
}

export function stageGameOverShot(state, stepGame) {
  runAutopilotUntilWave(state, stepGame, 9, 900);
  if (state.phase === PHASE.OVER) return state;
  runAutopilotSeconds(state, stepGame, 4);
  if (state.phase === PHASE.OVER) return state;
  let guard = 0;
  while (state.phase !== PHASE.OVER && guard < 60 * 30) {
    const intent = idleIntent(state.player);
    const bolt = findNearestThreat(state);
    if (bolt) { intent.aimX = bolt.x; intent.aimY = bolt.y; }
    stepGame(state, intent, STEP);
    guard += 1;
  }
  return state;
}

export function stageShot(name, stepGame) {
  const state = createGameState(20261202);
  state.phase = PHASE.PLAY;
  if (name === 'boss') return stageBossShot(state, stepGame);
  if (name === 'draft') return stageDraftShot(state, stepGame);
  if (name === 'over') return stageGameOverShot(state, stepGame);
  return stageCoverShot(state, stepGame);
}
