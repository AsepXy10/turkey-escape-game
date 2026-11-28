// Screenshot poses for ?shot=... — the four moments the entry hands in.
// Each pose fixes the whole game state (phase, distance, lives, farmer
// gap) so the same URL always renders the same frame. The seed never
// changes, so the farm behind each pose is the farm the player runs.
import { CONFIG } from './config.js';

// title   — the title card over the farm at dawn, Tom waiting at the barn.
// play    — mid-run: Tom clearing a hay bale, corn in the air, oven ahead.
// chase   — the farmer right on Tom's tail feathers, a knife sweeping in.
// escaped — through the forest gate, Tom free, score tallied.
export const SHOT_POSES = {
  title: { phase: 'title', travelled: 0, distanceMetres: 0, score: 0, corn: 0, lives: 3, farmerGap: 190, yOffset: 0, time: 6.2 },
  play: { phase: 'playing', travelled: 3720, distanceMetres: 310, score: 460, corn: 3, lives: 3, farmerGap: 170, yOffset: 0, time: 14.0 },
  chase: { phase: 'playing', travelled: 6840, distanceMetres: 570, score: 890, corn: 6, lives: 1, farmerGap: 74, yOffset: 96, time: 25.4 },
  escaped: { phase: 'escaped', travelled: 11720, distanceMetres: 1000, score: 2340, corn: 12, lives: 2, farmerGap: 320, yOffset: 0, time: 46.0 },
};

export function poseFor(shotName) {
  const pose = SHOT_POSES[shotName] || SHOT_POSES.title;
  return {
    ...pose,
    sliding: false,
    runPhase: 2.1,
    invulnerable: 0,
    combo: 0,
    speed: CONFIG.startSpeed,
  };
}

// The list of shots the entry ships, in the order they are named.
export function shotList() {
  return [
    { name: '1-title.jpg', shot: 'title' },
    { name: '2-play.jpg', shot: 'play' },
    { name: '3-chase.jpg', shot: 'chase' },
    { name: '4-escaped.jpg', shot: 'escaped' },
  ];
}
