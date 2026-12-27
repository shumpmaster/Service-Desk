// The thirty fresh points: a seeded draw, one from each of thirty equal parts of the pushes still free.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { openRepo } from './lib.mjs';
const SEED = 31415927;
const R = openRepo('sd'); const used = new Set([1109]);
for (const d of ['out/v4', 'out/v4-dry', 'out/v1', 'out/v2', 'out/v3', 'out/v3-dry']) for (const f of readdirSync(d).filter((x) => /sd.*\.jsonl$/.test(x))) for (const l of readFileSync(`${d}/${f}`, 'utf8').split('\n').filter(Boolean)) { const o = JSON.parse(l); if (o.key === 'sd') used.add(o.i); }
const lo = R.line.findIndex((_, i) => R.lineT.get(R.line[i]) >= R.lineT.get(R.line[0]) + 15 * 864e5); const hi = 1109;
const free = []; for (let i = lo; i <= hi; i += 1) if (![...used].some((u) => Math.abs(u - i) <= 2)) free.push(i);
let a = SEED >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
const points = Array.from({ length: 30 }, (_, j) => { const s = Math.floor(free.length * j / 30); const e = Math.floor(free.length * (j + 1) / 30); return free[s + Math.floor(rnd() * (e - s))]; });
writeFileSync('fresh3.json', JSON.stringify({ seed: SEED, range: [lo, hi], used: [...used].sort((x, y) => x - y), free: free.length, points }));
console.log('used', used.size, 'free', free.length, 'last free', free.at(-1), points.join(','), points.map((i) => new Date(R.lineT.get(R.line[i])).toISOString().slice(5, 10)).join(' '));
