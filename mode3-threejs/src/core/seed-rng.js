// Deterministik PRNG (LCG) terisolasi per generator agar urutan modul
// tidak saling menggeser hasil procedural generation.
export function createRng(seed = 1729) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    },
    range(min, max) {
      return min + (max - min) * this.next();
    },
    int(min, max) {
      return Math.floor(this.range(min, max + 1));
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
    chance(prob) {
      return this.next() < prob;
    },
  };
}
