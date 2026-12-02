// Garden Seasons — drawing plants: every crop recognisable at every one of
// the four growth stages, drawn big enough to read at 768px wide.
// Stage 0 seed · Stage 1 sprout · Stage 2 leafy / flowering · Stage 3 ripe.

import { CROP_BY_ID } from './config.js';

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, height, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - height);
  ctx.stroke();
}

// Stage 0: three BIG seeds in a triangle + a tiny white sprout tip —
// seeds must read at a glance, never as specks.
function drawSeedStage(ctx, crop, x, y, s) {
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.28, s * 0.42, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  const seedR = s * 0.13;
  const spots = [[-0.16, 0.14], [0.16, 0.14], [0, -0.06]];
  for (const [dx, dy] of spots) {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, seedR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(x + dx * s - seedR * 0.3, y + dy * s - seedR * 0.3, seedR * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  // one brave sprout tip
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.06);
  ctx.quadraticCurveTo(x + 3, y - s * 0.2, x + 8, y - s * 0.24);
  ctx.stroke();
}

// Stage 1: two fat leaves + a stem, crop-tinted.
function drawSproutStage(ctx, crop, x, y, s) {
  stem(ctx, x, y + s * 0.3, s * 0.42, crop.leaf);
  leaf(ctx, x, y - s * 0.1, s * 0.42, -0.7, crop.leaf);
  leaf(ctx, x, y - s * 0.1, s * 0.42, 0.7, '#6aa854');
  ellipse(ctx, x, y - s * 0.16, s * 0.07, s * 0.07, '#8fbf7f');
}

// Stage 2: the bush — each crop grows its own shape.
function drawGrowingStage(ctx, crop, x, y, s) {
  const base = y + s * 0.3;
  if (crop.id === 'corn' || crop.id === 'sunflower') {
    // tall stalks
    stem(ctx, x - s * 0.12, base, s * 0.62, crop.leaf);
    stem(ctx, x + s * 0.12, base, s * 0.5, '#6aa854');
    leaf(ctx, x - s * 0.12, base - s * 0.3, s * 0.4, -0.9, crop.leaf);
    leaf(ctx, x + s * 0.12, base - s * 0.25, s * 0.36, 0.9, '#6aa854');
    if (crop.id === 'sunflower') {
      ellipse(ctx, x - s * 0.12, base - s * 0.66, s * 0.16, s * 0.16, '#f2a007');
      ellipse(ctx, x - s * 0.12, base - s * 0.66, s * 0.08, s * 0.08, '#7a4a12');
    } else {
      ellipse(ctx, x - s * 0.12, base - s * 0.5, s * 0.09, s * 0.16, '#cfe08a');
    }
  } else if (crop.id === 'pumpkin') {
    // sprawling big leaves + one orange flower
    leaf(ctx, x - s * 0.2, base - s * 0.12, s * 0.5, -0.5, crop.leaf);
    leaf(ctx, x + s * 0.2, base - s * 0.12, s * 0.5, 0.5, '#3f8a4a');
    leaf(ctx, x, base - s * 0.28, s * 0.44, 0, '#57a05e');
    ellipse(ctx, x + s * 0.22, base - s * 0.3, s * 0.12, s * 0.12, '#f2a007');
  } else if (crop.id === 'lettuce') {
    // round layered head
    ellipse(ctx, x, base - s * 0.14, s * 0.34, s * 0.26, '#5d9b4a');
    ellipse(ctx, x, base - s * 0.2, s * 0.26, s * 0.2, '#7fb069');
    ellipse(ctx, x, base - s * 0.26, s * 0.16, s * 0.12, '#a3cf8d');
  } else {
    // bushy crops: tomato, strawberry, eggplant, carrot
    stem(ctx, x, base, s * 0.34, crop.leaf);
    leaf(ctx, x - s * 0.16, base - s * 0.14, s * 0.4, -0.6, crop.leaf);
    leaf(ctx, x + s * 0.16, base - s * 0.14, s * 0.4, 0.6, '#4d8a3f');
    leaf(ctx, x, base - s * 0.26, s * 0.38, 0, '#57a05e');
    if (crop.id === 'tomato' || crop.id === 'strawberry' || crop.id === 'eggplant') {
      // little white / purple flowers
      ellipse(ctx, x - s * 0.18, base - s * 0.32, s * 0.07, s * 0.07, crop.id === 'eggplant' ? '#b388d9' : '#fff8e7');
      ellipse(ctx, x + s * 0.18, base - s * 0.32, s * 0.07, s * 0.07, crop.id === 'eggplant' ? '#b388d9' : '#fff8e7');
    }
    if (crop.id === 'carrot') {
      // feathery tops
      ctx.strokeStyle = '#4d8a3f';
      ctx.lineWidth = 3;
      for (const dx of [-0.18, 0, 0.18]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * s, base - s * 0.2);
        ctx.quadraticCurveTo(x + dx * s + 6, base - s * 0.42, x + dx * s + 12, base - s * 0.5);
        ctx.stroke();
      }
    }
  }
}

// Stage 3: the fruit itself, big, with a golden READY ring + sparkles.
function drawRipeStage(ctx, crop, x, y, s, t) {
  drawGrowingStage(ctx, crop, x, y, s * 0.92);
  const base = y + s * 0.3;
  // golden ready ring
  ctx.strokeStyle = '#e9b44c';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 12;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.02, s * 0.52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const r = s * 0.2;
  if (crop.id === 'carrot') {
    ellipse(ctx, x - s * 0.14, base - s * 0.05, r * 0.55, r * 0.9, '#e8712a');
    ellipse(ctx, x + s * 0.14, base - s * 0.05, r * 0.55, r * 0.9, '#ef8a3c');
  } else if (crop.id === 'pumpkin') {
    ellipse(ctx, x, base - s * 0.08, s * 0.34, s * 0.26, '#ef7d1a');
    ctx.strokeStyle = '#c85f0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, base - s * 0.3);
    ctx.quadraticCurveTo(x + 4, base - s * 0.42, x + 2, base - s * 0.48);
    ctx.stroke();
  } else if (crop.id === 'sunflower') {
    ellipse(ctx, x, base - s * 0.62, s * 0.3, s * 0.3, '#f2a007');
    ellipse(ctx, x, base - s * 0.62, s * 0.17, s * 0.17, '#6b3d0c');
  } else if (crop.id === 'corn') {
    ellipse(ctx, x - s * 0.12, base - s * 0.42, s * 0.11, s * 0.24, '#f2c230');
    ellipse(ctx, x + s * 0.14, base - s * 0.3, s * 0.11, s * 0.24, '#eab41e');
  } else if (crop.id === 'lettuce') {
    ellipse(ctx, x, base - s * 0.18, s * 0.36, s * 0.28, '#8fbf6a');
    ellipse(ctx, x, base - s * 0.24, s * 0.26, s * 0.2, '#a3cf8d');
  } else {
    // round fruits: tomato, strawberry, eggplant
    const spots = crop.id === 'strawberry'
      ? [[-0.16, -0.2], [0.16, -0.2], [0, -0.38]]
      : [[-0.18, -0.18], [0.18, -0.18], [0, -0.36]];
    for (const [dx, dy] of spots) {
      if (crop.id === 'strawberry') {
        ctx.fillStyle = crop.colour;
        ctx.beginPath();
        ctx.moveTo(x + dx * s, y + dy * s + r * 0.9);
        ctx.quadraticCurveTo(x + dx * s - r, y + dy * s - r * 0.4, x + dx * s, y + dy * s - r);
        ctx.quadraticCurveTo(x + dx * s + r, y + dy * s - r * 0.4, x + dx * s, y + dy * s + r * 0.9);
        ctx.fill();
      } else if (crop.id === 'eggplant') {
        ellipse(ctx, x + dx * s, y + dy * s, r * 0.55, r * 0.95, crop.colour);
      } else {
        ellipse(ctx, x + dx * s, y + dy * s, r * 0.85, r * 0.85, crop.colour);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(x + dx * s - r * 0.3, y + dy * s - r * 0.3, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // sparkles
  ctx.fillStyle = '#fff3b0';
  const sp = (Math.sin(t * 2 + x) + 1) / 2;
  ellipse(ctx, x - s * 0.42, y - s * 0.42, 3 + sp * 2, 3 + sp * 2, '#fff3b0');
  ellipse(ctx, x + s * 0.44, y - s * 0.3, 2.5 + sp * 2, 2.5 + sp * 2, '#ffe27a');
}

export function drawPlant(ctx, cropId, stage, x, y, s, t) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return;
  if (stage === 0) drawSeedStage(ctx, crop, x, y, s);
  else if (stage === 1) drawSproutStage(ctx, crop, x, y, s);
  else if (stage === 2) drawGrowingStage(ctx, crop, x, y, s);
  else drawRipeStage(ctx, crop, x, y, s, t);
}

// A small crop icon for packets, orders and the basket.
export function drawCropIcon(ctx, cropId, x, y, s) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return;
  ctx.font = `${Math.round(s)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(crop.icon, x, y + 1);
}
