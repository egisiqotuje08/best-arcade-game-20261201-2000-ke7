// chain.js — the risk economy: chain multiplier, graze pay, shatterwave charge and release.
import { CHAIN, SHATTER } from './config.js';
import { chainMultiplier, recordEvent } from './state.js';
import { queueCombatCalloutsByPriority } from './callouts.js';

export function growChainMultiplier(state, steps) {
  state.chainCount += steps;
  state.chainTimer = CHAIN.decaySeconds + state.upgrades.chainDecayBonus;
  const mult = chainMultiplier(state);
  state.stats.bestChain = Math.max(state.stats.bestChain, mult);
  return mult;
}

export function decayChain(state, dt) {
  if (state.chainCount <= 0) return;
  state.chainTimer -= dt;
  if (state.chainTimer <= 0) {
    state.chainCount = Math.max(0, state.chainCount - 4);
    state.chainTimer = 0.7;
  }
}

export function chargeShatterwave(state, amount) {
  if (state.shatterReady) return;
  state.shatterMeter = Math.min(SHATTER.meterMax, state.shatterMeter + amount * state.upgrades.shatterRate);
  if (state.shatterMeter >= SHATTER.meterMax) {
    state.shatterReady = true;
    recordEvent(state, 'shatter-ready', state.wave);
  }
}

export function awardGrazeRisk(state, bolt) {
  const mult = chainMultiplier(state);
  const points = Math.round(50 * mult * state.upgrades.grazeRate);
  state.score += points;
  state.stats.grazes += 1;
  growChainMultiplier(state, 1);
  chargeShatterwave(state, SHATTER.grazeCharge);
  const risky = mult >= 5;
  queueCombatCalloutsByPriority(state, {
    kind: risky ? 'RISK' : 'GRAZE',
    text: risky ? `RISK +${points}` : `GRAZE +${points}`,
    x: state.player.x,
    y: state.player.y - 64,
  });
  recordEvent(state, 'graze', bolt.kind.name);
  return points;
}

export function unleashShatterwave(state) {
  if (!state.shatterReady) return 0;
  state.shatterReady = false;
  state.shatterMeter = 0;
  state.stats.shatterwaves += 1;
  const mult = chainMultiplier(state);
  let points = 0;
  for (const bolt of state.bolts) {
    if (bolt.active) points += bolt.kind.score;
  }
  points *= mult;
  state.score += points;
  const salt = Math.round(points / 25 * state.upgrades.saltRate);
  state.salt += salt;
  state.stats.saltEarned += salt;
  state.bolts.length = 0;
  state.shatterRing = { x: state.player.x, y: state.player.y, radius: 40, age: 0 };
  queueCombatCalloutsByPriority(state, {
    kind: 'SHATTER',
    text: `SHATTERWAVE +${points}`,
    x: state.player.x,
    y: state.player.y - 92,
  });
  recordEvent(state, 'shatterwave', points);
  return points;
}
