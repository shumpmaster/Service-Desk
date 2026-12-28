// S-041 AC1: what stands below the list on a project's page, in words and in order: Now, the box, the plan, the
// icons with their line; with a plan, with none on record, and before it is read. The sentence about estimates, which stood
// at the plan's end, stands nowhere: the owner took it out, and the line above it stays (L-0272, 2026-12-28). No browser.
// Check author, from specs/S-041.md (frozen 2026-12-27) and that ruling.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { openDesk, close, SD, PF, PROJECT } from '../S-036/s036-desk.mjs';
import { portfolio } from '../S-036/s036-repo.mjs';
import { world, open, shut } from '../S-036/s036-world.mjs';
import { tree, FIRST, SENTENCE } from './s041-standin.mjs';

after(() => { close(); shut(); });
const ICONS = 'Branch Commit Pull request Check Review Merge Deploy Gate Decision Research Stop';
// The list's words from the box on, without the sheets that lie closed in it.
// The plan's last line, which stays: what follows its first words, up to the icons, is its own end and its record.
const FOOT = 'No rough finish is on record for these milestones.'; const REST = /^ Your Chief of Staff makes one rough estimate per milestone,[^.]*; it is an expectation, never a deadline \(your ruling, 18 Oct\)\.( \S*docs\/projects\/\S+)? $/;
const read = (d) => { tree(d); const out = []; const walk = (e) => { if (e.attrs && e.attrs.role === 'dialog') return; if (e.text != null) out.push(e.text); else for (const c of e.children || []) walk(c); }; walk(d.by('data-k', 'tl-list')[0]); const t = out.join(' ').replace(/[‘’]/g, '\'').replace(/\s+/g, ' ').trim(); const i = t.search(/No AI session at work|At work now/); assert.ok(i >= 0, `the setting: no box under Now: ${t.slice(-300)}`); return { before: t.slice(0, i), below: t.slice(i) }; };
const times = (t, w) => t.split(w).length - 1;
// Each part of `want` once, in its order. `last`: what may follow the icons.
function inOrder(t, want, last) { const errs = []; if (t.includes('No rough finish is estimated yet') || t.includes(SENTENCE)) errs.push('the sentence about estimates still stands there (L-0272)'); let at = -1; for (const w of want) { const n = times(t, w); if (n !== 1) errs.push(`"${w}" stands there ${n} times`); const i = t.indexOf(w); if (i >= 0 && i < at) errs.push(`"${w}" stands too high`); at = Math.max(at, i); } const end = t.slice(t.indexOf(ICONS) + ICONS.length).trim(); if (!last.test(end)) errs.push(`after the icons: "${end.slice(0, 260)}"`); return errs; }

test('AC1: with a plan: Now, the box, the plan under its one line and with its foot, no sentence about estimates, and last the icons with the line that says when checks and deploys were read', async () => {
  const { before, below } = read(await open(await world())); assert.match(before, /Now · /, 'Now doesn\'t stand above the box');
  assert.deepEqual(inOrder(below, [`Ahead ${FIRST}`, 'The second sample milestone M2', 'Not milestones yet', 'Change the order Ask for something to become a milestone', FOOT, ICONS], /^Shown: [^]*Checks and deploys as read at [^]*$/), [], below);
  assert.match(below.slice(below.indexOf(FOOT) + FOOT.length, below.indexOf(ICONS)), REST, 'between the plan\'s last line and the icons');
});
test('AC1: no plan on record, on the portfolio\'s page: "What comes next for …" and its card as today, no sentence about estimates, and the icons last', async () => {
  const d = await openDesk({ samples: { [PF]: portfolio() }, hash: PROJECT(PF) }); await d.pass(60000); const { below } = read(d);
  assert.deepEqual(inOrder(below, ['Ahead What comes next for portfolio.', 'No plan on record yet', 'Not milestones yet', ICONS], /^((Shown|Checks and deploys)\b[^]*)?$/), [], below); assert.ok(!below.includes(FIRST));
});
test('AC1: the plan not read yet: its heading and the one line alone, no sentence, and the icons last', async () => {
  const w = await world(); const d = await open(w, { wait: 1000, onCall: async (c, p) => { if (c.path !== '/api/poll') await p.hold(new Promise(() => {})); return null; } }); const { below } = read(d);
  assert.deepEqual(inOrder(below, [`Ahead ${FIRST} ${ICONS}`], /^((Shown|Checks and deploys)\b[^]*)?$/), [], below); assert.ok(!/No rough finish/.test(below), 'the sentence stands there, and the plan isn\'t read');
});
test('L-0255: the library\'s card, its preview and the source they are made from give the plan\'s one line, and no longer the sentence about estimates (L-0272)', () => {
  for (const f of ['components/AheadSection/README.md', 'components/AheadSection/preview.html', 'source/comps.py']) { const t = fs.readFileSync(new URL(`../../../docs/design/library/${f}`, import.meta.url), 'utf8').replace(/[‘’]|&#8217;|&rsquo;/g, '\''); assert.ok(t.includes(FIRST), `${f} no longer holds "${FIRST}"`); assert.ok(!/No rough finish is estimated yet/.test(t), `${f} still holds the sentence`); }
});
