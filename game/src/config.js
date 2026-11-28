// Gobble Dash — Thanksgiving Breakout: tuning constants for the whole game.
// Every number here is picked for a 1280x720 canvas; the world scrolls left
// while Tom the turkey sprints right toward the forest gate, 1000 m away.
export const CONFIG = {
  // Canvas the game draws into (CSS scales it to the window).
  viewWidth: 1280,
  viewHeight: 720,
  groundY: 600,

  // The run: distance is measured in metres, 12 world pixels to a metre.
  pixelsPerMetre: 12,
  escapeDistanceMetres: 1000,
  startSpeed: 260, // world px per second
  speedPer100m: 14, // the run gets faster the further Tom gets
  maxSpeed: 540,

  // Tom's body and movement.
  turkeyX: 250, // fixed screen position; the world scrolls past him
  turkeyWidth: 74,
  turkeyHeight: 58,
  gravity: 2500, // px per second squared
  jumpVelocity: -920,
  doubleJumpVelocity: -820,
  slideSeconds: 0.55,

  // Lives are feathers: three stumbles and the farmer catches Tom.
  lives: 3,
  stumbleInvulnerableSeconds: 1.6,

  // The farmer starts this far behind Tom (screen px) and closes in on
  // every stumble; he never catches Tom while a feather remains.
  farmerStartGap: 170,
  farmerGainPerStumble: 58,

  // Scoring.
  cornPoints: 50,
  escapeBonus: 1000,
  comboWindowSeconds: 2.5,

  // Obstacle spacing along the course (world px between spawns).
  gapMin: 190,
  gapMax: 330,
  // First obstacle appears this far into the run so the player settles in.
  firstObstacleMetres: 45,

  // The oven's flame jet cycles on and off; Tom must pass in the gap.
  ovenOnSeconds: 1.1,
  ovenOffSeconds: 1.5,

  // Seeded world: the same seed always builds the same farm.
  seed: 20261128,

  // Screenshot poses (?shot=...): the stage the game opens on.
  shots: ['title', 'play', 'chase', 'escaped'],
};

// Colours: a Thanksgiving dawn — amber sky, plum hills, a red barn.
export const PALETTE = {
  skyTop: '#2e1d4e',
  skyMid: '#b34a5e',
  skyLow: '#f2a35e',
  sun: '#ffd98a',
  sunGlow: 'rgba(255, 217, 138, 0.35)',
  hillFar: '#5c2f55',
  hillNear: '#3d2340',
  treeDark: '#233d2a',
  treeMid: '#2f5233',
  barnRed: '#a63a2e',
  barnRoof: '#6e241c',
  barnTrim: '#f4e3c2',
  fenceWood: '#7a5230',
  groundTop: '#7d9b4a',
  groundDirt: '#5d4426',
  groundDark: '#4a3419',
  grassTuft: '#94b95e',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyWing: '#a06a33',
  turkeyHead: '#c98a4b',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c22f2f',
  turkeyTail: '#b5763a',
  turkeyTailTip: '#e8c25e',
  farmerShirt: '#3f6db3',
  farmerOveralls: '#2e4a7a',
  farmerHat: '#d9b36a',
  farmerSkin: '#e0aa7e',
  ovenBrick: '#8c3b2e',
  ovenDark: '#5e241b',
  flameOuter: '#ff7a1a',
  flameInner: '#ffd23e',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5a3324',
  cornYellow: '#f2c230',
  cornHusk: '#4f8f3a',
  hudPanel: 'rgba(20, 12, 32, 0.62)',
  hudText: '#ffe9b8',
  hudAccent: '#ffd23e',
  titleCard: 'rgba(24, 10, 36, 0.72)',
};
