// callouts.js — the priority popup queue: exactly one score callout is visible at a time.
export const CALLOUT_PRIORITY = { PERFECT: 4, SHATTER: 3, RISK: 2, GRAZE: 1, INFO: 0 };
export const CALLOUT_GAP_SECONDS = 0.4;
export const CALLOUT_VISIBLE_SECONDS = 0.95;

export function queueCombatCalloutsByPriority(state, callout) {
  const entry = {
    kind: callout.kind,
    text: callout.text,
    priority: CALLOUT_PRIORITY[callout.kind] ?? 0,
    x: callout.x,
    y: callout.y,
    bornAt: state.time,
  };
  state.callouts.push(entry);
  state.callouts.sort((a, b) => b.priority - a.priority || a.bornAt - b.bornAt);
  if (state.callouts.length > 6) state.callouts.length = 6;
  return entry;
}

export function advanceCalloutQueue(state, dt) {
  if (state.visibleCallout) {
    state.visibleCallout.age += dt;
    if (state.visibleCallout.age >= CALLOUT_VISIBLE_SECONDS) {
      state.visibleCallout = null;
      state.calloutGapUntil = state.time + CALLOUT_GAP_SECONDS;
    }
    return;
  }
  if (state.time < state.calloutGapUntil) return;
  const next = state.callouts.shift();
  if (next) state.visibleCallout = { ...next, age: 0 };
}

export function visibleCalloutCount(state) {
  return state.visibleCallout ? 1 : 0;
}
