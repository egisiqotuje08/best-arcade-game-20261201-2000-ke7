// boss.js — GLAZIER, the crystal boss of every fifth wave, attacking in a readable three-beat cycle.
import { FIELD } from './config.js';
import { fireAimedBolt } from './bolts.js';
import { recordEvent } from './state.js';

export const BOSS_BEATS = ['FAN', 'SPIRAL', 'BURST'];

export function spawnGlazierBoss(state) {
  state.boss = {
    alive: true,
    name: 'GLAZIER',
    x: FIELD.width / 2,
    y: FIELD.arena.y + 118,
    radius: 62,
    hp: 26 + state.wave * 2,
    maxHp: 26 + state.wave * 2,
    beat: 0,
    beatTimer: 1.6,
    spiralAngle: 0,
    flash: 0,
    driftPhase: 0,
  };
  recordEvent(state, 'boss-spawn', state.wave);
  return state.boss;
}

export function advanceBossThreeBeat(state, dt) {
  const boss = state.boss;
  if (!boss || !boss.alive) return;
  if (boss.flash > 0) boss.flash -= dt;
  boss.driftPhase += dt;
  boss.x = FIELD.width / 2 + Math.sin(boss.driftPhase * 0.55) * 190;
  boss.beatTimer -= dt;
  if (boss.beatTimer > 0) return;
  const beat = BOSS_BEATS[boss.beat % 3];
  if (beat === 'FAN') fireBossFan(state, boss);
  else if (beat === 'SPIRAL') fireBossSpiral(state, boss);
  else fireBossBurst(state, boss);
  boss.beat += 1;
  boss.beatTimer = 2.1;
}

export function fireBossFan(state, boss) {
  const base = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
  for (let i = -3; i <= 3; i += 1) {
    fireAimedBolt(state, boss.x, boss.y + 30, 2, base + i * 0.17, 0.95);
  }
  recordEvent(state, 'boss-fan', boss.beat);
}

export function fireBossSpiral(state, boss) {
  for (let i = 0; i < 10; i += 1) {
    const angle = boss.spiralAngle + (i / 10) * Math.PI * 2;
    fireAimedBolt(state, boss.x, boss.y, i % 6, angle, 0.8);
  }
  boss.spiralAngle += 0.55;
  recordEvent(state, 'boss-spiral', boss.beat);
}

export function fireBossBurst(state, boss) {
  const base = Math.atan2(state.player.y - boss.y, state.player.x - boss.x);
  for (let i = 0; i < 5; i += 1) {
    fireAimedBolt(state, boss.x, boss.y + 24, 0, base + (i - 2) * 0.06, 1.12);
  }
  recordEvent(state, 'boss-burst', boss.beat);
}

export function damageBoss(state, shot) {
  const boss = state.boss;
  if (!boss || !boss.alive) return 0;
  boss.hp -= 1;
  boss.flash = 0.12;
  state.score += 120;
  if (boss.hp <= 0) {
    boss.alive = false;
    state.stats.bossesDown += 1;
    state.score += 3000;
    state.salt += 120;
    state.stats.saltEarned += 120;
    recordEvent(state, 'boss-down', state.wave);
    return 3000;
  }
  return 120;
}

export function currentBossBeatLabel(state) {
  if (!state.boss || !state.boss.alive) return '';
  return `GLAZIER · BEAT ${BOSS_BEATS[state.boss.beat % 3]}`;
}
