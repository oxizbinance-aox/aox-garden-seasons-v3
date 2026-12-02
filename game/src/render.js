// Garden Seasons — the renderer: draws the whole garden from the state,
// every frame, on one canvas. No DOM, no images — every pixel is code.

import { PALETTE, CROPS, CROP_BY_ID, WEATHERS, PESTS } from './config.js';
import { seasonForDay, calendarCells, sellPriceFor, isBonusCrop } from './seasons.js';
import { drawPlant, drawCropIcon } from './plants.js';
import * as L from './layout.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, colour, weight = 'normal', align = 'left', baseline = 'alphabetic') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(s, x, y);
}

function pill(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function drawGame(ctx, state) {
  const t = state.time;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, L.W, L.H);
  drawBackdrop(ctx, t);
  drawHud(ctx, state);
  drawCalendar(ctx, state);
  drawSeedPanel(ctx, state);
  drawGarden(ctx, state, t);
  drawGardener(ctx, state, t);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
}

function drawBackdrop(ctx, t) {
  // soft sun rays + drifting clouds behind everything
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#fdf6dd';
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 260 + Math.sin(t * 0.1 + i) * 12;
    ctx.beginPath();
    ctx.ellipse(x, 90 + (i % 2) * 26, 70, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.creamDark;
  ctx.fillRect(0, 0, L.W, 56);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(0, 56, L.W, 4);
  text(ctx, '🌱 GARDEN SEASONS', 16, 36, 26, PALETTE.deepGreen, 'bold');
  text(ctx, 'Plant · Tend · Feast', 356, 36, 13, PALETTE.inkSoft, 'italic');

  pill(ctx, 470, 10, 130, 36, PALETTE.paper, PALETTE.gold);
  text(ctx, '🪙', 486, 36, 20, PALETTE.ink, 'normal', 'left', 'middle');
  text(ctx, `${state.coins} coins`, 514, 36, 18, PALETTE.ink, 'bold', 'left', 'middle');

  const season = seasonForDay(state.day);
  pill(ctx, 612, 10, 260, 36, season.colour, PALETTE.deepGreen);
  text(ctx, `DAY ${state.day} / 16 · ${season.name.toUpperCase()}`, 742, 36, 17, '#ffffff', 'bold', 'center', 'middle');

  const w = WEATHERS[state.weather];
  pill(ctx, 884, 10, 190, 36, PALETTE.paper, PALETTE.terracotta);
  text(ctx, `${w.icon} ${w.label}`, 979, 36, 17, PALETTE.ink, 'bold', 'center', 'middle');

  pill(ctx, L.SOUND_BUTTON.x, L.SOUND_BUTTON.y, L.SOUND_BUTTON.w, L.SOUND_BUTTON.h,
    state.sound ? PALETTE.paper : '#e8d9b8', PALETTE.terracotta);
  text(ctx, state.sound ? '🔊' : '🔇', L.SOUND_BUTTON.x + 26, 29, 18, PALETTE.ink, 'normal', 'center', 'middle');
}

function drawCalendar(ctx, state) {
  const cells = calendarCells(state.day);
  const cw = L.CALENDAR.w / 16;
  cells.forEach((cell, i) => {
    const x = L.CALENDAR.x + i * cw;
    const y = L.CALENDAR.y;
    rr(ctx, x + 1, y, cw - 2, L.CALENDAR.h, 6);
    ctx.fillStyle = cell.season.colour;
    ctx.globalAlpha = cell.done ? 0.45 : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (cell.current) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(43,33,24,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    text(ctx, `${cell.day}`, x + cw / 2, y + 16, 13, '#ffffff', 'bold', 'center');
    text(ctx, cell.done ? '✓' : cell.season.name.slice(0, 2).toUpperCase(), x + cw / 2, y + 31, 9, '#ffffff', 'normal', 'center');
  });
  const season = seasonForDay(state.day);
  text(ctx, `${season.name}: ${season.motto}  ·  2× price: ${season.bonus.map((id) => CROP_BY_ID[id].name).join(' & ')}`,
    16, 116, 12, PALETTE.inkSoft, 'italic');
}

function drawSeedPanel(ctx, state) {
  const r = L.LEFT;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = PALETTE.paper;
  ctx.fill();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌰 SEED PACKETS', r.x + 12, r.y + 24, 14, PALETTE.deepGreen, 'bold');
  text(ctx, 'click: select · +: buy', r.x + 12, r.y + 40, 11, PALETTE.inkSoft, 'italic');

  CROPS.forEach((crop, i) => {
    const row = L.seedRowRect(i);
    const selected = state.selectedSeed === crop.id;
    rr(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fillStyle = selected ? '#fbe8d8' : '#fdf6e3';
    ctx.fill();
    if (selected) { ctx.strokeStyle = PALETTE.terracotta; ctx.lineWidth = 2; ctx.stroke(); }
    drawCropIcon(ctx, crop.id, row.x + 24, row.y + row.h / 2, 26);
    text(ctx, crop.name, row.x + 46, row.y + 20, 13, PALETTE.ink, 'bold');
    const bonus = isBonusCrop(state.day, crop.id);
    text(ctx, `${crop.days}d · ${sellPriceFor(state.day, crop)}c`, row.x + 46, row.y + 38, 11,
      bonus ? PALETTE.terracottaDark : PALETTE.inkSoft, bonus ? 'bold' : 'normal');
    text(ctx, `×${state.seeds[crop.id] ?? 0}`, row.x + row.w - 54, row.y + 38, 13, PALETTE.deepGreen, 'bold', 'right');
    const buy = L.seedBuyRect(i);
    rr(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fillStyle = state.coins >= crop.seedCost ? PALETTE.leafGreen : '#cbb98f';
    ctx.fill();
    text(ctx, `+${crop.seedCost}c`, buy.x + buy.w / 2, buy.y + buy.h / 2 + 1, 11, '#ffffff', 'bold', 'center', 'middle');
  });

  // compost box at the bottom of the panel
  const feed = L.FEED_BUTTON;
  rr(ctx, feed.x, feed.y, feed.w, feed.h, 8);
  ctx.fillStyle = state.feedMode ? PALETTE.gold : PALETTE.deepGreen;
  ctx.fill();
  text(ctx, `🌿 Compost ×${state.compost} — ${state.feedMode ? 'TAP A BED!' : 'FEED A BED'}`,
    feed.x + feed.w / 2, feed.y + feed.h / 2 + 1, 12, '#ffffff', 'bold', 'center', 'middle');
}

function drawGarden(ctx, state, t) {
  for (let b = 0; b < 6; b++) {
    const bed = L.bedRect(b);
    rr(ctx, bed.x, bed.y, bed.w, bed.h, 12);
    ctx.fillStyle = '#e8c39a';
    ctx.fill();
    ctx.strokeStyle = PALETTE.terracotta;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, `BED ${b + 1}`, bed.x + 12, bed.y + 22, 13, PALETTE.terracottaDark, 'bold');
    const growing = state.plots.slice(b * 4, b * 4 + 4).filter((p) => p.crop).length;
    text(ctx, growing === 0 ? 'empty — plant me!' : `${growing}/4 growing`, bed.x + bed.w - 12, bed.y + 22, 12, PALETTE.inkSoft, 'normal', 'right');
    for (let p = 0; p < 4; p++) {
      drawPlot(ctx, state, b * 4 + p, L.plotRect(b, p), t);
    }
  }
  // scarecrow stands guard at the right end of the path between the rows
  drawScarecrow(ctx, 978, 352, t);
}

function drawPlot(ctx, state, index, r, t) {
  const plot = state.plots[index];
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = plot.water > 0 ? PALETTE.soilWet : PALETTE.soilDry;
  ctx.fill();
  ctx.strokeStyle = PALETTE.soilLine;
  ctx.lineWidth = 2;
  ctx.stroke();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (plot.water > 0) {
    text(ctx, '💧', r.x + r.w - 14, r.y + 16, 14, '#fff', 'normal', 'center', 'middle');
  }
  if (plot.crop) {
    drawPlant(ctx, plot.crop, plot.stage, r.x + r.w / 2, r.y + r.h / 2 + 6, 96, t + index);
    if (plot.stage === 3) {
      text(ctx, 'READY!', r.x + r.w / 2, r.y + r.h - 8, 11, '#fff3b0', 'bold', 'center');
    } else {
      text(ctx, `${CROP_BY_ID[plot.crop].name} · ${['seed', 'sprout', 'growing', 'ripe'][plot.stage]}`,
        r.x + r.w / 2, r.y + r.h - 8, 10, 'rgba(255,248,231,0.9)', 'normal', 'center');
    }
  } else {
    text(ctx, '+ plant', r.x + r.w / 2, r.y + r.h / 2, 13, 'rgba(255,248,231,0.75)', 'italic', 'center', 'middle');
  }
  if (plot.pest) {
    const pest = PESTS[plot.pest];
    ctx.save();
    ctx.translate(r.x + 22, r.y + 22);
    ctx.rotate(Math.sin(t * 3 + index) * 0.15);
    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(plot.pest === 'crow' ? '🐦' : plot.pest === 'slug' ? '🐌' : '🟢', 0, 0);
    ctx.restore();
    rr(ctx, r.x + 34, r.y + 8, 62, 18, 9);
    ctx.fillStyle = '#d93a2b';
    ctx.fill();
    text(ctx, pest.name.toUpperCase(), r.x + 65, r.y + 17, 10, '#ffffff', 'bold', 'center', 'middle');
  }
  if (state.hoverPlot === index) {
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function drawScarecrow(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.8) * 0.04);
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(18, 12); ctx.stroke();
  ctx.fillStyle = '#e9b44c';
  ctx.beginPath(); ctx.arc(0, -6, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c96f4a';
  ctx.fillRect(-14, 6, 28, 22);
  ctx.restore();
}

// Wren the gardener, straw hat and blue watering can in hand, standing in the
// path between the bed rows — the can is the hero of the garden.
function drawGardener(ctx, state, t) {
  const g = L.GARDENER;
  const x = g.x;
  const feet = g.y + g.h;
  const bob = Math.sin(t * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, feet + bob);
  // boots
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-16, -12, 12, 12);
  ctx.fillRect(4, -12, 12, 12);
  // legs + apron dress
  ctx.fillStyle = PALETTE.deepGreen;
  ctx.beginPath();
  ctx.moveTo(-14, -12); ctx.lineTo(-18, -52); ctx.lineTo(18, -52); ctx.lineTo(14, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbf3e4';
  ctx.fillRect(-18, -72, 36, 22);
  // arms: right arm holds the can out to the side
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -66); ctx.lineTo(-30, -48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -66); ctx.lineTo(34, -52); ctx.stroke();
  // head + straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -82, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9b44c';
  ctx.beginPath(); ctx.ellipse(0, -90, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -92, 14, Math.PI, 0); ctx.fill();
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(-14, -94, 28, 4);
  // face
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(-5, -82, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -82, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a85434';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, -78, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // the blue watering can, tilted, with droplets
  ctx.save();
  ctx.translate(46, -44);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#4a90c2';
  rr(ctx, -14, -12, 30, 26, 6); ctx.fill();
  ctx.strokeStyle = '#2f6a94';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-26, -16); ctx.stroke();
  ctx.fillStyle = '#6fb1de';
  ctx.beginPath(); ctx.arc(-27, -17, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#7cc4ee';
  for (let i = 0; i < 3; i++) {
    const dy = ((t * 40 + i * 18) % 34);
    ctx.globalAlpha = 1 - dy / 34;
    ctx.beginPath(); ctx.arc(16 + i * 5, -26 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawRightPanel(ctx, state) {
  const r = L.RIGHT;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = PALETTE.paper;
  ctx.fill();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineWidth = 2;
  ctx.stroke();

  text(ctx, '🧺 HARVEST BASKET', r.x + 12, r.y + 24, 14, PALETTE.deepGreen, 'bold');
  let total = 0;
  CROPS.forEach((crop, i) => {
    const n = state.basket[crop.id] ?? 0;
    total += n;
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = r.x + 34 + col * 62;
    const y = r.y + 56 + row * 52;
    drawCropIcon(ctx, crop.id, x, y, 24);
    text(ctx, `×${n}`, x, y + 22, 12, n > 0 ? PALETTE.deepGreen : PALETTE.inkSoft, 'bold', 'center');
  });
  text(ctx, total === 0 ? 'empty — harvest ripe crops!' : `${total} in the basket`, r.x + 12, r.y + 168, 12, PALETTE.inkSoft, 'italic');

  // market stall
  rr(ctx, r.x + 10, r.y + 182, r.w - 20, 30, 8);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fill();
  text(ctx, '🏪 MARKET STALL — ORDERS', r.x + r.w / 2, r.y + 202, 12, '#ffffff', 'bold', 'center');
  state.orders.forEach((order, i) => {
    const row = L.orderRowRect(i);
    rr(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fillStyle = order.filled ? '#e6f0dc' : '#fdf6e3';
    ctx.fill();
    ctx.strokeStyle = order.filled ? PALETTE.leafGreen : 'rgba(43,33,24,0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const crop = CROP_BY_ID[order.crop];
    drawCropIcon(ctx, order.crop, row.x + 24, row.y + row.h / 2, 26);
    text(ctx, `${crop.name} ×${order.qty}`, row.x + 46, row.y + 21, 14, PALETTE.ink, 'bold');
    text(ctx, isBonusCrop(state.day, order.crop) ? '★ 2× SEASON PRICE' : 'season price',
      row.x + 46, row.y + 39, 11, isBonusCrop(state.day, order.crop) ? PALETTE.terracottaDark : PALETTE.inkSoft, 'bold');
    text(ctx, order.filled ? '✓ DONE' : `+${order.price}c`, row.x + row.w - 12, row.y + row.h / 2 + 1, 15,
      order.filled ? PALETTE.leafGreen : PALETTE.terracottaDark, 'bold', 'right', 'middle');
  });

  const sell = L.SELL_BUTTON;
  rr(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fillStyle = total > 0 ? PALETTE.terracotta : '#cbb98f';
  ctx.fill();
  text(ctx, total > 0 ? `SELL BASKET (${total})` : 'SELL BASKET', sell.x + sell.w / 2, sell.y + sell.h / 2 + 1, 14, '#ffffff', 'bold', 'center', 'middle');

  // garden news: bees, pests, weather
  const ny = sell.y + 52;
  text(ctx, `🐝 Bees buzzing: ${state.bees.length}  ·  🐛 Pests: ${state.plots.filter((p) => p.pest).length}`,
    r.x + 12, ny, 12, PALETTE.inkSoft);
  text(ctx, WEATHERS[state.weather].text, r.x + 12, ny + 20, 12, PALETTE.inkSoft, 'italic');
  text(ctx, 'Click a pest to shoo it away.', r.x + 12, ny + 40, 12, PALETTE.inkSoft, 'italic');
  text(ctx, 'Bees hurry flowering beds.', r.x + 12, ny + 58, 12, PALETTE.inkSoft, 'italic');
}

function drawBottomBar(ctx, state) {
  const r = L.BOTTOM;
  ctx.fillStyle = PALETTE.creamDark;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.fillRect(r.x, r.y, r.w, 3);
  const hint = hoverHint(state) || state.message;
  text(ctx, hint, 16, r.y + 30, 14, PALETTE.ink, 'italic');
  const end = L.END_DAY_BUTTON;
  rr(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fillStyle = PALETTE.deepGreen;
  ctx.fill();
  text(ctx, state.day >= 16 ? '🎉 HARVEST FESTIVAL →' : `END DAY ${state.day}  →`, end.x + end.w / 2, end.y + end.h / 2 + 1, 15, '#ffffff', 'bold', 'center', 'middle');
}

function hoverHint(state) {
  if (state.hoverPlot < 0) return null;
  const plot = state.plots[state.hoverPlot];
  if (plot.pest) return `Click to shoo the ${PESTS[plot.pest].name.toLowerCase()}!`;
  if (!plot.crop) return `Click to plant ${CROP_BY_ID[state.selectedSeed].name} here`;
  if (plot.stage === 3) return `Click to harvest the ripe ${CROP_BY_ID[plot.crop].name}!`;
  return plot.water > 0
    ? `${CROP_BY_ID[plot.crop].name} is watered — it grows overnight`
    : `Click to water the ${CROP_BY_ID[plot.crop].name}`;
}
