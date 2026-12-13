// Deterministic seeded random numbers: same seed, same battle, every run.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    },
    int(n) { return Math.floor(this.next() * n); },
    pick(list) { return list[this.int(list.length)]; },
    chance(pct) { return this.next() * 100 < pct; },
    get state() { return s; },
  };
}
export function seedFromText(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function dailySeed(date = new Date()) {
  return seedFromText(`wrenwood-${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`);
}
