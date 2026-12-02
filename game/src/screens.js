// screens.js — the full-screen faces: title, the salt draft with its wave curve, and game over with full stats.
import { FIELD } from './config.js';
import { waveCurveLines } from './draft.js';
import { roundRectPath } from './render.js';

export function drawTitleScreen(ctx, state) {
  dimArena(ctx, 0.82);
  drawScreenPanel(ctx, 190, 196, 900, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 84px Arial, sans-serif';
  ctx.fillText('SALT MIRROR', FIELD.width / 2, 300);
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillStyle = '#0b5e73';
  ctx.fillText('You have no gun. You have a mirror. Parry everything.', FIELD.width / 2, 348);
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('SPACE / CLICK — parry the bolt back at its sentry', FIELD.width / 2, 404);
  ctx.fillText('Parry inside the 120ms band: PERFECT pays x2 and fractures the ring', FIELD.width / 2, 436);
  ctx.fillText('Chain to x8 · graze for risk pay · E unleashes the shatterwave', FIELD.width / 2, 468);
  ctx.fillText('GLAZIER waits on every 5th wave · draft salt between waves', FIELD.width / 2, 500);
  ctx.fillStyle = '#ff2e88';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('PRESS SPACE TO START', FIELD.width / 2, 572);
}

export function drawDraftScreen(ctx, state) {
  dimArena(ctx, 0.85);
  drawScreenPanel(ctx, 120, 116, 1040, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillText(`WAVE ${state.wave} CLEARED — SALT DRAFT`, FIELD.width / 2, 170);
  const lines = waveCurveLines(state);
  ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillStyle = '#0b5e73';
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, 212 + i * 30);
  });
  const cardW = 300;
  const gap = 28;
  const totalW = cardW * 3 + gap * 2;
  const startX = (FIELD.width - totalW) / 2;
  const y = 392;
  state.draftOffers.forEach((offer, i) => {
    const x = startX + i * (cardW + gap);
    const affordable = offer.cost <= state.salt;
    ctx.fillStyle = affordable ? '#171233' : '#5c5570';
    roundRectPath(ctx, x, y, cardW, 190, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    roundRectPath(ctx, x, y, cardW, 190, 16);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(`[${i + 1}] ${offer.name}`, x + cardW / 2, y + 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px Arial, sans-serif';
    wrapText(ctx, offer.detail, x + cardW / 2, y + 92, cardW - 36, 26);
    ctx.fillStyle = affordable ? '#8be9ff' : '#ffb3c8';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText(`${offer.cost} SALT`, x + cardW / 2, y + 162);
  });
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('Press 1, 2 or 3 — the next wave starts the moment you pick', FIELD.width / 2, 640);
}

export function drawGameOverScreen(ctx, state) {
  dimArena(ctx, 0.88);
  drawScreenPanel(ctx, 150, 140, 980, 570);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 76px Arial, sans-serif';
  ctx.fillText('GAME OVER', FIELD.width / 2, 230);
  if (state.killerBanner) {
    ctx.fillStyle = '#ff1744';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(state.killerBanner.text, FIELD.width / 2, 272);
  }
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText(`FINAL SCORE ${state.score.toLocaleString('en-US')}`, FIELD.width / 2, 336);
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillStyle = '#0b5e73';
  ctx.fillText(`BEST ${Math.max(state.best, state.score).toLocaleString('en-US')}`, FIELD.width / 2, 372);
  const rows = [
    ['WAVE REACHED', state.wave],
    ['BEST CHAIN', `x${state.stats.bestChain}`],
    ['PERFECT PARRIES', state.stats.perfects],
    ['TOTAL PARRIES', state.stats.parries],
    ['GRAZES', state.stats.grazes],
    ['SHATTERWAVES', state.stats.shatterwaves],
    ['SENTRIES DOWN', state.stats.sentriesDown],
    ['BOSSES DOWN', state.stats.bossesDown],
    ['SALT EARNED', state.stats.saltEarned],
  ];
  ctx.font = 'bold 20px Arial, sans-serif';
  rows.forEach((row, i) => {
    const col = i % 3;
    const r = Math.floor(i / 3);
    const x = FIELD.width / 2 - 320 + col * 320;
    const y = 436 + r * 62;
    ctx.fillStyle = '#171233';
    ctx.fillText(row[0], x, y);
    ctx.fillStyle = '#ff2e88';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText(String(row[1]), x, y + 34);
    ctx.font = 'bold 20px Arial, sans-serif';
  });
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('PRESS R — INSTANT RESTART', FIELD.width / 2, 676);
}

export function drawScreenPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#f7efdb';
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = '#b39b5e';
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 20);
  ctx.stroke();
  ctx.restore();
}

export function dimArena(ctx, alpha) {
  const a = FIELD.arena;
  ctx.save();
  ctx.fillStyle = `rgba(242,231,207,${alpha})`;
  roundRectPath(ctx, a.x, a.y, a.w, a.h, 18);
  ctx.fill();
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
}
