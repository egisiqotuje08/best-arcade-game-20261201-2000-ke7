// parry.js — the one rule: sample the parry before collision, pay x2 inside the 120ms perfect band.
import { CHAIN, PARRY, SHATTER, angleGap } from './config.js';
import { chainMultiplier, recordEvent } from './state.js';
import { chargeShatterwave, growChainMultiplier } from './chain.js';
import { launchReflectedBolt } from './bolts.js';
import { queueCombatCalloutsByPriority } from './callouts.js';

export function effectiveParryRadius(state) {
  return PARRY.radius + state.upgrades.parryRadiusBonus;
}

export function sampleParryBeforeCollision(state, intent) {
  const p = state.player;
  if (intent.parry && p.parryCooldown <= 0 && p.alive) {
    p.parryTimer = PARRY.activeSeconds;
    p.parryCooldown = PARRY.cooldownSeconds * state.upgrades.cooldownScale;
    p.flashTimer = 0.12;
    resolveParryWindow(state);
    return true;
  }
  return false;
}

export function resolveParryWindow(state) {
  const p = state.player;
  const radius = effectiveParryRadius(state);
  const inner = PARRY.perfectInner - state.upgrades.perfectBandBonus;
  const outer = PARRY.perfectOuter + state.upgrades.perfectBandBonus;
  let parried = 0;
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    const dist = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    if (dist > radius + bolt.kind.radius) continue;
    const toBolt = Math.atan2(bolt.y - p.y, bolt.x - p.x);
    if (angleGap(toBolt, p.aim) > PARRY.coneRadians && dist > 40) continue;
    const perfect = dist >= inner && dist <= outer;
    awardParryPay(state, bolt, perfect);
    const target = nearestLiveSentry(state, bolt.fromSentry);
    launchReflectedBolt(state, bolt, target);
    bolt.active = false;
    parried += 1;
  }
  state.bolts = state.bolts.filter((b) => b.active);
  return parried;
}

export function awardParryPay(state, bolt, perfect) {
  state.stats.parries += 1;
  const multBefore = chainMultiplier(state);
  if (perfect) {
    state.stats.perfects += 1;
    const perfectPay = bolt.kind.score * 2;
    const gained = perfectPay * multBefore;
    state.score += gained;
    const salt = Math.round(bolt.kind.salt * 2 * state.upgrades.saltRate);
    state.salt += salt;
    state.stats.saltEarned += salt;
    growChainMultiplier(state, 2);
    chargeShatterwave(state, SHATTER.perfectCharge);
    applyFracture(state);
    queueCombatCalloutsByPriority(state, {
      kind: 'PERFECT',
      text: `PERFECT +${perfectPay} x2`,
      x: state.player.x,
      y: state.player.y - 96,
    });
    recordEvent(state, 'perfect', bolt.kind.name);
    return gained;
  }
  const gained = bolt.kind.score * multBefore;
  state.score += gained;
  const salt = Math.round(bolt.kind.salt * state.upgrades.saltRate);
  state.salt += salt;
  state.stats.saltEarned += salt;
  growChainMultiplier(state, 1);
  chargeShatterwave(state, SHATTER.parryCharge);
  recordEvent(state, 'parry', bolt.kind.name);
  return gained;
}

export function applyFracture(state) {
  state.fracture = { x: state.player.x, y: state.player.y, age: 0 };
}

export function nearestLiveSentry(state, preferId) {
  let best = null;
  let bestDist = Infinity;
  for (const s of state.sentries) {
    if (!s.alive) continue;
    const d = Math.hypot(s.x - state.player.x, s.y - state.player.y) - (s.id === preferId ? 400 : 0);
    if (d < bestDist) { bestDist = d; best = s; }
  }
  return best;
}

export function checkBoltHitsPlayer(state, onDeath) {
  const p = state.player;
  if (!p.alive || p.invulnTimer > 0) return null;
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    const dist = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    if (dist <= CHAIN.hitRadius + bolt.kind.radius * 0.55) {
      bolt.active = false;
      state.bolts = state.bolts.filter((b) => b.active);
      onDeath(state, bolt);
      return bolt;
    }
  }
  return null;
}
