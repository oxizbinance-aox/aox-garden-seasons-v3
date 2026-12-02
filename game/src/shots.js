// Garden Seasons — staged states for the screenshots: the same game, posed
// at its best moments, so every screenshot is a real render of the code.

import { newGameState } from './state.js';
import { rollOrders } from './market.js';
import { spawnBees } from './weather.js';

// Deterministic stand-in for Math.random, so staged shots never wobble.
function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function setPlot(state, bed, plot, crop, stage, water = 2, pest = null) {
  const i = bed * 4 + plot;
  const progress = stage === 0 ? 0.05 : stage === 1 ? 0.3 : stage === 2 ? 0.62 : 1;
  state.plots[i] = { crop, stage, progress, water, pest, fed: false };
}

export function stagedState(shot) {
  const rng = seededRng(7);
  const state = newGameState();
  state.time = 2.4; // freeze the animation at a lively moment

  if (shot === 'title') {
    state.screen = 'title';
    return state;
  }

  if (shot === 'festival') {
    state.screen = 'festival';
    state.day = 16;
    state.coins = 214;
    state.stats.harvested = 58;
    state.stats.ordersFilled = 9;
    state.stats.pestsShooed = 11;
    state.stats.coinsEarned = 184;
    state.stats.perSeason = { spring: 12, summer: 19, autumn: 16, winter: 11 };
    return state;
  }

  // Play shots share a rich summer garden.
  state.screen = 'play';
  state.day = 6;
  state.weather = 'sun';
  state.coins = 47;
  state.compost = 2;
  state.seeds = { carrot: 3, lettuce: 2, strawberry: 2, tomato: 2, corn: 1, sunflower: 1, eggplant: 1, pumpkin: 1 };
  state.basket = { carrot: 2, lettuce: 1, strawberry: 3, tomato: 0, corn: 0, sunflower: 0, eggplant: 0, pumpkin: 0 };
  state.selectedSeed = 'tomato';

  // Bed 1: all four stages in one bed — seed, sprout, growing, ripe.
  setPlot(state, 0, 0, 'carrot', 0, 1);
  setPlot(state, 0, 1, 'lettuce', 1, 2);
  setPlot(state, 0, 2, 'tomato', 2, 2);
  setPlot(state, 0, 3, 'strawberry', 3, 2);
  // Bed 2: tall crops.
  setPlot(state, 1, 0, 'corn', 2, 2);
  setPlot(state, 1, 1, 'corn', 3, 2);
  setPlot(state, 1, 2, 'sunflower', 2, 1);
  setPlot(state, 1, 3, 'sunflower', 3, 2);
  // Bed 3: pumpkins and eggplants.
  setPlot(state, 2, 0, 'pumpkin', 1, 2);
  setPlot(state, 2, 1, 'pumpkin', 2, 2);
  setPlot(state, 2, 2, 'eggplant', 2, 1);
  setPlot(state, 2, 3, 'eggplant', 3, 2);
  // Bed 4: mixed ripe row.
  setPlot(state, 3, 0, 'tomato', 3, 2);
  setPlot(state, 3, 1, 'strawberry', 3, 2);
  setPlot(state, 3, 2, 'carrot', 2, 2);
  setPlot(state, 3, 3, 'lettuce', 3, 2);
  // Bed 5: young beds.
  setPlot(state, 4, 0, 'carrot', 0, 1);
  setPlot(state, 4, 1, 'lettuce', 1, 2);
  setPlot(state, 4, 2, 'tomato', 1, 2);
  setPlot(state, 4, 3, 'corn', 0, 1);
  // Bed 6: one ripe pumpkin, rest growing.
  setPlot(state, 5, 0, 'pumpkin', 3, 2);
  setPlot(state, 5, 1, 'pumpkin', 2, 2);
  setPlot(state, 5, 2, 'sunflower', 1, 2);
  setPlot(state, 5, 3, 'eggplant', 1, 1);

  state.orders = [
    { crop: 'tomato', qty: 2, price: 36, filled: false },
    { crop: 'strawberry', qty: 3, price: 26, filled: true },
    { crop: 'corn', qty: 2, price: 48, filled: false },
  ];

  if (shot === 'pests') {
    state.day = 10;
    state.weather = 'wind';
    state.message = 'Pests! Click them to shoo them away!';
    setPlot(state, 0, 2, 'tomato', 2, 1, 'aphid');
    setPlot(state, 1, 0, 'corn', 2, 1, 'slug');
    setPlot(state, 3, 0, 'tomato', 3, 2, 'crow');
    setPlot(state, 5, 0, 'pumpkin', 3, 2, 'aphid');
    state.bees = [];
    return state;
  }

  // cover: sunny, bees out, Wren mid-garden with her can.
  state.message = 'A fine summer morning — water the thirsty beds!';
  state.hoverPlot = 3; // gold highlight on a ripe strawberry, ready to harvest
  spawnBees(state, rng);
  return state;
}

export function shotList() {
  return [
    { name: '1-cover.jpg', query: '?shot=cover&seed=1' },
    { name: '2-pests.jpg', query: '?shot=pests&seed=1' },
    { name: '3-title.jpg', query: '?shot=title&seed=1' },
    { name: '4-festival.jpg', query: '?shot=festival&seed=1' },
  ];
}
