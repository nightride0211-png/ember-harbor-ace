# Ember Harbor Ace

A sunset seaplane duel for make.fun's flight game bounty. Mara Vane, the
harbor ace, races rival ace Silas Crowe to the golden rings before the sun
touches the sea. **Dive to trade altitude for speed (84 -> 132), then climb
or loop through the ring** — the forecast panel on the cover says exactly
what the dive buys, and Crowe's intent is stated before he moves.

12 rival aces, 36 harbor rings, 48 maneuvers, 9 island runways, 18 named
combos. Lit altimeter / speed / heading gauges, a runway and target rings
ahead, island terrain and harbor ships below, and a sun-and-fuel deadline.

## Play

Serve `game/` statically (or `node serve.ts`, then http://localhost:8080).

- Arrows / WASD — pitch and turn (dive with Down to gain speed)
- SPACE — fire
- 1-5 — play a maneuver card: Dive, Loop, Barrel, Flare, Burst
- P pause, R restart, ESC title. Mouse clicks cards and buttons.

Rings only count at 110 knots or faster, so every ring starts with a dive.
First to 2,480, or the last plane flying when the sun sets, takes the harbor.

All art is drawn in code on canvas; no network requests, no libraries.
Screenshots are real renders via `?shot=1..4` (cover duel, title with rival
ladder, victory, defeat).

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library. Locally:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/nightride0211-png/ember-harbor-ace/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/nightride0211-png/ember-harbor-ace/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

Entered in [Make the best flight game](https://make.fun/bounty/best-flight-game-20261219-1200) on make.fun.
