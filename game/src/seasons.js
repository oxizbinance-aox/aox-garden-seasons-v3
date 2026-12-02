// Garden Seasons — the season calendar: which season a day belongs to, the
// season's double-price crops, and the 16-cell calendar the HUD draws.

import { SEASONS, DAYS_PER_SEASON, TOTAL_DAYS } from './config.js';

export function seasonIndexForDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function seasonForDay(day) {
  return SEASONS[seasonIndexForDay(day)];
}

export function seasonBonusCropIds(day) {
  return seasonForDay(day).bonus;
}

export function isBonusCrop(day, cropId) {
  return seasonForDay(day).bonus.includes(cropId);
}

// One calendar cell per day: { day, season, done, current }.
export function calendarCells(currentDay) {
  const cells = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    cells.push({
      day: d,
      season: SEASONS[seasonIndexForDay(d)],
      done: d < currentDay,
      current: d === currentDay,
    });
  }
  return cells;
}

// Coins a crop sells for today (season bonus doubles the price).
export function sellPriceFor(day, crop) {
  return isBonusCrop(day, crop.id) ? crop.sell * 2 : crop.sell;
}
