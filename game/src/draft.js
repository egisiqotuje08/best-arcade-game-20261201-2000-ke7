// draft.js — the between-wave salt draft: nine upgrades, three offered, the wave curve shown beside them.
import { PLAYER } from './config.js';
import { recordEvent } from './state.js';
import { isBossWave, nextBossWave, scaleWaveThreatBudget, threatBudgetGrowthLabel } from './waves.js';

export const SALT_UPGRADES = [
  { id: 'wide-mirror', name: 'WIDE MIRROR', detail: 'Parry radius +18', cost: 30, apply: (s) => { s.upgrades.parryRadiusBonus += 18; } },
  { id: 'long-fracture', name: 'LONG FRACTURE', detail: 'Perfect band +10 each side', cost: 40, apply: (s) => { s.upgrades.perfectBandBonus += 10; } },
  { id: 'salt-magnet', name: 'SALT MAGNET', detail: 'Salt earned +25%', cost: 35, apply: (s) => { s.upgrades.saltRate *= 1.25; } },
  { id: 'thick-glass', name: 'THICK GLASS', detail: '+1 life (max 5)', cost: 60, apply: (s) => { s.lives = Math.min(PLAYER.maxLives, s.lives + 1); } },
  { id: 'quick-wrist', name: 'QUICK WRIST', detail: 'Parry cooldown -30%', cost: 35, apply: (s) => { s.upgrades.cooldownScale *= 0.7; } },
  { id: 'chain-grease', name: 'CHAIN GREASE', detail: 'Chain holds +1.2s longer', cost: 30, apply: (s) => { s.upgrades.chainDecayBonus += 1.2; } },
  { id: 'shatter-core', name: 'SHATTER CORE', detail: 'Shatterwave charges +40%', cost: 40, apply: (s) => { s.upgrades.shatterRate *= 1.4; } },
  { id: 'risk-ledger', name: 'RISK LEDGER', detail: 'Graze pay doubled', cost: 45, apply: (s) => { s.upgrades.grazeRate *= 2; } },
  { id: 'heavy-reflect', name: 'HEAVY REFLECT', detail: 'Reflected bolts pierce +1', cost: 50, apply: (s) => { s.upgrades.pierce += 1; } },
];

export function offerSaltDraft(state) {
  const pool = [...SALT_UPGRADES];
  const offers = [];
  while (offers.length < 3 && pool.length > 0) {
    const idx = Math.floor(state.rand() * pool.length);
    offers.push(pool.splice(idx, 1)[0]);
  }
  if (!offers.some((o) => o.cost <= state.salt)) {
    state.salt += 40;
    state.stats.saltEarned += 40;
    recordEvent(state, 'draft-salt-grant', 40);
  }
  state.draftOffers = offers;
  return offers;
}

export function applyDraftPick(state, index) {
  const offer = state.draftOffers[index];
  if (!offer) return false;
  if (offer.cost > state.salt) return false;
  state.salt -= offer.cost;
  offer.apply(state);
  recordEvent(state, 'draft-pick', offer.id);
  state.draftOffers = [];
  return true;
}

export function waveCurveLines(state) {
  const wave = state.wave;
  const next = wave + 1;
  const lines = [
    `WAVE ${wave} CLEARED → WAVE ${next}`,
    `NEXT BOSS WAVE ${nextBossWave(wave)}${isBossWave(next) ? ' — GLAZIER RETURNS' : ''}`,
    threatBudgetGrowthLabel(wave),
    `SENTRIES NEXT WAVE: ${scaleWaveThreatBudget(next)}${next >= 7 ? ' + CROWNED ELITES (HP 3)' : ''}`,
    `SALT BANK: ${state.salt} · SPEND IT OR THE MIRROR STAYS THIN`,
  ];
  return lines;
}
