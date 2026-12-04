// rng.js — the one source of randomness in DEEP DRIFT.
//
// Every star, crater, survey site and scan reading in the game is drawn from a seeded
// mulberry32 stream, so a given seed always builds the same sector: the maker's
// screenshots are reproducible byte for byte, and a voyage can be replayed exactly.
// Nothing in the game calls Math.random or Date.now.

/** The run seed for the shipping game: one fixed sector for every player. */
export const RUN_SEED = 20261204;

/**
 * mulberry32: a small, fast, well-distributed 32-bit seeded generator.
 * Returns a function that yields floats in [0, 1).
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A generator seeded from a string, so each body gets its own stable stream. */
export function rngFor(label, seed = RUN_SEED) {
  let h = seed >>> 0;
  for (let i = 0; i < label.length; i++) {
    h = Math.imul(h ^ label.charCodeAt(i), 0x01000193) >>> 0;
  }
  return mulberry32(h);
}

/** Float in [min, max) from a generator. */
export function rngRange(rng, min, max) {
  return min + rng() * (max - min);
}

/** Integer in [min, max] inclusive from a generator. */
export function rngInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** One element of a non-empty array, chosen by a generator. */
export function rngPick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** True with probability p, from a generator. */
export function rngChance(rng, p) {
  return rng() < p;
}
