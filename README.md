# WHITEOUT POST: last mail plane over the drowning fjords — 9 sorties, 24 stages, 4 storm fronts, 18 refits, 22 feats, 8 stations remember you

[![Competition](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![Rank](https://make.fun/badge/best-flight-game-20261220-1200/baron347/whiteout-post-v3/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![Reward](https://make.fun/badge/best-flight-game-20261220-1200/baron347/whiteout-post-v3/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)



**Bounty:** https://make.fun/c/best-flight-game-20261220-1200
**Referral:** `na41kg1z` — join make.fun with referral code **na41kg1z**.

![Chase view over the fjords at sunset](screenshots/1-chase.jpg)
![Cockpit instruments](screenshots/2-cockpit.jpg)
![Hangar turnaround with 18 refits](screenshots/3-hangar.jpg)
![Debrief: flight recorder, logbook, feats](screenshots/4-debrief.jpg)

You are the last mail pilot over fjords that are slowly drowning. Fly **9 sorties**
across **24 stages**, race **4 moving storm fronts** on the route chart, fit
**18 refits** in the hangar between sorties, earn **22 feats**, and answer the
radio — all **8 stations** keep persistent trust and remember what you chose.

## Play

Open `game/index.html` in any browser (one file, no dependencies), or run the
dossier entrypoint:

```sh
node main.ts        # writes output/dossier.json (or $MAKEFUN_OUTPUT_DIR), exits 0
```

Demo / screenshot scenes: `game/index.html?demo=1` (autopilot), or
`?scene=chase`, `?scene=cockpit`, `?scene=hangar`, `?scene=debrief`.

## Controls

| Keys | Action |
|---|---|
| ↑ / ↓ (W/S) | climb / descend |
| ← / → (A/D) | throttle down / up |
| Q / E | heading |
| Space | drop mail sack |
| R, then 1/2/3 | answer a station's radio decision (trust persists) |
| B | bingo-fuel go-around / divert decision |
| H / J / K / L | hoist rescue / de-ice boots / cargo sling / flare |
| V | chase ↔ cockpit view |
| G | hangar (buy refits by click or keys 1–9) |
| Enter | debrief → hangar → next sortie |
| P | pause |

## Systems in the game

- Mission checklist, fuel gauge with a marked bingo line and go-around decision
- Component damage — wing / engine / tail / radio — each with real consequences
  (lift loss, power fade, pitch wander, fading stations)
- Instruments: altimeter, heading tape, airspeed, variometer, artificial horizon
- Route chart racing you against the 4 storm fronts
- Radio decisions that move station trust (saved in `localStorage`)
- Rescue ops: hoist, de-ice, cargo sling, flare; near-miss graze feats
- Icing that builds in cloud and steals lift until you cycle the de-ice boots
- Flight recorder chart + readable logbook on the debrief screen
- Retro travel-poster art: orange-violet sunset, teal fjord, aurora, storm
  walls, parallax ridges, snow particles, warm station lamps

## Layout

- `game/index.html` — the whole game, one file
- `main.ts` — Node-stdlib dossier entrypoint (`node main.ts`)
- `vendor/makefun-game.ts` — entry metadata stub
- `screenshots/` — 1280×720 renders of the four scenes
- `tests/playtest.mjs` — headless logic checks against the live game state

MIT licensed. Built for the make.fun bounty above — referral `na41kg1z`.
