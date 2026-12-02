// input.js — samples keyboard and mouse into one intent per frame, before any collision runs.
export function createInputSampler(canvas) {
  const keys = new Set();
  const mouse = { x: 640, y: 300, down: false };
  const pressed = new Set();
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (!keys.has(k)) pressed.add(k);
      keys.add(k);
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * canvas.width;
      mouse.y = ((e.clientY - r.top) / r.height) * canvas.height;
    });
    canvas.addEventListener('mousedown', () => { mouse.down = true; pressed.add('mouse'); });
    window.addEventListener('mouseup', () => { mouse.down = false; });
  }
  return { keys, mouse, pressed };
}

export function samplePlayerIntent(sampler, player) {
  const k = sampler.keys;
  const intent = {
    moveX: (k.has('d') || k.has('arrowright') ? 1 : 0) - (k.has('a') || k.has('arrowleft') ? 1 : 0),
    moveY: (k.has('s') || k.has('arrowdown') ? 1 : 0) - (k.has('w') || k.has('arrowup') ? 1 : 0),
    aimX: sampler.mouse.x,
    aimY: sampler.mouse.y,
    parry: sampler.pressed.has(' ') || sampler.pressed.has('mouse'),
    shatter: sampler.pressed.has('e') || sampler.pressed.has('shift'),
    restart: sampler.pressed.has('r'),
    start: sampler.pressed.has(' ') || sampler.pressed.has('enter') || sampler.pressed.has('mouse'),
    draftPick: sampler.pressed.has('1') ? 0 : sampler.pressed.has('2') ? 1 : sampler.pressed.has('3') ? 2 : -1,
  };
  if (intent.moveX !== 0 || intent.moveY !== 0) {
    const len = Math.hypot(intent.moveX, intent.moveY);
    intent.moveX /= len;
    intent.moveY /= len;
  }
  sampler.pressed.clear();
  return intent;
}

export function idleIntent(player) {
  return {
    moveX: 0, moveY: 0,
    aimX: player.x, aimY: player.y - 120,
    parry: false, shatter: false, restart: false, start: false, draftPick: -1,
  };
}
