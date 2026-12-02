// main.js — boots SALT MIRROR and runs the fixed-step loop: sample input, step the world, draw the frame.
import { FIELD, PLAYER, STEP, clampToArena } from './config.js';
import { PHASE, createGameState, recordEvent, resetRun } from './state.js';
import { createInputSampler, samplePlayerIntent } from './input.js';
import { advanceBolts, advanceReflectedBolts } from './bolts.js';
import { checkBoltHitsPlayer, sampleParryBeforeCollision } from './parry.js';
import { decayChain, unleashShatterwave } from './chain.js';
import { advanceCalloutQueue } from './callouts.js';
import { advanceSentries, damageSentry, isBossWave, spawnWaveSentries, waveCleared } from './waves.js';
import { advanceBossThreeBeat, damageBoss, spawnGlazierBoss } from './boss.js';
import { applyDraftPick, offerSaltDraft } from './draft.js';
import {
  drawArenaFrame, drawBolts, drawBossCrystal, drawFractureRing, drawMirrorWedge,
  drawReflectedBolts, drawSentries, drawShatterRing,
} from './render.js';
import {
  drawKillerBanner, drawLegendChips, drawNearestThreatRimOnTop, drawThreeZoneHud,
  drawVisibleCallout, drawWaveBanner,
} from './hud.js';
import { drawDraftScreen, drawGameOverScreen, drawTitleScreen } from './screens.js';
import { stageShot } from './autopilot.js';

export function startWave(state, wave) {
  state.wave = wave;
  state.bolts.length = 0;
  state.reflected.length = 0;
  state.boss = null;
  spawnWaveSentries(state);
  if (isBossWave(wave)) spawnGlazierBoss(state);
  state.phase = PHASE.PLAY;
  recordEvent(state, 'wave-start', wave);
}

export function onPlayerDeath(state, bolt) {
  state.lives -= 1;
  state.chainCount = 0;
  state.chainTimer = 0;
  state.killerBanner = { text: `KILLED BY ${bolt.kind.name} BOLT — WAVE ${state.wave}`, age: 0 };
  recordEvent(state, 'death', bolt.kind.name);
  if (state.lives <= 0) {
    state.player.alive = false;
    state.best = Math.max(state.best, state.score);
    state.phase = PHASE.OVER;
    recordEvent(state, 'game-over', state.score);
  } else {
    state.player.invulnTimer = PLAYER.invulnSeconds;
  }
}

export function stepGame(state, intent, dt) {
  state.time += dt;
  if (intent.restart && state.phase !== PHASE.TITLE) {
    resetRun(state);
    startWave(state, 1);
    return state;
  }
  if (state.phase === PHASE.TITLE) {
    if (intent.start) startWave(state, 1);
    return state;
  }
  if (state.phase === PHASE.OVER) return state;
  if (state.phase === PHASE.DRAFT) {
    if (intent.draftPick >= 0 && applyDraftPick(state, intent.draftPick)) {
      startWave(state, state.wave + 1);
    }
    return state;
  }
  const p = state.player;
  p.aim = Math.atan2(intent.aimY - p.y, intent.aimX - p.x);
  const moved = clampToArena(p.x + intent.moveX * PLAYER.speed * dt, p.y + intent.moveY * PLAYER.speed * dt, 34);
  p.x = moved.x;
  p.y = moved.y;
  sampleParryBeforeCollision(state, intent);
  if (intent.shatter) unleashShatterwave(state);
  advanceSentries(state, dt);
  advanceBossThreeBeat(state, dt);
  advanceBolts(state, dt);
  advanceReflectedBolts(state, dt, damageSentry, damageBoss);
  checkBoltHitsPlayer(state, onPlayerDeath);
  decayChain(state, dt);
  advanceCalloutQueue(state, dt);
  advanceEffectTimers(state, dt);
  if (state.phase === PHASE.PLAY && waveCleared(state)) {
    state.bolts.length = 0;
    offerSaltDraft(state);
    state.phase = PHASE.DRAFT;
    recordEvent(state, 'wave-cleared', state.wave);
  }
  return state;
}

export function advanceEffectTimers(state, dt) {
  const p = state.player;
  if (p.parryTimer > 0) p.parryTimer -= dt;
  if (p.parryCooldown > 0) p.parryCooldown -= dt;
  if (p.flashTimer > 0) p.flashTimer -= dt;
  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (state.fracture) {
    state.fracture.age += dt;
    if (state.fracture.age > 0.45) state.fracture = null;
  }
  if (state.shatterRing) {
    state.shatterRing.age += dt;
    state.shatterRing.radius += 620 * dt;
    if (state.shatterRing.age > 0.7) state.shatterRing = null;
  }
  if (state.waveBanner) state.waveBanner.age += dt;
  if (state.killerBanner) state.killerBanner.age += dt;
}

export function drawFrame(ctx, state) {
  drawArenaFrame(ctx, state);
  drawSentries(ctx, state);
  drawBolts(ctx, state);
  drawBossCrystal(ctx, state);
  drawReflectedBolts(ctx, state);
  drawFractureRing(ctx, state);
  drawShatterRing(ctx, state);
  drawMirrorWedge(ctx, state);
  if (state.phase === PHASE.PLAY) drawVisibleCallout(ctx, state);
  drawThreeZoneHud(ctx, state);
  drawLegendChips(ctx, state);
  if (state.phase === PHASE.PLAY) drawWaveBanner(ctx, state);
  if (state.phase === PHASE.PLAY) drawKillerBanner(ctx, state);
  drawNearestThreatRimOnTop(ctx, state);
  if (state.phase === PHASE.TITLE) drawTitleScreen(ctx, state);
  else if (state.phase === PHASE.DRAFT) drawDraftScreen(ctx, state);
  else if (state.phase === PHASE.OVER) drawGameOverScreen(ctx, state);
}

export function bootSaltMirror() {
  const canvas = document.getElementById('game');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const state = stageShot(shot, stepGame);
    drawFrame(ctx, state);
    window.__saltMirrorShot = {
      shot,
      wave: state.wave,
      score: state.score,
      lives: state.lives,
      sentriesAlive: state.sentries.filter((s) => s.alive).length,
      bolts: state.bolts.length,
      chain: state.chainCount,
      shatterReady: state.shatterReady,
      visibleCallout: state.visibleCallout ? state.visibleCallout.text : null,
      phase: state.phase,
      stats: state.stats,
    };
    window.__shotReady = true;
    return;
  }
  const state = createGameState(20261202);
  spawnWaveSentriesPreview(state);
  const sampler = createInputSampler(canvas);
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    let first = true;
    while (acc >= STEP) {
      const intent = first ? samplePlayerIntent(sampler, state.player) : samplePlayerIntent(sampler, state.player);
      stepGame(state, intent, STEP);
      first = false;
      acc -= STEP;
    }
    drawFrame(ctx, state);
    playEventSounds(state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function spawnWaveSentriesPreview(state) {
  state.wave = 1;
  spawnWaveSentries(state);
  state.waveBanner = null;
}

let audioCtx = null;
export function playEventSounds(state) {
  const fresh = state.events.filter((e) => !e.played);
  if (fresh.length === 0) return;
  for (const e of fresh) e.played = true;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    for (const e of fresh.slice(-3)) {
      const freq = e.kind === 'perfect' ? 880 : e.kind === 'death' ? 140 : e.kind === 'shatterwave' ? 520 : 440;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    }
  } catch { /* sound is decoration; silence never blocks play */ }
}

if (typeof document !== 'undefined') {
  bootSaltMirror();
}
