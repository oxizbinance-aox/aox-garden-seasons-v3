// Garden Seasons — the game's data: crops, seasons, palette, prices.
// One job: every number and name the rest of the game reads. No logic here.

export const PALETTE = {
  cream: '#fbf3e4',
  creamDark: '#f3e6c8',
  paper: '#fff8e7',
  terracotta: '#c96f4a',
  terracottaDark: '#a85434',
  deepGreen: '#2e5e3a',
  leafGreen: '#3f7a4e',
  lightGreen: '#8fbf7f',
  soilDry: '#b98a5e',
  soilWet: '#6b4423',
  soilLine: '#8a5a33',
  gold: '#e9b44c',
  ink: '#2b2118',
  inkSoft: '#6b4a2a',
  sky: '#cfe8d8',
};

// 8 crops on 1–6 day schedules. sell = base coins per fruit. seedCost = coins per packet.
export const CROPS = [
  { id: 'carrot',     name: 'Carrot',     days: 1, seedCost: 2,  sell: 4,  colour: '#e8712a', leaf: '#4d8a3f', icon: '🥕' },
  { id: 'lettuce',    name: 'Lettuce',    days: 2, seedCost: 3,  sell: 6,  colour: '#7fb069', leaf: '#5d9b4a', icon: '🥬' },
  { id: 'strawberry', name: 'Strawberry', days: 2, seedCost: 4,  sell: 8,  colour: '#e23b4e', leaf: '#3f7a4e', icon: '🍓' },
  { id: 'tomato',     name: 'Tomato',     days: 3, seedCost: 4,  sell: 9,  colour: '#d93a2b', leaf: '#2e7a3a', icon: '🍅' },
  { id: 'corn',       name: 'Corn',       days: 4, seedCost: 5,  sell: 12, colour: '#f2c230', leaf: '#4d8a3f', icon: '🌽' },
  { id: 'sunflower',  name: 'Sunflower',  days: 4, seedCost: 5,  sell: 12, colour: '#f2a007', leaf: '#4d8a3f', icon: '🌻' },
  { id: 'eggplant',   name: 'Eggplant',   days: 5, seedCost: 6,  sell: 15, colour: '#7b4ba8', leaf: '#3f7a4e', icon: '🍆' },
  { id: 'pumpkin',    name: 'Pumpkin',    days: 6, seedCost: 7,  sell: 20, colour: '#ef7d1a', leaf: '#2e7a3a', icon: '🎃' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// 4 seasons x 4 days = a 16-day season. Each season pays double for two crops.
export const SEASONS = [
  { id: 'spring', name: 'Spring', colour: '#7fb069', bonus: ['strawberry', 'lettuce'],  motto: 'Soft rain, quick sprouts' },
  { id: 'summer', name: 'Summer', colour: '#e9b44c', bonus: ['tomato', 'corn'],         motto: 'Long sun, fat harvests' },
  { id: 'autumn', name: 'Autumn', colour: '#d97b29', bonus: ['pumpkin', 'carrot'],      motto: 'Cool air, sweet roots' },
  { id: 'winter', name: 'Winter', colour: '#7ba7c9', bonus: ['eggplant', 'sunflower'],  motto: 'Slow days, brave blooms' },
];

export const DAYS_PER_SEASON = 4;
export const TOTAL_DAYS = 16;
export const BEDS = 6;
export const PLOTS_PER_BED = 4;
export const START_COINS = 30;

export const WEATHERS = {
  sun:   { label: 'Sunny',  icon: '☀️', water: false, growth: 1.0, text: 'Bright sun — water your beds!' },
  rain:  { label: 'Rain',   icon: '🌧️', water: true,  growth: 1.0, text: 'Rain waters every bed for free' },
  wind:  { label: 'Windy',  icon: '💨', water: false, growth: 0.75, text: 'Wind dries the soil faster' },
  frost: { label: 'Frost',  icon: '❄️', water: false, growth: 0.5,  text: 'Frost slows growth — feed compost!' },
};

export const PESTS = {
  aphid: { name: 'Aphids',   icon: '🟢', text: 'Aphids nibble the leaves!' },
  slug:  { name: 'Slugs',    icon: '🐌', text: 'Slugs slime across the soil!' },
  crow:  { name: 'Crow',     icon: '🐦‍⬛', text: 'A crow eyes your ripe crops!' },
};

export const RANKS = [
  { min: 0,   name: 'Sprout Tender',  note: 'Every master gardener starts with one seed.' },
  { min: 40,  name: 'Bed Keeper',     note: 'Your beds are tidy and your basket is filling.' },
  { min: 90,  name: 'Market Favourite', note: 'The stall crowd asks for you by name.' },
  { min: 150, name: 'Season Master',  note: 'Four seasons, one golden thumb.' },
  { min: 220, name: 'Harvest Legend', note: 'The festival sings your name!' },
];

export function rankFor(harvested) {
  let rank = RANKS[0];
  for (const r of RANKS) if (harvested >= r.min) rank = r;
  return rank;
}
