// What S-038's phone needs for the sheet of a step while the rest is still being checked (s038-sheet.test.mjs): the long sample
// with a session that has its own file and handover, and a merge that brings in 32 commits; and how each word of a sheet is drawn.
// Check author, 31 December 2026, written blind to the build's mend. Not a test file.
import { append, git, head } from '../S-027/s027-projects.mjs';
import { put as putPulls, forMaker } from '../S-027/s027-pulls.mjs';
import { sessionFile, lines, handover, SID } from './s038-story.mjs';
import { back, SD, OWNER } from './s038-world.mjs';

const H = 36e5; export const SESSION = SID('Sheet'); export const MANY = 32; const id = (x) => `${OWNER}/${SD}/${x}`; const page = `#/t/p/${encodeURIComponent(`${OWNER}/${SD}`)}`;
const memo = (n) => `# Memo ${n} of the session\n\nMilestone: M1\n\nA sample memo.\n`; const [PAPER] = Object.keys(handover(SESSION, back(2)));
// Before the set is made: the session, two steps of its own, its handover, and the merge.
export function filled(w) {
  const d = w.sample.dir; const own = (files, message, days) => append(d, [{ at: back(days), who: 'chief-of-staff', session: SESSION, message, files }])[0];
  own({ [sessionFile(SESSION)]: lines(SESSION, ['start', back(3)], ['end', back(2)]) }, 'Open the session of the sheet', 2.95); w.step = own({ 'research/Q-801-memo.md': memo(1) }, 'A step of the session of the sheet', 2.9); own({ 'research/Q-802-memo.md': memo(2) }, 'A second step of that session', 2.8); own(handover(SESSION, back(2)), 'Hand over the session of the sheet', 2);
  const branch = 'work/many'; const from = git(d, ['rev-parse', 'main']).trim(); const tip = append(d, Array.from({ length: MANY }, (_, i) => ({ branch, ...(i ? {} : { from }), at: back(1.9) + i * 60000, message: `One of many, ${i + 1}`, files: { [`src/many-${i}.txt`]: '1\n' } }))).at(-1);
  const at = back(1.7); const title = 'Many steps brought in'; const message = `Merge pull request #660 from ${OWNER}/${branch}\n\n${title}`; const tree = git(d, ['merge-tree', '--write-tree', 'main', tip]).trim().split('\n')[0]; const who = `orchestrator <orchestrator@agents.invalid> ${Math.floor(at / 1000)} +0000`;
  w.merge = git(d, ['hash-object', '-t', 'commit', '-w', '--stdin'], `tree ${tree}\nparent ${from}\nparent ${tip}\nauthor ${who}\ncommitter ${who}\n\n${message}\n`).trim(); for (const r of ['heads', 'remotes/origin']) git(d, ['update-ref', `refs/${r}/main`, w.merge]);
  putPulls(w.gh, SD, [{ number: 660, title, body: 'A sample pull request.\n', branch, tip, opened: at - H, updated: at, closed: at, merged: at, merge: w.merge, message, files: ['src/many-0.txt'] }]); Object.assign(w.pulls, forMaker(w.gh, SD, d, head(w.sample)));
}
export const at = (w) => ({ commit: id(`commit/${w.step}`), merge: id(`merge/${w.merge}`), start: id(`session start/${SESSION}`) });
export const sheet = (x) => `${page}/s/event/${encodeURIComponent(x)}`; export const SESSIONS = `${page}/s/sessions/${SESSION}`; export const READER = `${page}/r/${encodeURIComponent(PAPER)}`;
// Each word of an element: its text, its colour, and what every element above it takes away.
export const drawnIn = (s, sel) => s.page.evaluate((q) => { const box = [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length).at(-1); if (!box) return null; const out = []; const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; const e = n.parentElement; const text = n.data.replace(/\s+/g, ' ').trim(); if (!text || !e.getClientRects().length) continue; let o = 1; const f = []; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = getComputedStyle(x); o *= Number(c.opacity); if (c.filter !== 'none') f.push(c.filter); } const near = e.closest('[data-k="tl-session-link"], [data-k="tl-rolled-part"], [data-k="tl-recorded-by"]'); out.push({ text, look: `${getComputedStyle(e).color} ${o.toFixed(2)} ${f.join(' ')}`.trim(), part: near ? near.dataset.k : null, number: /^#?\d[\d.]*$/.test(text), tag: `${e.tagName}.${e.className}` }); } return out; }, sel);

// ---------- what must stand grey, by its words ----------
// Each place: where it is, and its words that rest on all the records. `dark`: a word that isn't drawn in the fold line's grey once
// all is read. The others are drawn in that same colour at all times, so on them only a wrong colour or other words can be seen.
const NAME = /^(The )?Chief of Staff( · 17 Dec)?$/; const link = 'tl-session-link';
export const PLACES = (w) => { const x = at(w); const session = [{ what: 'the session\'s name', part: link, re: NAME, dark: true, n: 2 }, { what: '"Set out to:"', part: link, re: /^Set out to:$/, dark: true, n: 1 }, { what: 'what it set out to do', part: link, re: /^Set out for 01Shee$/, n: 1 }, { what: '"It took"', part: link, re: /^It took: 24 h 00 min$/, n: 1 }]; return [
  { name: 'the sheet of a commit', step: x.commit, hash: sheet(x.commit), words: session },
  { name: 'the sheet of a session\'s start', step: x.start, hash: sheet(x.start), words: session },
  { name: 'the sheet of a merge, "Rolled up"', step: x.merge, hash: sheet(x.merge), words: [{ what: 'its line', part: 'tl-rolled-part', re: new RegExp(`^${MANY} changes$`), n: 1 }, { what: 'the titles', part: 'tl-rolled-part', re: /^One of many, \d+$/, dark: true, n: MANY }] },
  { name: 'the opened fold of that merge', step: x.merge, fold: x.merge, words: [{ what: '"Show 12 more steps"', re: new RegExp(`^Show ${MANY - 20} more steps$`), n: 1 }] },
  { name: 'the sessions sheet', step: x.start, hash: SESSIONS, words: [{ what: 'the session\'s name', re: NAME, dark: true, n: 2 }, { what: '"Set out to:"', re: /^Set out to:$/, dark: true, n: 1 }, { what: 'what it set out to do', re: /^Set out for 01Shee$/, n: 1 }] },
  { name: 'the reader', step: null, hash: READER, words: [{ what: 'who recorded it', re: /^· Written by the Chief of Staff$/, n: 1 }] },
]; };
// One reading of all the places, from the project's page and back to it.
export async function takeAll(s, places, PAGE, rows) {
  const out = { places: {}, checked: {}, grey: null, title: {} }; await s.go(PAGE); await s.page.waitForTimeout(500); const r = await rows(s); for (const p of places) { const y = p.step && r.find((z) => z.id === p.step); out.checked[p.name] = p.step ? !!y?.checked : null; if (p.fold) out.grey = (y?.fold || '').split('; ').at(-1).trim(); }
  for (const p of places) { if (p.fold) { await s.go(PAGE); await s.page.waitForTimeout(500); await s.page.evaluate((i) => { const b = [...document.querySelectorAll('[data-roll]')].find((e) => e.dataset.roll === i); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); }, p.fold); } else await s.go(p.hash); await s.page.waitForTimeout(1200); const l = p.fold ? await drawnIn(s, '[data-k="tl-list"]') : await drawnIn(s, '[role="dialog"]'); out.places[p.name] = (l || []).filter((y) => !y.number); out.title[p.name] = p.fold ? null : (l || []).find((y) => /^H2/.test(y.tag))?.look || null; }
  await s.go(PAGE); await s.page.waitForTimeout(400); return out;
}
// What is wrong: `over`, while the old records are held; `then`, once all is read. `over.grey` is the fold line's "Show" at that time.
export function wrongGrey(places, over, then) {
  const e = []; for (const p of places) for (const q of p.words) { const of = (o) => o.places[p.name].filter((y) => (!q.part || y.part === q.part) && q.re.test(y.text)); const a = of(over); const z = of(then);
    if (a.length !== q.n || z.length !== q.n) { e.push(`${p.name}, ${q.what}: there ${a.length} times while it is checked and ${z.length} at the end, not ${q.n}: its words have changed`); continue; }
    const plain = a.filter((y) => y.look !== over.grey).length; if (plain) e.push(`${p.name}, ${q.what}: not grey while it is checked (${a.find((y) => y.look !== over.grey).look}, and the fold's line ${over.grey})`); const still = q.dark ? z.filter((y) => y.look === over.grey).length : 0; if (still) e.push(`${p.name}, ${q.what}: still grey once all is read`); }
  return e;
}
