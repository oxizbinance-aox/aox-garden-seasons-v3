// Garden Seasons — mouse and keyboard: every click and key, routed to the
// one action it means. Screens decide what a click does; this file only routes.

import { CROPS } from './config.js';
import * as L from './layout.js';
import { plantSeed, waterPlot, harvestPlot, shooPest, feedBed } from './garden.js';
import { buySeeds, fillOrder, sellBasket } from './market.js';
import { playPlant, playWater, playHarvest, playCoin, playClick, playShoo } from './audio.js';

export function handleClick(state, x, y, advanceDay, restart) {
  if (state.screen === 'title') {
    state.screen = 'play';
    playClick(state);
    return;
  }
  if (state.screen === 'festival') {
    restart();
    return;
  }
  if (state.screen === 'dayend') {
    advanceDay();
    return;
  }
  // play screen
  if (L.pointInRect(x, y, L.SOUND_BUTTON)) {
    state.sound = !state.sound;
    return;
  }
  if (L.pointInRect(x, y, L.END_DAY_BUTTON)) {
    advanceDay();
    return;
  }
  if (L.pointInRect(x, y, L.FEED_BUTTON)) {
    state.feedMode = !state.feedMode;
    state.message = state.feedMode
      ? 'Feed mode: click a bed to work compost into it.'
      : 'Feed mode off.';
    playClick(state);
    return;
  }
  if (L.pointInRect(x, y, L.SELL_BUTTON)) {
    const sold = sellBasket(state);
    if (sold > 0) playCoin(state);
    return;
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (L.pointInRect(x, y, L.seedBuyRect(i))) {
      if (buySeeds(state, CROPS[i].id)) playCoin(state);
      return;
    }
    if (L.pointInRect(x, y, L.seedRowRect(i))) {
      state.selectedSeed = CROPS[i].id;
      state.message = `${CROPS[i].name} selected — ${CROPS[i].days} day${CROP_PLURAL(CROPS[i])} to ripen.`;
      playClick(state);
      return;
    }
  }
  for (let i = 0; i < 3; i++) {
    if (L.pointInRect(x, y, L.orderRowRect(i))) {
      if (fillOrder(state, i)) playCoin(state);
      return;
    }
  }
  const plotIndex = L.plotIndexAt(x, y);
  if (plotIndex >= 0) {
    if (state.feedMode) {
      if (feedBed(state, Math.floor(plotIndex / 4))) playPlant(state);
      state.feedMode = false;
      return;
    }
    const plot = state.plots[plotIndex];
    if (plot.pest) {
      if (shooPest(state, plotIndex)) playShoo(state);
    } else if (!plot.crop) {
      if (plantSeed(state, plotIndex)) playPlant(state);
    } else if (plot.stage === 3) {
      if (harvestPlot(state, plotIndex)) playHarvest(state);
    } else if (waterPlot(state, plotIndex)) {
      playWater(state);
    }
    return;
  }
}

function CROP_PLURAL(crop) {
  return crop.days === 1 ? '' : 's';
}

export function handleKey(state, key, advanceDay) {
  const lower = key.toLowerCase();
  if (state.screen === 'title' && (key === ' ' || key === 'Enter')) {
    state.screen = 'play';
    return;
  }
  if (state.screen === 'dayend' && (key === ' ' || key === 'Enter')) {
    advanceDay();
    return;
  }
  if (state.screen !== 'play') return;
  const num = parseInt(lower, 10);
  if (num >= 1 && num <= CROPS.length) {
    state.selectedSeed = CROPS[num - 1].id;
    state.message = `${CROPS[num - 1].name} selected.`;
    return;
  }
  if (key === ' ') advanceDay();
  if (lower === 'f') {
    state.feedMode = !state.feedMode;
    state.message = state.feedMode ? 'Feed mode: click a bed.' : 'Feed mode off.';
  }
  if (lower === 'm') state.sound = !state.sound;
}

export function handleMove(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  state.hoverPlot = state.screen === 'play' ? L.plotIndexAt(x, y) : -1;
}
