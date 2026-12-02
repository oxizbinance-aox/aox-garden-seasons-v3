// Garden Seasons — the three screens that are not the garden itself: the
// title screen, the day-end summary, and the Harvest Festival finale.

import { PALETTE, CROPS, CROP_BY_ID, SEASONS } from './config.js';
import { seasonForDay, sellPriceFor } from './seasons.js';
import { rankFor } from './config.js';
import { drawCropIcon, drawPlant } from './plants.js';

function text(ctx, s, x, y, size, colour, weight = 'normal', align = 'left', baseline = 'alphabetic') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(60,35,10,0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.stroke();
}

export function drawTitleScreen(ctx, state) {
  // living garden behind the panel: a strip of beds at the bottom
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#dceccb';
  ctx.fillRect(0, 470, 1280, 250);
  const demo = ['carrot', 'tomato', 'pumpkin', 'sunflower', 'strawberry', 'corn'];
  demo.forEach((crop, i) => {
    const x = 130 + i * 210;
    drawPlant(ctx, crop, (i % 4), x, 560, 130, state.time + i);
  });
  text(ctx, '☀️', 1080, 120, 64, '#000', 'normal', 'center', 'middle');

  panel(ctx, 240, 90, 800, 330);
  text(ctx, '🌱 GARDEN SEASONS', 640, 165, 52, PALETTE.deepGreen, 'bold', 'center');
  text(ctx, 'Plant · Tend · Feast', 640, 205, 22, PALETTE.terracottaDark, 'italic', 'center');
  text(ctx, 'Sixteen days. Four seasons. One golden thumb.', 640, 245, 17, PALETTE.inkSoft, 'normal', 'center');
  text(ctx, 'Plant seeds, water them, shoo the pests, fill the market orders —', 640, 278, 15, PALETTE.ink, 'normal', 'center');
  text(ctx, 'and throw the biggest Harvest Festival the valley has ever seen.', 640, 300, 15, PALETTE.ink, 'normal', 'center');
  // season cards
  SEASONS.forEach((season, i) => {
    const x = 300 + i * 180;
    ctx.fillStyle = season.colour;
    ctx.beginPath();
    ctx.roundRect(x, 322, 160, 72, 10);
    ctx.fill();
    text(ctx, season.name.toUpperCase(), x + 80, 348, 16, '#ffffff', 'bold', 'center');
    text(ctx, season.bonus.map((id) => CROP_BY_ID[id].name).join(' & '), x + 80, 372, 12, '#ffffff', 'normal', 'center');
    text(ctx, '2× price', x + 80, 388, 11, '#fff3b0', 'bold', 'center');
  });
  const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  CLICK ANYWHERE TO START PLANTING', 640, 452, 20, PALETTE.terracottaDark, 'bold', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse + keyboard · keys 1–8 pick seeds · Space ends the day · Wren the gardener at your service',
    640, 690, 13, PALETTE.inkSoft, 'italic', 'center');
}

export function drawDayEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(43,33,24,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  const report = state.dayReport || { grown: 0, ripened: 0, pests: 0, rained: false };
  const season = seasonForDay(state.day);
  panel(ctx, 340, 130, 600, 440);
  text(ctx, `🌙  DAY ${state.day} ENDS — ${season.name.toUpperCase()}`, 640, 185, 26, PALETTE.deepGreen, 'bold', 'center');
  text(ctx, season.motto, 640, 215, 15, PALETTE.inkSoft, 'italic', 'center');
  const rows = [
    [`🌱 Plants grew overnight`, `${report.grown}`],
    [`🍅 Crops ripened`, `${report.ripened}`],
    [`🌧️ Rain watered the beds`, report.rained ? 'YES — free!' : 'no rain'],
    [`🐛 New pests crept in`, `${report.pests}`],
    [`🐝 Bees hurried growth`, `${report.bees ?? 0} beds`],
    [`🪙 Coins in your purse`, `${state.coins}`],
    [`🧺 Harvest in the basket`, `${Object.values(state.basket).reduce((a, b) => a + b, 0)}`],
    [`📦 Market orders filled`, `${state.stats.ordersFilled} total`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 258 + i * 30;
    text(ctx, label, 380, y, 16, PALETTE.ink);
    text(ctx, value, 900, y, 16, PALETTE.terracottaDark, 'bold', 'right');
  });
  const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, state.day >= 16 ? '▶  CLICK FOR THE HARVEST FESTIVAL' : `▶  CLICK TO START DAY ${state.day + 1}`,
    640, 528, 19, PALETTE.terracottaDark, 'bold', 'center');
  ctx.globalAlpha = 1;
}

export function drawFestivalScreen(ctx, state) {
  // the garden, golden hour, behind the festival panel
  ctx.fillStyle = '#f7e3b0';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#dceccb';
  ctx.fillRect(0, 480, 1280, 240);
  const demo = ['pumpkin', 'corn', 'tomato', 'sunflower'];
  demo.forEach((crop, i) => {
    drawPlant(ctx, crop, 3, 200 + i * 300, 580, 140, state.time + i);
  });
  // bunting
  const colours = ['#c96f4a', '#e9b44c', '#3f7a4e', '#7ba7c9'];
  for (let i = 0; i < 24; i++) {
    const x = i * 55 + 10;
    const y = 60 + Math.sin((i / 24) * Math.PI) * 26;
    ctx.fillStyle = colours[i % 4];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26, y);
    ctx.lineTo(x + 13, y + 24);
    ctx.closePath();
    ctx.fill();
  }
  panel(ctx, 290, 170, 700, 430);
  text(ctx, '🎃  HARVEST FESTIVAL  🎃', 640, 225, 34, PALETTE.deepGreen, 'bold', 'center');
  text(ctx, 'Sixteen days of sun, rain, frost and bees — done!', 640, 255, 15, PALETTE.inkSoft, 'italic', 'center');
  const rank = rankFor(state.stats.harvested);
  text(ctx, `🏅  ${rank.name.toUpperCase()}`, 640, 300, 26, PALETTE.terracottaDark, 'bold', 'center');
  text(ctx, rank.note, 640, 326, 14, PALETTE.inkSoft, 'italic', 'center');

  const big = [
    ['FINAL HARVEST', `${state.stats.harvested} crops`],
    ['FINAL COINS', `${state.coins} coins`],
    ['ORDERS FILLED', `${state.stats.ordersFilled}`],
    ['PESTS SHOOED', `${state.stats.pestsShooed}`],
  ];
  big.forEach(([label, value], i) => {
    const cx = 410 + i * 160;
    text(ctx, label, cx, 372, 12, PALETTE.inkSoft, 'bold', 'center');
    text(ctx, value, cx, 402, 20, PALETTE.deepGreen, 'bold', 'center');
  });

  // season bars: harvest per season, all inside the panel
  text(ctx, 'HARVEST BY SEASON', 640, 436, 13, PALETTE.inkSoft, 'bold', 'center');
  const max = Math.max(1, ...Object.values(state.stats.perSeason));
  SEASONS.forEach((season, i) => {
    const cx = 410 + i * 160;
    const n = state.stats.perSeason[season.id];
    const h = Math.max(8, (n / max) * 44);
    ctx.fillStyle = '#efe3c8';
    ctx.fillRect(cx - 50, 468, 100, 44);
    ctx.fillStyle = season.colour;
    ctx.fillRect(cx - 50, 512 - h, 100, h);
    text(ctx, `${n}`, cx, 512 - h - 8, 14, PALETTE.ink, 'bold', 'center');
    text(ctx, season.name, cx, 532, 13, PALETTE.ink, 'bold', 'center');
  });

  const pulse = 0.7 + Math.sin(state.time * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  CLICK TO PLANT A NEW SEASON', 640, 572, 18, PALETTE.terracottaDark, 'bold', 'center');
  ctx.globalAlpha = 1;
}

// Small crop ribbon used on the title screen bottom strip.
export function drawCropRibbon(ctx, state) {
  CROPS.forEach((crop, i) => {
    drawCropIcon(ctx, crop.id, 90 + i * 150, 700, 22);
  });
}
