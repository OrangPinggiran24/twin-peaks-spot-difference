// Scene generation: each theme lays out a set of objects on a 1000x750
// stage; the twin panel mutates a chosen subset to create differences.
import { makeRng, pick, range, shuffle } from './random.js';

export const STAGE_W = 1000;
export const STAGE_H = 750;

const PALETTES = {
  red: ['#e2483d', '#c93b31', '#ef6a5e'],
  blue: ['#3d7be2', '#2f63c4', '#5e97ef'],
  green: ['#3da862', '#2f8b4f', '#5cc47f'],
  purple: ['#8b5cc4', '#7448ab', '#a87fd9'],
  orange: ['#f07f2e', '#d96a1f', '#ffa04d'],
  pink: ['#ef7fae', '#e05e93', '#f7a8c4'],
  teal: ['#2ea8a0', '#238a83', '#4cc4bb'],
  yellow: ['#f5c93d', '#e8b52a', '#ffd94d'],
};
const ALL_COLORS = Object.values(PALETTES).flat();

export const THEMES = [
  {
    name: 'Sunny Garden', sky: ['#8fd3f4', '#d8f3ff'], ground: '#7ec850', groundY: 560,
    kinds: ['tree', 'house', 'flower', 'flower', 'flower', 'mushroom', 'cat', 'butterfly', 'butterfly', 'kite', 'bird', 'bird', 'cloud', 'sun', 'balloon', 'lamp'],
  },
  {
    name: 'Harbour Morning', sky: ['#a8dcf0', '#e8f7ff'], ground: '#3d9bc4', groundY: 520,
    kinds: ['boat', 'boat', 'fish', 'fish', 'fish', 'bird', 'bird', 'cloud', 'cloud', 'sun', 'kite', 'balloon', 'lamp', 'house', 'star'],
  },
  {
    name: 'Winter Village', sky: ['#b8cfe8', '#eef4fb'], ground: '#f4f8fc', groundY: 560,
    kinds: ['pine', 'pine', 'pine', 'house', 'house', 'snowman', 'lamp', 'lamp', 'bird', 'bird', 'cloud', 'star', 'cat', 'umbrella', 'tree', 'mushroom'],
  },
  {
    name: 'Star Voyage', sky: ['#141b3d', '#2b3568'], ground: '#3a4470', groundY: 620,
    kinds: ['rocket', 'planet', 'planet', 'star', 'star', 'star', 'star', 'cat', 'balloon', 'kite', 'bird', 'lamp', 'mushroom', 'fish', 'butterfly'],
  },
  {
    name: 'Rainy Lane', sky: ['#93a8c4', '#cfdcee'], ground: '#6f9e5f', groundY: 560,
    kinds: ['house', 'house', 'tree', 'tree', 'umbrella', 'umbrella', 'lamp', 'lamp', 'cat', 'flower', 'flower', 'mushroom', 'cloud', 'cloud', 'bird', 'butterfly'],
  },
];

const SKY_KINDS = new Set(['sun', 'cloud', 'bird', 'balloon', 'kite', 'star', 'rocket', 'planet', 'butterfly']);
const BIG_KINDS = new Set(['house', 'tree', 'pine', 'boat', 'rocket', 'planet', 'sun']);

function placeObjects(rng, theme) {
  const placed = [];
  const kinds = shuffle(rng, theme.kinds);
  for (const kind of kinds) {
    const size = BIG_KINDS.has(kind) ? range(rng, 78, 108) : range(rng, 44, 66);
    let best = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const x = range(rng, 90, STAGE_W - 90);
      const y = kind === 'fish'
        ? range(rng, theme.groundY + 70, STAGE_H - 80)
        : SKY_KINDS.has(kind)
          ? range(rng, 90, theme.groundY - 190)
          : range(rng, theme.groundY - 40, STAGE_H - 90);
      const clash = placed.some((p) => Math.hypot(p.x - x, p.y - y) < (p.size + size) * 1.25);
      if (!clash) { best = { x, y }; break; }
      if (!best) best = { x, y };
    }
    placed.push({
      kind, x: best.x, y: best.y, size,
      color: kind === 'sun' || kind === 'star'
        ? pick(rng, ['#f5c93d', '#ffd94d', '#f0a832'])
        : kind === 'cloud'
          ? pick(rng, ['#ffffff', '#eef6fc', '#dceefb'])
          : pick(rng, ALL_COLORS),
      flip: rng() < 0.5 ? 1 : -1,
      id: placed.length,
    });
  }
  // Paint back-to-front so ground objects overlap naturally.
  return placed.sort((a, b) => a.y - b.y);
}

const MUTATIONS = ['recolor', 'remove', 'resize', 'flip', 'move', 'recolor'];

export function buildLevel(levelIndex, seed) {
  const theme = THEMES[levelIndex % THEMES.length];
  const rng = makeRng(seed * 7919 + levelIndex * 104729 + 13);
  const objects = placeObjects(rng, theme);
  const diffCount = Math.min(5 + levelIndex, 12, objects.length - 2);
  const targets = shuffle(rng, objects).slice(0, diffCount);
  const twin = objects.map((o) => ({ ...o }));
  const differences = [];
  for (const target of targets) {
    const copy = twin.find((o) => o.id === target.id);
    let mutation = pick(rng, MUTATIONS);
    if (mutation === 'flip' && !['bird', 'boat', 'cat', 'kite', 'fish', 'butterfly', 'rocket'].includes(target.kind))
      mutation = 'recolor';
    if (mutation === 'recolor') {
      let next = pick(rng, ALL_COLORS);
      if (next === copy.color) next = '#e2483d' === next ? '#3d7be2' : '#e2483d';
      copy.color = next;
    } else if (mutation === 'remove') {
      copy.removed = true;
    } else if (mutation === 'resize') {
      copy.size = Math.round(copy.size * (rng() < 0.5 ? 0.62 : 1.45));
    } else if (mutation === 'flip') {
      copy.flip = -copy.flip;
    } else if (mutation === 'move') {
      copy.x += (rng() < 0.5 ? -1 : 1) * range(rng, 55, 85);
      copy.y += range(rng, -28, 28);
    }
    differences.push({
      id: target.id, kind: target.kind, mutation,
      x: mutation === 'move' ? (target.x + copy.x) / 2 : target.x,
      y: mutation === 'move' ? (target.y + copy.y) / 2 : target.y,
      radius: Math.max(target.size, copy.size) * 1.05 + 14,
      found: false,
    });
  }
  return { theme, objects, twin, differences, levelIndex };
}

export function drawBackdrop(ctx, theme) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(1, theme.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Distant hills / dunes.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (const [x, y, r] of [[140, theme.groundY + 30, 260], [520, theme.groundY + 55, 320], [880, theme.groundY + 25, 240]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, theme.groundY, STAGE_W, STAGE_H - theme.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(0, theme.groundY, STAGE_W, 7);
  // Deterministic ground texture dots.
  const rng = makeRng(4242);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 90; i++) {
    const x = rng() * STAGE_W;
    const y = theme.groundY + 16 + rng() * (STAGE_H - theme.groundY - 24);
    ctx.beginPath(); ctx.ellipse(x, y, 9 + rng() * 16, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (theme.name === 'Star Voyage') {
    const stars = makeRng(777);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 130; i++) {
      const x = stars() * STAGE_W, y = stars() * theme.groundY;
      ctx.beginPath(); ctx.arc(x, y, 1 + stars() * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (theme.name === 'Harbour Morning') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    const waves = makeRng(99);
    for (let i = 0; i < 26; i++) {
      const x = waves() * (STAGE_W - 90) + 20;
      const y = theme.groundY + 26 + waves() * (STAGE_H - theme.groundY - 50);
      ctx.beginPath(); ctx.arc(x, y, 20, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 38, y, 20, Math.PI * 1.45, Math.PI * 1.92); ctx.stroke();
    }
  }
}
