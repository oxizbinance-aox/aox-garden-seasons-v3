# Garden Seasons — Plant, Tend, Feast

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-garden-seasons-v3/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-garden-seasons-v3/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An entry for [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

You are Wren, a gardener with a straw hat and a blue watering can, and the
valley has given you sixteen days — four seasons of four days each — to turn
six empty beds into the biggest harvest the Harvest Festival has ever seen.

## How to play

- **Plant:** click a seed packet (or press 1–8), then click an empty plot.
- **Water:** click a growing plant to soak its soil. Thirsty plants sleep.
- **Harvest:** click a ripe plant (gold READY ring) to drop it in the basket.
- **Sell:** fill the market stall's three daily orders, or sell the whole
  basket at once. Each season pays double for two crops — plant for it.
- **Pests:** aphids, slugs and a crow creep in. Click them to shoo them off.
- **Compost:** every third harvest makes compost. Feed a bed to hurry it.
- **Bees:** they circle flowering beds and hurry the growth along.
- **Weather:** sun, rain (free watering!), wind and frost change each morning.
- **End the day** (Space or the green button) to grow overnight, then read
  the day-end summary. After day 16 the Harvest Festival ranks your season.

## The garden

- **8 crops on 1–6 day schedules:** carrot, lettuce, strawberry, tomato,
  corn, sunflower, eggplant, pumpkin — each drawn in its own shape at all
  four growth stages (big seeds, sprout, leafy/flowering, ripe fruit).
- **6 beds × 4 plots**, soil that shows wet or dry, a scarecrow on guard.
- **A season calendar** across the top: all 16 days, the current day ringed
  in gold, finished days ticked off.
- **Seed packets, harvest basket, market stall, compost and bees** all on
  screen at once — the whole game is visible, nothing hides in a menu.
- **Warm cream, terracotta and deep green** palette; every pixel drawn in
  code, no image files; sounds are tiny WebAudio tones, also generated.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network: `game/index.html` opens in desktop Chrome and
plays from its own files alone.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the kit's vendored `vendor/makefun-game.ts`.

## Files

| File | Job |
|---|---|
| `game/index.html` | The page: one canvas, one module script |
| `game/src/config.js` | Crops, seasons, weather, palette, prices |
| `game/src/state.js` | The game state, built fresh |
| `game/src/seasons.js` | Season calendar + double-price rules |
| `game/src/garden.js` | Plant, water, grow overnight, harvest, feed |
| `game/src/weather.js` | Weather rolls, pests, bees |
| `game/src/market.js` | Orders, seed buying, selling the basket |
| `game/src/plants.js` | Drawing every crop at every growth stage |
| `game/src/render.js` | Drawing the HUD, beds, panels and Wren |
| `game/src/screens.js` | Title, day-end and Harvest Festival screens |
| `game/src/input.js` | Mouse and keyboard routing |
| `game/src/audio.js` | WebAudio tones, generated at run time |
| `game/src/shots.js` | Staged states for the screenshots |
| `game/src/main.js` | Boot, main loop, day flow |
| `main.ts` | The hand-in program |
| `serve.ts` | Local static server for play-testing |

## License

MIT — see `LICENSE`.
