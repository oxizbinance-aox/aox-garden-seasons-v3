// Garden Seasons — the beds: planting, watering, overnight growth, harvest,
// compost feeding. Every rule about a plot lives here and nowhere else.

import { CROP_BY_ID, WEATHERS } from './config.js';
import { seasonForDay } from './seasons.js';

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const cropId = state.selectedSeed;
  if (!plot || plot.crop) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) {
    state.message = `No ${CROP_BY_ID[cropId].name} seeds left — buy a packet!`;
    return false;
  }
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.stage = 0;
  plot.progress = 0;
  plot.water = 1;
  plot.pest = null;
  state.message = `Planted ${CROP_BY_ID[cropId].name}. Water it and watch it grow!`;
  return true;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || plot.stage >= 3) return false;
  if (plot.water >= 2) {
    state.message = 'That bed is soaked already — it needs sun, not more water.';
    return false;
  }
  plot.water = 2;
  state.message = 'Splish splash! The soil drinks it up.';
  return true;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop || plot.stage < 3) return false;
  const crop = CROP_BY_ID[plot.crop];
  state.basket[plot.crop]++;
  state.stats.harvested++;
  state.stats.perSeason[seasonForDay(state.day).id]++;
  if (state.stats.harvested % 3 === 0) {
    state.compost++;
    state.message = `Harvested ${crop.name}! +1 compost from the trimmings.`;
  } else {
    state.message = `Harvested a ripe ${crop.name}! Into the basket it goes.`;
  }
  state.plots[plotIndex] = { crop: null, stage: 0, progress: 0, water: 0, pest: null, fed: false };
  return true;
}

export function shooPest(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.pest) return false;
  plot.pest = null;
  state.stats.pestsShooed++;
  state.message = 'Shooed away! Your crops breathe again.';
  return true;
}

export function feedBed(state, bedIndex) {
  if (state.compost <= 0) {
    state.message = 'No compost left — harvest 3 crops to make more.';
    return false;
  }
  const start = bedIndex * 4;
  let fedAny = false;
  for (let i = start; i < start + 4; i++) {
    const plot = state.plots[i];
    if (plot.crop && plot.stage < 3) {
      plot.progress = Math.min(1, plot.progress + 0.5);
      plot.stage = Math.min(3, Math.floor(plot.progress * 4));
      plot.fed = true;
      fedAny = true;
    }
  }
  if (!fedAny) {
    state.message = 'Nothing growing in that bed to feed yet.';
    return false;
  }
  state.compost--;
  state.message = 'Compost worked in — the bed perks right up!';
  return true;
}

// Overnight: watered plants grow, rain waters all, frost and wind slow things,
// pests may arrive. Returns a report for the day-end screen.
export function growOvernight(state, rng) {
  const weather = WEATHERS[state.weather];
  const report = { grown: 0, ripened: 0, pests: 0, rained: state.weather === 'rain' };
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.pest) continue; // a pestered plant does not grow
    if (state.weather === 'rain') plot.water = 2;
    if (plot.water <= 0) continue; // thirsty plants sleep
    const crop = CROP_BY_ID[plot.crop];
    const step = (weather.growth / crop.days) * (plot.fed ? 1.25 : 1);
    const before = plot.stage;
    plot.progress = Math.min(1, plot.progress + step);
    plot.stage = Math.min(3, Math.floor(plot.progress * 4));
    if (plot.stage > before) report.grown++;
    if (plot.stage === 3 && before < 3) report.ripened++;
    plot.water = Math.max(0, plot.water - 1);
    plot.fed = false;
  }
  // Pests creep in overnight on growing beds (more in autumn).
  const planted = state.plots.filter((p) => p.crop && p.stage < 3 && !p.pest);
  const pestChance = seasonForDay(state.day).id === 'autumn' ? 0.5 : 0.28;
  if (planted.length > 0 && rng() < pestChance) {
    const pick = planted[Math.floor(rng() * planted.length)];
    pick.pest = rng() < 0.5 ? 'aphid' : 'slug';
    report.pests++;
  }
  if (state.day >= 9 && rng() < 0.25) {
    const ripe = state.plots.filter((p) => p.crop && p.stage === 3 && !p.pest);
    if (ripe.length > 0) {
      ripe[Math.floor(rng() * ripe.length)].pest = 'crow';
      report.pests++;
    }
  }
  return report;
}
