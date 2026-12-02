// Garden Seasons — the game state: one plain object, built fresh, never mutated
// anywhere but the garden/market/weather modules. Screens read it, never write it.

import { BEDS, PLOTS_PER_BED, START_COINS, CROPS } from './config.js';

export function emptyPlot() {
  return { crop: null, stage: 0, progress: 0, water: 0, pest: null, fed: false };
}

export function newGameState() {
  const plots = [];
  for (let b = 0; b < BEDS; b++) {
    for (let p = 0; p < PLOTS_PER_BED; p++) plots.push(emptyPlot());
  }
  return {
    screen: 'title',            // title | play | dayend | festival
    day: 1,                     // 1..16
    coins: START_COINS,
    seeds: { carrot: 2, lettuce: 1, strawberry: 1, tomato: 0, corn: 0, sunflower: 0, eggplant: 0, pumpkin: 0 },
    basket: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    plots,
    orders: [],
    weather: 'sun',
    compost: 1,
    feedMode: false,
    selectedSeed: 'carrot',
    hoverPlot: -1,
    hoverBed: -1,
    mouse: { x: 0, y: 0, inside: false },
    sound: true,
    bees: [],
    message: 'Welcome to Garden Seasons! Plant a seed to begin.',
    messageTime: 0,
    // day-end summary, filled by endDay()
    dayReport: null,
    // lifetime stats for the Harvest Festival
    stats: {
      harvested: 0,
      coinsEarned: 0,
      ordersFilled: 0,
      pestsShooed: 0,
      perSeason: { spring: 0, summer: 0, autumn: 0, winter: 0 },
    },
    time: 0,                    // animation clock (seconds)
    startedAt: 0,
  };
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function seedCount(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}
