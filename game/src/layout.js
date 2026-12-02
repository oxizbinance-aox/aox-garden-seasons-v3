// Garden Seasons — every rectangle on screen, computed once here so the
// renderer and the click handler always agree about where things are.

export const W = 1280;
export const H = 720;

export const HUD = { x: 0, y: 0, w: 1280, h: 56 };
export const CALENDAR = { x: 16, y: 62, w: 1248, h: 38 };
export const LEFT = { x: 8, y: 108, w: 188, h: 548 };
export const GARDEN = { x: 204, y: 108, w: 792, h: 548 };
export const RIGHT = { x: 1004, y: 108, w: 268, h: 548 };
export const BOTTOM = { x: 8, y: 664, w: 1264, h: 48 };

export const SEED_ROW_H = 58;
export const SEED_ROWS_TOP = 140;

export function seedRowRect(i) {
  return { x: LEFT.x + 6, y: SEED_ROWS_TOP + i * SEED_ROW_H, w: LEFT.w - 12, h: SEED_ROW_H - 6 };
}

export function seedBuyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 48, y: r.y + 8, w: 40, h: r.h - 16 };
}

// 6 beds: 3 columns x 2 rows, with a path between the rows where Wren stands.
const BED_W = 256;
const BED_H = 244;
const BED_GAP_X = 12;
const BED_GAP_Y = 44;

export function bedRect(b) {
  const col = b % 3;
  const row = Math.floor(b / 3);
  return {
    x: GARDEN.x + col * (BED_W + BED_GAP_X),
    y: GARDEN.y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function plotRect(bed, plot) {
  const bedR = bedRect(bed);
  const col = plot % 2;
  const row = Math.floor(plot / 2);
  const size = 104;
  const gap = 10;
  const top = bedR.y + 34;
  const left = bedR.x + 12;
  return { x: left + col * (size + gap), y: top + row * (size + gap), w: size, h: size };
}

export function plotIndexAt(x, y) {
  for (let b = 0; b < 6; b++) {
    for (let p = 0; p < 4; p++) {
      const r = plotRect(b, p);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return b * 4 + p;
    }
  }
  return -1;
}

export function bedIndexAt(x, y) {
  for (let b = 0; b < 6; b++) {
    const r = bedRect(b);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return b;
  }
  return -1;
}

// Wren stands in the path between the two bed rows, centre of the garden.
export const GARDENER = { x: 600, y: 396, h: 104 };

export const ORDER_ROW_H = 56;
export const ORDERS_TOP = 330;

export function orderRowRect(i) {
  return { x: RIGHT.x + 10, y: ORDERS_TOP + i * ORDER_ROW_H, w: RIGHT.w - 20, h: ORDER_ROW_H - 6 };
}

export const SELL_BUTTON = { x: RIGHT.x + 10, y: ORDERS_TOP + 3 * ORDER_ROW_H + 4, w: RIGHT.w - 20, h: 40 };
export const FEED_BUTTON = { x: LEFT.x + 6, y: 604, w: LEFT.w - 12, h: 44 };
export const END_DAY_BUTTON = { x: 1064, y: 668, w: 200, h: 40 };
export const SOUND_BUTTON = { x: 1216, y: 10, w: 52, h: 36 };

export function pointInRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
