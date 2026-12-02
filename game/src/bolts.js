// bolts.js — enemy bolts: firing, flight, graze detection, and reflected bolts hunting sentries.
import { CHAIN, boltKindByIndex } from './config.js';
import { awardGrazeRisk } from './chain.js';

export function fireBoltFromSentry(state, sentry, kindIndex) {
  const kind = boltKindByIndex(kindIndex);
  const dx = state.player.x - sentry.x;
  const dy = state.player.y - sentry.y;
  const len = Math.hypot(dx, dy) || 1;
  const spread = (state.rand() - 0.5) * 0.16;
  const baseAngle = Math.atan2(dy, dx) + spread;
  const bolt = {
    active: true,
    kind,
    x: sentry.x,
    y: sentry.y,
    vx: Math.cos(baseAngle) * kind.speed,
    vy: Math.sin(baseAngle) * kind.speed,
    angle: baseAngle,
    grazed: false,
    fromSentry: sentry.id,
    age: 0,
  };
  state.bolts.push(bolt);
  return bolt;
}

export function fireAimedBolt(state, x, y, kindIndex, angle, speedScale) {
  const kind = boltKindByIndex(kindIndex);
  const bolt = {
    active: true,
    kind,
    x, y,
    vx: Math.cos(angle) * kind.speed * (speedScale || 1),
    vy: Math.sin(angle) * kind.speed * (speedScale || 1),
    angle,
    grazed: false,
    fromSentry: -1,
    age: 0,
  };
  state.bolts.push(bolt);
  return bolt;
}

export function advanceBolts(state, dt) {
  const p = state.player;
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    bolt.age += dt;
    const prevDist = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    if (bolt.kind.shape === 'crescent') {
      const wob = Math.sin(bolt.age * 9) * 46 * dt;
      bolt.x += -bolt.vy / bolt.kind.speed * wob;
      bolt.y += bolt.vx / bolt.kind.speed * wob;
    }
    const dist = Math.hypot(bolt.x - p.x, bolt.y - p.y);
    if (!bolt.grazed && prevDist > CHAIN.grazeRadius && dist <= CHAIN.grazeRadius && dist > CHAIN.hitRadius && p.alive) {
      bolt.grazed = true;
      awardGrazeRisk(state, bolt);
    }
    if (bolt.x < -60 || bolt.x > 1340 || bolt.y < -60 || bolt.y > 860) bolt.active = false;
  }
  state.bolts = state.bolts.filter((b) => b.active);
}

export function launchReflectedBolt(state, bolt, target) {
  const speed = 640;
  let angle;
  if (target) {
    angle = Math.atan2(target.y - state.player.y, target.x - state.player.x);
  } else {
    angle = state.player.aim;
  }
  state.reflected.push({
    active: true,
    kind: bolt.kind,
    x: state.player.x + Math.cos(angle) * 30,
    y: state.player.y + Math.sin(angle) * 30,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    pierce: state.upgrades.pierce,
    targetId: target ? target.id : -2,
  });
}

export function advanceReflectedBolts(state, dt, onSentryHit, onBossHit) {
  for (const shot of state.reflected) {
    if (!shot.active) continue;
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    if (state.boss && state.boss.alive) {
      const d = Math.hypot(shot.x - state.boss.x, shot.y - state.boss.y);
      if (d < state.boss.radius + shot.kind.radius) {
        onBossHit(state, shot);
        shot.active = false;
        continue;
      }
    }
    for (const sentry of state.sentries) {
      if (!sentry.alive) continue;
      const d = Math.hypot(shot.x - sentry.x, shot.y - sentry.y);
      if (d < sentry.radius + shot.kind.radius) {
        onSentryHit(state, sentry, shot);
        if (shot.pierce > 0) shot.pierce -= 1;
        else shot.active = false;
        break;
      }
    }
    if (shot.x < -40 || shot.x > 1320 || shot.y < -40 || shot.y > 840) shot.active = false;
  }
  state.reflected = state.reflected.filter((s) => s.active);
}

export function findNearestThreat(state) {
  let best = null;
  let bestDist = Infinity;
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    const d = Math.hypot(bolt.x - state.player.x, bolt.y - state.player.y);
    if (d < bestDist) { bestDist = d; best = bolt; }
  }
  return best;
}
