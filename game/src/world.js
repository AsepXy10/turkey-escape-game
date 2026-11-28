// The farm Tom runs through: a seeded course of obstacles, corn and
// scenery. buildWorld(seed) returns the same course every time, so a
// screenshot pose, a replay and the grader all see the same farm.
import { CONFIG } from './config.js';
import { mulberry32, range, rangeInt, pick } from './random.js';

// Obstacle kinds. Each one has its own way past it:
//   hay    — a round bale: jump it.
//   fence  — a low rail fence: jump it.
//   branch — a drooping branch: slide under it.
//   oven   — a brick oven with a flame jet: pass while the flame is out.
//   knife  — a carving knife that sweeps across: jump it, or let it pass.
export const KINDS = ['hay', 'fence', 'branch', 'oven', 'knife'];

// Width/height (world px) of each obstacle's solid body.
export const SIZES = {
  hay: { w: 86, h: 74 },
  fence: { w: 64, h: 62 },
  branch: { w: 110, h: 40 },
  oven: { w: 96, h: 132 },
  knife: { w: 74, h: 26 },
};

// How high above the ground each kind sits (its feet at groundY - lift).
// The lifts are tuned so each kind threatens a running Tom but has a fair
// way past: branches hang at head height (a slide ducks under them) and
// knives sweep at chest height (a jump or a slide clears them).
export const LIFTS = {
  hay: 0,
  fence: 0,
  branch: 38, // hangs in the air: Tom slides underneath
  oven: 0,
  knife: 40, // sweeps at chest height while it crosses
};

export function buildWorld(seed) {
  const rnd = mulberry32(seed);
  const obstacles = [];
  const corns = [];
  const trees = [];
  const clouds = [];
  const tufts = [];

  // Scenery: clouds drift in the sky, trees and grass tufts dot the run.
  for (let i = 0; i < 14; i += 1) {
    clouds.push({
      x: range(rnd, 0, 13000),
      y: range(rnd, 40, 190),
      s: range(rnd, 0.6, 1.5),
      speed: range(rnd, 6, 16),
    });
  }
  for (let i = 0; i < 90; i += 1) {
    trees.push({
      x: range(rnd, 200, 12800),
      s: range(rnd, 0.7, 1.6),
      kind: pick(rnd, ['round', 'pine', 'bare']),
      far: rnd() < 0.45,
    });
  }
  for (let i = 0; i < 260; i += 1) {
    tufts.push({ x: range(rnd, 0, 13000), y: range(rnd, 0, 26), s: range(rnd, 0.6, 1.3) });
  }

  // The course itself: obstacles from 45 m out to the forest gate.
  const coursePx = CONFIG.escapeDistanceMetres * CONFIG.pixelsPerMetre;
  let x = CONFIG.firstObstacleMetres * CONFIG.pixelsPerMetre;
  let lastKind = '';
  while (x < coursePx - 500) {
    // Never put two ovens or two branches back to back: the player needs
    // a breather between the tricksy ones.
    let kind = pick(rnd, KINDS);
    if ((kind === 'oven' || kind === 'branch') && kind === lastKind) {
      kind = pick(rnd, ['hay', 'fence', 'knife']);
    }
    lastKind = kind;
    const size = SIZES[kind];
    obstacles.push({
      kind,
      x,
      y: CONFIG.groundY - LIFTS[kind] - size.h,
      w: size.w,
      h: size.h,
      // Ovens and knives animate on their own clock.
      phase: range(rnd, 0, Math.PI * 2),
      passed: false,
    });
    // Corn trails: a little arc of cobs before most obstacles, and a
    // flat row after the easy ones, so a good line always pays.
    if (rnd() < 0.75) {
      const n = rangeInt(rnd, 3, 5);
      const arc = rnd() < 0.5;
      for (let i = 0; i < n; i += 1) {
        corns.push({
          x: x - 150 + i * 34,
          y: CONFIG.groundY - 52 - (arc ? Math.sin((i / (n - 1)) * Math.PI) * 74 : 0),
          taken: false,
        });
      }
    }
    x += range(rnd, CONFIG.gapMin, CONFIG.gapMax) + (kind === 'oven' ? 130 : 0);
  }

  // The forest gate at the end of the course: two posts and a banner.
  const gate = { x: coursePx, w: 130, y: CONFIG.groundY - 210, h: 210 };

  return { obstacles, corns, trees, clouds, tufts, gate, coursePx };
}

// Where Tom is on screen for a given travelled distance.
export function turkeyScreenX() {
  return CONFIG.turkeyX;
}

// Tom's hit box, smaller than his drawing so near misses feel fair.
export function turkeyBox(state) {
  const h = state.sliding ? 34 : CONFIG.turkeyHeight;
  return {
    x: CONFIG.turkeyX + 8,
    y: CONFIG.groundY - h - state.yOffset,
    w: CONFIG.turkeyWidth - 18,
    h,
  };
}

// An obstacle's hit box at its current world position. Knives sweep:
// their box slides sideways as they cross the screen.
export function obstacleBox(ob, travelled, time) {
  if (ob.kind === 'knife') {
    const sweep = Math.sin(time * 2.2 + ob.phase) * 130;
    return { x: ob.x - travelled + sweep, y: ob.y, w: ob.w, h: ob.h };
  }
  return { x: ob.x - travelled, y: ob.y, w: ob.w, h: ob.h };
}

// Is the oven's flame jet up right now?
export function ovenFlameUp(ob, time) {
  const cycle = CONFIG.ovenOnSeconds + CONFIG.ovenOffSeconds;
  const t = (time + ob.phase) % cycle;
  return t < CONFIG.ovenOnSeconds;
}

// The flame's hit box when it is up: a tall tongue above the oven mouth.
export function flameBox(ob, travelled) {
  return {
    x: ob.x - travelled + 18,
    y: ob.y - 118,
    w: ob.w - 36,
    h: 118,
  };
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
