// Garden Seasons — boot and the main loop: one canvas, one state, one frame
// at a time. Day flow lives here: endDay grows the garden overnight, and the
// next morning brings new weather, new orders and new bees.

import { newGameState } from './state.js';
import { drawGame } from './render.js';
import { drawTitleScreen, drawDayEndScreen, drawFestivalScreen } from './screens.js';
import { handleClick, handleKey, handleMove } from './input.js';
import { growOvernight } from './garden.js';
import { rollWeather, spawnBees, beesHurryGrowth } from './weather.js';
import { rollOrders } from './market.js';
import { stagedState } from './shots.js';
import { playFestival } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let state = shot ? stagedState(shot) : newGameState();
let frozen = Boolean(shot); // staged shots hold still for the camera

function startDay() {
  const rng = Math.random;
  rollWeather(state, rng);
  rollOrders(state, rng);
  spawnBees(state, rng);
}

function advanceDay() {
  if (state.screen === 'play') {
    const report = growOvernight(state, Math.random);
    report.bees = beesHurryGrowth(state);
    state.dayReport = report;
    state.day++;
    state.screen = 'dayend';
    state.message = 'A new day dawns over the garden.';
    if (state.day > 16) {
      state.screen = 'festival';
      state.day = 16;
      playFestival(state);
    }
    return;
  }
  if (state.screen === 'dayend') {
    if (state.day > 16) {
      state.screen = 'festival';
      playFestival(state);
      return;
    }
    state.screen = 'play';
    startDay();
  }
}

function restart() {
  state = newGameState();
  state.screen = 'play';
  startDay();
}

if (!shot) startDay();

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  handleClick(state, x, y, advanceDay, restart);
});

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  handleMove(state, x, y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  handleKey(state, e.key, advanceDay);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) state.time += dt;
  drawGame(ctx, state);
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'dayend') drawDayEndScreen(ctx, state);
  else if (state.screen === 'festival') drawFestivalScreen(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
