// join-test: S-036/J2
// S-036 AC6 and J2, S-027 AC2: a list once whole stays whole. The owner leaves a project's page and comes back; a pull
// request changes while main stands still; a phone goes back to the desk before S-036 for a while. No step is lost or
// renumbered, and nothing not checked is shown as checked. Check author, from the frozen spec, after the Reviewer's first
// look at the build (M1 to M3).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDesk, listOf, setWith, close, words, storage, database, findAll, git, iso, PROJECT, SD, PO, OWNER, NOW, HOUR, MIN } from './s036-desk.mjs';
import { repo, start, serviceDesk, smallProject, portfolio, ML, PF } from './s036-repo.mjs';
import { madeUp, every } from '../S-027/s027-pulls.mjs';
import { old } from './s036-then.mjs';

after(close);
const T = (h) => NOW - h * HOUR; const S = '\n\nOutcome: a sample\nMilestone: M1\nAgent-Session: session_01Leaves00000000000000';
const sample = (name) => repo(name, [start(T(900)), { at: T(300), who: 'chief-of-staff', id: 'base', message: `A push${S}`, files: { 'docs/a.md': 'a\n' } },
  ...['One', 'Two'].map((n, i) => ({ at: T(90 - i), who: 'builder', branch: 'build/builder/open', ...(i ? {} : { from: 'base' }), message: `${n} step on the open branch${S}`, files: { [`src/${n}.txt`]: 'a\n' } })),
  { at: T(80), who: 'source-checker', message: `File a fact with no memo${S}`, files: { 'library/facts/F-sample-lone-01.md': '---\nid: F-sample-lone-01\nform: fact\nclaim: "The lone fact holds."\ngrade: A\nchecked_on: 2026-12-10\nshelf_life: 6 months\ntopics: [sample]\nsources:\n  - https://example.invalid/lone\nopened_by: source-checker (Q-301, 2026-12-10)\nnote: "A sample."\n---\n' } },
  { at: T(50), who: 'chief-of-staff', message: `Another push${S}`, files: { 'docs/b.md': 'b\n' } },
  { at: T(41), who: 'builder', branch: 'build/builder/m', from: 'base', id: 'mt', message: `Build it${S}`, files: { 'src/m.txt': 'a\n' } }, { at: T(40), who: 'orchestrator', id: 'm', merge: 'mt', message: `Merge pull request #900 from shumpmaster/build/builder/m\n\nThe merged one${S}`, files: {} }]);
const pulls = (r, n) => [...madeUp(n, { from: T(800), to: T(60), first: 1, tip: r.of.base, ms: 'M1' }), { number: 900, title: 'The merged one', body: 'A sample.\n\nMilestone: M1\n', branch: 'build/builder/m', tip: r.of.mt, opened: T(41), updated: T(40), merged: T(40), merge: r.of.m, message: 'The merged one', files: ['src/m.txt'] }];
const phone = () => ({ store: storage(), base: database() });
const greyed = (d) => d.all((e) => /\breading\b/.test(e.className || '')).length > 0;
const steps = async (d) => { await d.unfold(); return d.rows().map((e) => `${e.attrs['data-row']} ${e.attrs['data-event']}`).sort(); };
const numbers = (l) => l.filter((x) => /\/pull request\/(?!900$)\d+$/.test(x)).length;
const calm = async (d, most = 240000) => { for (let i = 0; i * 5000 < most && greyed(d); i += 1) await d.pass(5000); assert.ok(!greyed(d), 'the setting: the grey never went'); };
const marks = (d, r) => { const b = d.by('data-k', `tl-project-${OWNER}/${r}`)[0]; const svg = b && findAll(b, (e) => e.tag === 'svg' && /\bnow$/.test(words(e)))[0]; return svg ? findAll(svg, (e) => e.tag === 'circle').length : null; };
const bell = (d) => { const b = d.by('data-k', 'tl-bell')[0]; return b ? b.attrs['aria-label'] || words(b) : null; };
// What is drawn right now, compared with the whole list. A phone holds that list, so what it draws of it is all of it, grey
// or not; before anything is drawn the page says it is being read.
const wrong = (now, whole) => { const w = new Set(whole); const n = new Set(now); return { lost: whole.filter((x) => !n.has(x)).slice(0, 5), new: now.filter((x) => !w.has(x)).slice(0, 5) }; };
const RIGHT = { lost: [], new: [] };

for (const [name, n, what] of [[SD, 330, 'with 330 pull requests, 30 beyond the newest 300'], [PO, 24, 'whose closed pull requests come only from its list']])
  test(`AC6, S-027 AC2: a project ${what}: its page left for home and opened again, then the desk opened from what the phone kept: every step and number stands`, { timeout: 600000 }, async () => {
    const r = sample(name); const l = pulls(r, n); const own = phone(); own.store.setItem('desk-tl-last-look-v2', JSON.stringify({ [`${OWNER}/${name}`]: iso(T(400)) })); const lay = await listOf(name, r, l); const samples = { [SD]: serviceDesk({ waits: false }), [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio(), [name]: r }; // home draws no strip while another project is unread
    let gate = null; let polls = 0; const hold = async (c, p) => { const of = String((c.body || c.query).project || '').split('/').pop(); if (!gate || of !== name || (c.path === '/api/poll' && polls-- > 0)) return null; await p.hold(gate); return null; }; // back on the page with GitHub's answers still out: what it draws is the phone's own
    const home = await openDesk({ samples, before: lay }); await home.pass(60000); const strip = marks(home, name); assert.ok(strip > 1, `the setting: a new phone's strip has ${strip} marks`);
    let d = await openDesk({ samples, hash: PROJECT(name), ...own, before: lay, onCall: hold }); await d.pass(60000); await calm(d); const whole = await steps(d); assert.equal(numbers(whole), n, 'the setting: every pull request has its row'); const rings = bell(d); assert.match(rings || '', /\d/, 'the setting: the bell counts something');
    const errs = []; const look = async (when) => { const x = await steps(d); const w = wrong(x, whole); if (x.length || !greyed(d)) if (w.lost.length || w.new.length) errs.push(`${when}: ${x.length} steps for ${whole.length}, ${greyed(d) ? 'grey' : 'NOT GREY'}; lost ${w.lost.join(', ')}; new ${w.new.join(', ')}`); };
    for (const ms of [0, 70000]) { await d.go('#/t/'); await d.pass(ms); const m = marks(d, name); if (m !== strip) errs.push(`home's strip ${ms / 1000} s after leaving: ${m} marks, not ${strip}`); if (bell(d) !== rings) errs.push(`the bell ${ms / 1000} s after leaving: "${bell(d)}", not "${rings}"`); let open; gate = new Promise((k) => { open = k; }); await d.go(PROJECT(name)); await look(`back on the page after ${ms / 1000} s, nothing new read`); gate = null; open(); await d.pass(70000); await look('a minute later'); }
    await d.go('#/t/'); await d.pass(70000); let open; gate = new Promise((k) => { open = k; }); polls = 1; /* it draws nothing kept till it has seen main once */ d = await openDesk({ samples, hash: PROJECT(name), ...own, at: NOW + 20 * MIN, before: lay, onCall: hold }); await d.pass(3000); assert.ok(d.rows().length, 'the setting: the phone kept no list'); await look('opened again, nothing new read: what the phone kept'); gate = null; open(); await d.pass(60000); await calm(d); await look('that opening, checked');
    assert.deepEqual(errs, []);
  });

// #2 is closed and gets a new name; #3 is open and is closed. Nothing on main moves.
const changed = (at) => (gh) => { const p = every(gh, SD); const a = p.find((x) => x.number === 2); a.title = 'Renamed while main stood still'; a.updated_at = iso(at); const b = p.find((x) => x.number === 3); assert.equal(b.state, 'open', 'the setting'); const x = gh.p[SD]; x.pulls.splice(x.pulls.indexOf(b), 1); b.state = 'closed'; b.closed_at = b.updated_at = iso(at); x.older.push(b); };
const told = async (d) => { const errs = []; const a = await d.see(SD, 'pull request/2'); if (!a || !a.open.includes('Renamed while main stood still')) errs.push(`#2 still reads: ${a ? a.open.slice(0, 160) : 'no row'}`); const b = await d.see(SD, 'pull request/3'); if (!b || /\bopen\b|Waiting/i.test(b.open.replace(/reopened/g, ''))) errs.push(`#3 still reads: ${b ? b.open.slice(0, 160) : 'no row'}`); return errs; };
const still = () => { const r = sample(SD); const l = pulls(r, 20); l[2] = { ...l[2], closed: undefined, updated: l[2].opened }; return { r, l }; };
test('AC6: a pull request renamed, and one closed, while main stands still: a later opening doesn\'t lose its grey until the list says so', { timeout: 300000 }, async () => {
  const { r, l } = still(); const own = phone(); const lay = await listOf(SD, r, l); let d = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), ...own, before: lay }); await d.pass(60000); await calm(d); const was = await told(d); assert.equal(was.length, 2, 'the setting: both as they were');
  for (const h of [2, 96]) { const mine = { store: storage(), base: database() }; for (const [k, v] of own.store.m) mine.store.m.set(k, v); for (const [k, v] of structuredClone(own.base.dbs)) mine.base.dbs.set(k, v); d = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), ...mine, at: NOW + h * HOUR, before: (gh) => { lay(gh); changed(NOW + HOUR)(gh); } }); await calm(d); assert.deepEqual(await told(d), [], `opened ${h} hours later, no longer grey`); }
});
test('AC6: the same on a page left open: within a day of the change the list says so', { timeout: 900000 }, async () => {
  const { r, l } = still(); const d = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), before: await listOf(SD, r, l) }); await d.pass(60000); await calm(d); await d.leap(HOUR); changed(NOW + HOUR)(d.gh); await d.leap(24.5 * HOUR); assert.deepEqual(await told(d), []);
});
test('J2: a list of version 2 the desk before this one kept, then this desk again: every step a new phone has is there, the branches\' commits and the facts among them', { timeout: 600000 }, async () => {
  const r = sample(SD); const l = pulls(r, 6); const lay = await listOf(SD, r, l); const samples = { [SD]: r }; const parts = async (d) => [...await steps(d), ...((await d.see(SD, 'branch/build/builder/open')) || { open: 'no branch' }).open.match(/(One|Two) step on the open branch|no branch/g) || ['no commit in the branch']];
  const fresh = await openDesk({ samples, hash: PROJECT(SD), at: NOW + 3 * HOUR, before: lay }); await fresh.pass(60000); await calm(fresh); const whole = await parts(fresh); assert.equal(numbers(whole), 6, 'the setting');
  for (const first of ['this desk', 'the desk before']) {
    const own = phone(); if (first === 'this desk') { const a = await openDesk({ samples, hash: PROJECT(SD), ...own, before: lay }); await a.pass(60000); await calm(a); await a.go('#/t/'); await a.pass(20000); }
    close(); const v = await setWith(SD, r, l); const was = old(own, { dir: r.dir, name: SD, hash: PROJECT(SD), at: NOW + HOUR, ms: 400000, plain: l, set: first === 'this desk' ? v : null }); assert.ok(was.rows.length > 5, `the setting: the desk before showed ${was.rows.length} rows: ${was.text}`);
    const d = await openDesk({ samples, hash: PROJECT(SD), ...own, at: NOW + 3 * HOUR, before: lay }); await calm(d); await d.pass(60000); await calm(d); assert.deepEqual(wrong(await parts(d), whole), RIGHT, `kept first by ${first}`);
  }
});
