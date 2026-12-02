// hud.js — the three-zone HUD, the single visible callout, and the nearest-threat rim drawn above everything.
import { BOLT_KINDS, FIELD } from './config.js';
import { chainMultiplier } from './state.js';
import { findNearestThreat } from './bolts.js';
import { currentBossBeatLabel } from './boss.js';
import { nextBossWave } from './waves.js';
import { drawBoltSilhouette, roundRectPath } from './render.js';

export function drawThreeZoneHud(ctx, state) {
  ctx.fillStyle = '#171233';
  ctx.fillRect(0, 0, FIELD.width, 84);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 84, FIELD.width, 3);
  drawLivesAndSaltZone(ctx, state);
  drawScoreAndChainZone(ctx, state);
  drawWaveAndBossZone(ctx, state);
}

export function drawLivesAndSaltZone(ctx, state) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('SALT MIRROR', 24, 26);
  for (let i = 0; i < state.lives; i += 1) {
    drawHeart(ctx, 34 + i * 34, 52, 13);
  }
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText(`SALT ${state.salt}`, 24 + Math.max(3, state.lives) * 34 + 14, 60);
  ctx.fillStyle = '#bdb2e8';
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText('LIVES', 24, 78);
}

export function drawScoreAndChainZone(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText(`SCORE ${state.score.toLocaleString('en-US')}`, FIELD.width / 2, 40);
  const mult = chainMultiplier(state);
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillStyle = mult >= 8 ? '#ffd166' : '#8be9ff';
  ctx.fillText(`CHAIN x${mult}`, FIELD.width / 2 - 130, 70);
  ctx.fillStyle = state.shatterReady ? '#ffd166' : '#6f639f';
  ctx.fillText(state.shatterReady ? 'SHATTER READY [E]' : `SHATTER ${Math.floor(state.shatterMeter)}%`, FIELD.width / 2 + 130, 70);
  ctx.fillStyle = '#3a2f66';
  ctx.fillRect(FIELD.width / 2 - 90, 74, 180, 5);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(FIELD.width / 2 - 90, 74, 180 * (state.shatterMeter / 100), 5);
}

export function drawWaveAndBossZone(ctx, state) {
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText(`WAVE ${state.wave}`, FIELD.width - 24, 38);
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillStyle = '#ffb3c8';
  const label = state.boss && state.boss.alive ? currentBossBeatLabel(state) : `NEXT BOSS WAVE ${nextBossWave(state.wave)}`;
  ctx.fillText(label, FIELD.width - 24, 64);
  if (state.boss && state.boss.alive) {
    ctx.fillStyle = '#3a2f66';
    ctx.fillRect(FIELD.width - 224, 70, 200, 8);
    ctx.fillStyle = '#ff2e88';
    ctx.fillRect(FIELD.width - 224, 70, 200 * Math.max(0, state.boss.hp / state.boss.maxHp), 8);
  }
}

export function drawVisibleCallout(ctx, state) {
  const c = state.visibleCallout;
  if (!c) return;
  const scale = c.age < 0.12 ? 0.8 + c.age * 1.7 : 1;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(scale, scale);
  ctx.font = 'bold 34px Arial, sans-serif';
  const w = ctx.measureText(c.text).width + 44;
  ctx.fillStyle = c.kind === 'PERFECT' ? '#171233' : 'rgba(23,18,51,0.88)';
  roundRectPath(ctx, -w / 2, -30, w, 52, 14);
  ctx.fill();
  ctx.strokeStyle = c.kind === 'PERFECT' ? '#ffd166' : '#8be9ff';
  ctx.lineWidth = 3;
  roundRectPath(ctx, -w / 2, -30, w, 52, 14);
  ctx.stroke();
  ctx.fillStyle = c.kind === 'PERFECT' ? '#ffd166' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(c.text, 0, 9);
  ctx.restore();
}

export function drawNearestThreatRimOnTop(ctx, state) {
  const bolt = findNearestThreat(state);
  if (!bolt || !state.player.alive) return;
  const r = bolt.kind.radius + 13;
  ctx.save();
  ctx.strokeStyle = '#ff1744';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(bolt.x, bolt.y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bolt.x, bolt.y, r + 5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff1744';
  ctx.beginPath();
  ctx.moveTo(bolt.x, bolt.y - r - 6);
  ctx.lineTo(bolt.x - 11, bolt.y - r - 24);
  ctx.lineTo(bolt.x + 11, bolt.y - r - 24);
  ctx.closePath(); ctx.fill();
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'center';
  const label = `NEAREST ${bolt.kind.name}`;
  const w = ctx.measureText(label).width + 18;
  ctx.fillStyle = '#ff1744';
  roundRectPath(ctx, bolt.x - w / 2, bolt.y - r - 52, w, 24, 7);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, bolt.x, bolt.y - r - 35);
  ctx.restore();
}

export function drawLegendChips(ctx, state) {
  const y = FIELD.height - 34;
  ctx.save();
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  let x = 78;
  const chips = ['SPACE parry', '120ms PERFECT x2', 'E shatterwave', 'R restart'];
  for (const chip of chips) {
    const w = ctx.measureText(chip).width + 20;
    ctx.fillStyle = 'rgba(23,18,51,0.82)';
    roundRectPath(ctx, x, y - 16, w, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(chip, x + 10, y + 2);
    x += w + 10;
  }
  let bx = FIELD.width - 78;
  ctx.textAlign = 'right';
  for (let i = BOLT_KINDS.length - 1; i >= 0; i -= 1) {
    const kind = BOLT_KINDS[i];
    ctx.save();
    ctx.translate(bx - 8, y - 3);
    ctx.fillStyle = kind.color;
    ctx.strokeStyle = '#171233';
    ctx.lineWidth = 2;
    drawBoltSilhouette(ctx, kind.shape, 9);
    ctx.restore();
    bx -= 30;
  }
  ctx.restore();
}

export function drawWaveBanner(ctx, state) {
  if (!state.waveBanner || state.waveBanner.age > 1.6) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - state.waveBanner.age / 1.6);
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 46px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.waveBanner.text, FIELD.width / 2, FIELD.arena.y + 70);
  ctx.restore();
}

export function drawKillerBanner(ctx, state) {
  if (!state.killerBanner || state.killerBanner.age > 2.2) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255,23,68,0.92)';
  roundRectPath(ctx, FIELD.width / 2 - 300, 104, 600, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.killerBanner.text, FIELD.width / 2, 135);
  ctx.restore();
}

export function drawHeart(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff2e88';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.7, -r * 1.1, 0, -r * 0.35);
  ctx.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
