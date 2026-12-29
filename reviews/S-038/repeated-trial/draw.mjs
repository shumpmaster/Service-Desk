// node draw.mjs : the thirty new points, by reviews/S-038/_draw-rule.md and the seed in SEED, written down after the code is fixed.
// First the pushes after main's 1,160th, each at least three from the next, with 5 after it; the rest by the seed from the pushes of
// 7 to 25 December no trial had used, 24 December left out: those not in S-037's fresh3.json (`used`), nor in the other three sets.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { openRepo } from './lib.mjs'; import { setsOf, LAST } from './sets.mjs';
const OUT = new URL('drawn.json', import.meta.url); if (existsSync(OUT)) throw new Error('drawn already');
const UNUSED = [1067, 1069, 1070, 1071, 1073, 1074, 1076, 1077, 1080, 1081, 1083, 1084, 1087, 1088, 1090, 1092, 1094, 1095, 1098, 1099, 1101, 1102, 1105, 1107, 1108, 1111, 1112, 1114, 1115, 1117, 1118, 1119, 1121, 1122, 1124, 1125, 1126, 1128, 1131, 1132, 1133, 1135, 1138, 1139, 1141, 1152, 1153];
const R = openRepo('sd'); const H = R.line.length - 1; const day = (i) => new Date(R.lineT.get(R.line[i])).toISOString().slice(0, 10); const taken = new Set(setsOf().map((j) => j.i));
for (const i of UNUSED) if (taken.has(i) || day(i) < '2026-12-07' || day(i) > '2026-12-25' || day(i) === '2026-12-24') throw new Error(`${i} is not one of them`);
const SEED = Number(readFileSync(new URL('SEED', import.meta.url), 'utf8').trim()); if (!Number.isSafeInteger(SEED)) throw new Error('no seed');
let a = SEED >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32, as before
const points = []; for (let i = LAST + 1; i + 5 <= H && points.length < 30; i += 3) points.push({ i, group: 'after the 1,160th' });
const rest = UNUSED.slice(); while (points.length < 30) points.push({ i: rest.splice(Math.floor(rnd() * rest.length), 1)[0], group: '7 to 25 December' });
points.sort((x, y) => x.i - y.i); writeFileSync(OUT, `${JSON.stringify({ seed: SEED, main: R.line[H], points })}\n`);
console.log(points.map((p) => p.i).join(','), 'newer', points.filter((p) => p.group[0] === 'a').length);
