// Garden Seasons — weather, pests and bees: what the sky does each morning,
// who visits the beds, and the bees that hurry growth along.

import { WEATHERS } from './config.js';
import { seasonForDay } from './seasons.js';

const WEATHER_KEYS = Object.keys(WEATHERS);

export function rollWeather(state, rng) {
  // Frost only visits winter; rain is kinder in spring.
  let pool = WEATHER_KEYS;
  const season = seasonForDay(state.day).id;
  if (season === 'winter') pool = ['sun', 'frost', 'frost', 'wind'];
  else if (season === 'spring') pool = ['sun', 'rain', 'rain', 'wind'];
  else if (season === 'autumn') pool = ['sun', 'wind', 'wind', 'rain'];
  state.weather = pool[Math.floor(rng() * pool.length)];
  return state.weather;
}

export function weatherText(state) {
  return WEATHERS[state.weather].text;
}

// Bees drift between flowering beds; a bee on a bed hurries its plants.
export function spawnBees(state, rng) {
  state.bees = [];
  const blooming = state.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.crop && p.stage >= 2);
  const count = Math.min(3, blooming.length);
  for (let i = 0; i < count; i++) {
    const pick = blooming[Math.floor(rng() * blooming.length)];
    state.bees.push({
      plot: pick.i,
      angle: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 0.8,
      radius: 14 + rng() * 12,
    });
  }
}

// A bee's buzz hurries the plant it circles: +1 growth step a day, applied at dawn.
export function beesHurryGrowth(state) {
  let hurried = 0;
  for (const bee of state.bees) {
    const plot = state.plots[bee.plot];
    if (plot && plot.crop && plot.stage < 3 && !plot.pest) {
      plot.progress = Math.min(1, plot.progress + 0.12);
      plot.stage = Math.min(3, Math.floor(plot.progress * 4));
      hurried++;
    }
  }
  return hurried;
}

export function pestCount(state) {
  return state.plots.filter((p) => p.pest).length;
}
