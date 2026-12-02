// state.js — creates and resets the whole run state: player, score economy, stats, screen phase.
import { FIELD, PLAYER, makeSeededRandom } from './config.js';

export const PHASE = { TITLE: 'title', PLAY: 'play', DRAFT: 'draft', OVER: 'over' };

export function createGameState(seed) {
  return {
    seed,
    rand: makeSeededRandom(seed),
    phase: PHASE.TITLE,
    time: 0,
    wave: 0,
    score: 0,
    best: 0,
    salt: 0,
    lives: PLAYER.startLives,
    chainCount: 0,
    chainTimer: 0,
    shatterMeter: 0,
    shatterReady: false,
    player: {
      x: FIELD.width / 2,
      y: FIELD.arena.y + FIELD.arena.h * 0.62,
      aim: -Math.PI / 2,
      parryTimer: 0,
      parryCooldown: 0,
      flashTimer: 0,
      invulnTimer: 0,
      alive: true,
    },
    sentries: [],
    bolts: [],
    reflected: [],
    boss: null,
    callouts: [],
    visibleCallout: null,
    calloutGapUntil: 0,
    fracture: null,
    shatterRing: null,
    killerBanner: null,
    waveBanner: null,
    draftOffers: [],
    upgrades: {
      parryRadiusBonus: 0,
      perfectBandBonus: 0,
      saltRate: 1,
      cooldownScale: 1,
      chainDecayBonus: 0,
      shatterRate: 1,
      grazeRate: 1,
      pierce: 0,
    },
    stats: {
      parries: 0,
      perfects: 0,
      grazes: 0,
      shatterwaves: 0,
      saltEarned: 0,
      bestChain: 0,
      sentriesDown: 0,
      bossesDown: 0,
    },
    events: [],
  };
}

export function resetRun(state) {
  const best = Math.max(state.best, state.score);
  const fresh = createGameState(state.seed);
  Object.assign(state, fresh);
  state.best = best;
  state.phase = PHASE.PLAY;
  return state;
}

export function chainMultiplier(state) {
  return Math.min(8, 1 + Math.floor(state.chainCount / 2));
}

export function recordEvent(state, kind, detail) {
  state.events.push({ kind, detail, at: state.time });
  if (state.events.length > 240) state.events.shift();
}
