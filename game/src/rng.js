// DEEP DRIFT — rng.js
// Seeded deterministic randomness (mulberry32). Every random draw in the
// game flows through DD.RNG so a given seed always builds the same sector.
window.DD = window.DD || {};
DD.scenes = DD.scenes || {};

DD.makeRng = function (seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

DD.RNG = DD.makeRng(20261204);

DD.rand = function (a, b) { return a + DD.RNG() * (b - a); };
DD.randInt = function (a, b) { return Math.floor(DD.rand(a, b + 1)); };
DD.pick = function (arr) { return arr[Math.floor(DD.RNG() * arr.length)]; };
DD.chance = function (p) { return DD.RNG() < p; };

// Standalone hash-rng for per-body paint variation: stable per id and does
// NOT consume the shared DD.RNG stream, so screenshots stay identical no
// matter which scene happens to be drawn first.
DD.hashRng = function (str) {
  var h = 2166136261;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return DD.makeRng(h >>> 0);
};
