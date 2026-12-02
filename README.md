# SALT MIRROR — parry-only arena

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/egisiqotuje08/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/egisiqotuje08/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

You have no gun. You have a mirror. Dark sentries on a bright salt floor fire six kinds of
bolts at you — needle, orb, shard, crescent, cross, hex — and the only way to kill anything
is to parry a bolt back into its sender.

- **One rule, ten seconds:** SPACE parries. Parry inside the 120ms perfect band and the
  pay doubles (x2), the fracture ring blooms, and your chain climbs toward x8.
- **Risk pays:** graze a bolt without touching it for risk points; perfects charge the
  shatterwave (E) that clears the whole screen at your current multiplier.
- **Readable escalation:** the wave threat budget grows +18% per wave; crowned elites
  (gold crown, HP 3) join from wave 7; GLAZIER, a crystal boss with a three-beat attack
  cycle (fan → spiral → burst), waits on every 5th wave.
- **Salt draft:** between waves, spend earned salt on one of three upgrades drawn from
  nine — wider mirror, longer fracture, salt magnet, thick glass, quick wrist, chain
  grease, shatter core, risk ledger, heavy reflect.
- **Feel:** input is sampled before collision, so the parry answers in the same frame;
  every death names its killer bolt; R restarts instantly. Exactly one score callout is
  visible at a time (PERFECT > SHATTER > RISK > GRAZE, queued 400ms apart), and the
  nearest threat always carries a red rim and chevron on the top layer.

## Play

Open `game/index.html` in a desktop browser, or serve it: `node serve.ts` then
http://localhost:8080. WASD/arrows move, mouse aims, SPACE/click parries, E shatters,
1/2/3 picks a draft upgrade, R restarts.

## Structure

Fifteen source files under `game/src/`, one job each, named for what they do:
`config` (tuning), `state` (run state), `input` (sampling), `parry` (the one rule),
`bolts` (flight + grazes), `chain` (risk economy), `callouts` (priority popup queue),
`waves` (threat budget + crowned elites), `boss` (GLAZIER three-beat), `draft`
(salt upgrades + wave curve), `render` (arena drawing), `hud` (three-zone HUD +
nearest-threat rim), `screens` (title/draft/game over), `autopilot` (deterministic
pilot + screenshot staging), `main` (fixed-step loop).

Submit ke-7 for make.fun `best-arcade-game-20261201-2000`.
