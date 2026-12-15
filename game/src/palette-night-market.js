// palette-night-market.js — the five stalls of Lantern Row and their colours.
// Twin sister stalls face each other across the alley; one twin keeps moving
// things when nobody is looking. Each scene is one stall, harder every night.

export const INK = '#241a3d';
export const PAPER = '#fff6e3';
export const GOLD = '#ffc94d';
export const ROSE = '#ff5d7e';
export const TEAL = '#2ec4b6';
export const VIOLET = '#7b5ea7';

export const SCENES = [
  {
    name: 'Lantern Row', sub: 'Night 1 · the twins open their stalls',
    diffs: 5, seconds: 95, seed: 1103,
    sky: ['#2b2160', '#4a2b6d'], ground: '#3a2a52', awning: ['#e84855', '#f9e2c0'],
    shelf: '#6b4632', glow: '#ffd97a',
    types: ['lantern', 'lantern', 'jar', 'fan', 'teapot', 'bowl', 'sign', 'flower', 'cat', 'umbrella'],
    colors: ['#ff5d7e', '#ffc94d', '#2ec4b6', '#ff8c42', '#c77dff', '#f9e2c0'],
  },
  {
    name: 'Spice & Silk', sub: 'Night 2 · saffron, chilli and silk bolts',
    diffs: 7, seconds: 105, seed: 2207,
    sky: ['#3d1d5c', '#6d2b52'], ground: '#472a44', awning: ['#ff8c42', '#7b2d8b'],
    shelf: '#5d3a2a', glow: '#ffb35c',
    types: ['jar', 'basket', 'fruit', 'fan', 'bottle', 'bowl', 'sign', 'lantern', 'hat', 'flower'],
    colors: ['#e84855', '#ffb35c', '#ffd23f', '#3bb273', '#c77dff', '#ff8fab'],
  },
  {
    name: 'Dumpling Alley', sub: 'Night 3 · steam, bamboo and lucky cats',
    diffs: 9, seconds: 115, seed: 3313,
    sky: ['#173a5e', '#2b5d6d'], ground: '#24404d', awning: ['#2ec4b6', '#f4f1de'],
    shelf: '#7a5a3a', glow: '#ffe8a3',
    types: ['steamer', 'bowl', 'teapot', 'cat', 'lantern', 'jar', 'sign', 'fish', 'basket', 'drum'],
    colors: ['#f4f1de', '#e84855', '#ffc94d', '#2ec4b6', '#ff8c42', '#90e0a8'],
  },
  {
    name: 'Kite & Toy Corner', sub: 'Night 4 · kites, masks and wind-up birds',
    diffs: 11, seconds: 125, seed: 4421,
    sky: ['#251b5e', '#5c2b7a'], ground: '#33254d', awning: ['#ffd23f', '#e84855'],
    shelf: '#64452e', glow: '#ffd97a',
    types: ['kite', 'mask', 'bird', 'drum', 'umbrella', 'lantern', 'hat', 'sign', 'flower', 'key'],
    colors: ['#ff5d7e', '#ffd23f', '#4cc9f0', '#80ed99', '#c77dff', '#ff8c42'],
  },
  {
    name: 'Firework Finale', sub: 'Night 5 · the whole row lit at once',
    diffs: 13, seconds: 140, seed: 5531,
    sky: ['#120e38', '#3d1d6d'], ground: '#2a1e47', awning: ['#c77dff', '#ffd23f'],
    shelf: '#5d3a2a', glow: '#fff0b3',
    types: ['lantern', 'kite', 'jar', 'mask', 'steamer', 'cat', 'fan', 'bottle', 'bird', 'sign', 'drum', 'flower'],
    colors: ['#ff5d7e', '#ffc94d', '#2ec4b6', '#c77dff', '#4cc9f0', '#ff8c42', '#f9e2c0'],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((a, s) => a + s.diffs, 0); // 45
