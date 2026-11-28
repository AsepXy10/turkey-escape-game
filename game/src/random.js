// A tiny seeded random generator (mulberry32) plus the helpers the world
// builder uses. The whole course is a pure function of the seed: same seed,
// same farm, same oven, same knives — which is what makes the screenshots
// and the dossier reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Roll a value in [min, max) from a random function.
export function range(rnd, min, max) {
  return min + rnd() * (max - min);
}

// Roll an integer in [min, max] from a random function.
export function rangeInt(rnd, min, max) {
  return min + Math.floor(rnd() * (max - min + 1));
}

// Pick one entry of an array.
export function pick(rnd, list) {
  return list[Math.floor(rnd() * list.length)];
}

// A deterministic shuffle (Fisher-Yates) that never touches Math.random.
export function shuffle(rnd, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
