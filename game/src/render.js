// render.js — draws the arena world: bright salt floor, dark sentries, six bolt silhouettes, the mirror wedge.
import { FIELD } from './config.js';
import { effectiveParryRadius } from './parry.js';

export const PALETTE = {
  backdrop: '#120e2a',
  floor: '#f2e7cf',
  floorLine: '#e2d2ac',
  sentryBody: '#1d1836',
  sentryRim: '#0d0a1f',
  crown: '#f5b301',
  mirror: '#18c8e8',
  mirrorCore: '#ffffff',
  ink: '#171233',
};

export function drawArenaFrame(ctx, state) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawSaltFloor(ctx, state);
}

export function drawSaltFloor(ctx, state) {
  const a = FIELD.arena;
  ctx.fillStyle = PALETTE.floor;
  roundRectPath(ctx, a.x, a.y, a.w, a.h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 1;
  for (let gx = a.x + 57; gx < a.x + a.w; gx += 57) {
    ctx.beginPath(); ctx.moveTo(gx, a.y + 8); ctx.lineTo(gx, a.y + a.h - 8); ctx.stroke();
  }
  for (let gy = a.y + 53; gy < a.y + a.h; gy += 53) {
    ctx.beginPath(); ctx.moveTo(a.x + 8, gy); ctx.lineTo(a.x + a.w - 8, gy); ctx.stroke();
  }
  ctx.strokeStyle = '#b39b5e';
  ctx.lineWidth = 3;
  roundRectPath(ctx, a.x, a.y, a.w, a.h, 18);
  ctx.stroke();
}

export function drawSentries(ctx, state) {
  for (const s of state.sentries) {
    if (!s.alive) continue;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.fillStyle = s.flash > 0 ? '#5a4a8a' : PALETTE.sentryBody;
    ctx.strokeStyle = PALETTE.sentryRim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    const toPlayer = Math.atan2(state.player.y - s.y, state.player.x - s.x);
    ctx.rotate(toPlayer);
    ctx.fillStyle = '#ff2e88';
    ctx.beginPath();
    ctx.moveTo(s.radius + 10, 0);
    ctx.lineTo(s.radius - 6, -8);
    ctx.lineTo(s.radius - 6, 8);
    ctx.closePath(); ctx.fill();
    ctx.rotate(-toPlayer);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
    if (s.crowned) drawEliteCrown(ctx, s);
    ctx.restore();
    if (s.crowned && s.hp < s.maxHp) {
      ctx.fillStyle = '#171233';
      ctx.fillRect(s.x - 22, s.y - s.radius - 16, 44, 6);
      ctx.fillStyle = PALETTE.crown;
      ctx.fillRect(s.x - 22, s.y - s.radius - 16, 44 * (s.hp / s.maxHp), 6);
    }
  }
}

export function drawEliteCrown(ctx, sentry) {
  ctx.fillStyle = PALETTE.crown;
  ctx.strokeStyle = '#8a6100';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -sentry.radius - 2);
  ctx.lineTo(-16, -sentry.radius - 14);
  ctx.lineTo(-6, -sentry.radius - 6);
  ctx.lineTo(0, -sentry.radius - 17);
  ctx.lineTo(6, -sentry.radius - 6);
  ctx.lineTo(16, -sentry.radius - 14);
  ctx.lineTo(16, -sentry.radius - 2);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawBolts(ctx, state) {
  for (const bolt of state.bolts) {
    if (!bolt.active) continue;
    ctx.save();
    ctx.translate(bolt.x, bolt.y);
    ctx.rotate(bolt.angle);
    ctx.fillStyle = bolt.kind.color;
    ctx.strokeStyle = '#171233';
    ctx.lineWidth = 3;
    drawBoltSilhouette(ctx, bolt.kind.shape, bolt.kind.radius);
    ctx.restore();
  }
}

export function drawBoltSilhouette(ctx, shape, r) {
  ctx.beginPath();
  if (shape === 'needle') {
    ctx.moveTo(r + 12, 0); ctx.lineTo(-r, -6); ctx.lineTo(-r + 5, 0); ctx.lineTo(-r, 6);
  } else if (shape === 'orb') {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  } else if (shape === 'shard') {
    ctx.moveTo(r + 6, 0); ctx.lineTo(0, -r); ctx.lineTo(-r - 6, 0); ctx.lineTo(0, r);
  } else if (shape === 'crescent') {
    ctx.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(r * 0.55, 0, r * 0.72, Math.PI * 1.5, Math.PI * 0.5, true);
  } else if (shape === 'cross') {
    const w = r * 0.42;
    ctx.rect(-w, -r, w * 2, r * 2);
    ctx.rect(-r, -w, r * 2, w * 2);
  } else {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * r; const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(0, 0, Math.max(3, r * 0.28), 0, Math.PI * 2); ctx.fill();
}

export function drawReflectedBolts(ctx, state) {
  for (const shot of state.reflected) {
    if (!shot.active) continue;
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.rotate(shot.angle);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = shot.kind.color;
    ctx.lineWidth = 3;
    drawBoltSilhouette(ctx, shot.kind.shape, shot.kind.radius * 0.9);
    ctx.restore();
  }
}

export function drawMirrorWedge(ctx, state) {
  const p = state.player;
  if (!p.alive) return;
  const radius = effectiveParryRadius(state);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.strokeStyle = p.parryTimer > 0 ? 'rgba(24,200,232,0.95)' : 'rgba(24,200,232,0.35)';
  ctx.lineWidth = p.parryTimer > 0 ? 5 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, p.aim - 1.25, p.aim + 1.25);
  ctx.stroke();
  if (p.invulnTimer > 0 && Math.floor(state.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.rotate(p.aim);
  ctx.fillStyle = PALETTE.mirror;
  ctx.strokeStyle = '#0b5e73';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(-20, -24);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-20, 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.mirrorCore;
  ctx.beginPath();
  ctx.moveTo(22, 0); ctx.lineTo(-8, -11); ctx.lineTo(-3, 0); ctx.lineTo(-8, 11);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (p.flashTimer > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius + 8, p.aim - 1.25, p.aim + 1.25);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawFractureRing(ctx, state) {
  if (!state.fracture) return;
  const f = state.fracture;
  const radius = effectiveParryRadius(state) + f.age * 130;
  const alpha = Math.max(0, 0.95 - f.age * 2.4);
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(f.x, f.y, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = `rgba(24,200,232,${alpha * 0.8})`;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(f.x, f.y, radius + 7, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawShatterRing(ctx, state) {
  if (!state.shatterRing) return;
  const r = state.shatterRing;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.9)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawBossCrystal(ctx, state) {
  const boss = state.boss;
  if (!boss || !boss.alive) return;
  ctx.save();
  ctx.translate(boss.x, boss.y);
  ctx.fillStyle = boss.flash > 0 ? '#c9b8ff' : '#6d4bd8';
  ctx.strokeStyle = '#2a1660';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -boss.radius - 18);
  ctx.lineTo(boss.radius, -10);
  ctx.lineTo(boss.radius * 0.55, boss.radius);
  ctx.lineTo(-boss.radius * 0.55, boss.radius);
  ctx.lineTo(-boss.radius, -10);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9e2ff';
  ctx.beginPath();
  ctx.moveTo(0, -boss.radius + 6);
  ctx.lineTo(20, 0); ctx.lineTo(0, boss.radius - 12); ctx.lineTo(-20, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff2e88';
  ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#171233';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GLAZIER', boss.x, boss.y - boss.radius - 30);
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
