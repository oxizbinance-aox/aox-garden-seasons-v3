// Garden Seasons — the market stall: the day's three orders, buying seed
// packets, and selling the harvest basket. Coins only move through here.

import { CROP_BY_ID, CROPS } from './config.js';
import { isBonusCrop, sellPriceFor } from './seasons.js';

export function rollOrders(state, rng) {
  const pool = [...CROPS];
  const orders = [];
  for (let i = 0; i < 3; i++) {
    const crop = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    const qty = 1 + Math.floor(rng() * 3);
    orders.push({
      crop: crop.id,
      qty,
      price: sellPriceFor(state.day, crop) * qty + (isBonusCrop(state.day, crop.id) ? 2 : 0),
      filled: false,
    });
  }
  state.orders = orders;
  return orders;
}

export function buySeeds(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Sell something first!`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.selectedSeed = cropId;
  state.message = `Bought a ${crop.name} seed packet for ${crop.seedCost} coins.`;
  return true;
}

export function fillOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || order.filled) return false;
  if ((state.basket[order.crop] ?? 0) < order.qty) {
    state.message = `You need ${order.qty} ${CROP_BY_ID[order.crop].name} in the basket for that order.`;
    return false;
  }
  state.basket[order.crop] -= order.qty;
  state.coins += order.price;
  state.stats.coinsEarned += order.price;
  state.stats.ordersFilled++;
  order.filled = true;
  state.message = `Order filled! +${order.price} coins. The stall crowd cheers!`;
  return true;
}

export function sellBasket(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.basket[crop.id] ?? 0;
    if (n > 0) {
      total += sellPriceFor(state.day, crop) * n;
      count += n;
      state.basket[crop.id] = 0;
    }
  }
  if (count === 0) {
    state.message = 'The basket is empty — harvest something ripe first!';
    return 0;
  }
  state.coins += total;
  state.stats.coinsEarned += total;
  state.message = `Sold ${count} harvest for ${total} coins!`;
  return total;
}
