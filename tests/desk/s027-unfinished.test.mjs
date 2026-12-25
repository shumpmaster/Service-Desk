// A device that kept a read an earlier preview never finished (spec S-027, AC4, AC5): its commits, branches and files are
// all there, few of its files' histories are, and a list was built from that all the same. Such a read is no list the
// device may use: the ready-made one is asked for as on a new device, and the read goes on only where none is to be had.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW, OLD, Q2_BLOB, STOP_BLOB, at, before, github, merged, opening, phoneOf } from './s027-opening.mjs';
import { READY_VERSION } from '../../src/lib/ready.js';
import { pageStoreName } from '../../src/lib/scheduler.js';
import { SD } from './helpers.mjs';
import { centreY } from '../../src/lib/tl-map.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const NAME = pageStoreName(SD.name);
const NONE = () => ({ none: true });
const answersAll = () => ({ pulls: 'answers' });

/** The phone after a whole read of its own, with no ready-made list. */
async function wholePhone() {
  const phone = phoneOf();
  const o = await opening(at - 7_200_000, github(OLD, before, answersAll()), phone, null, NONE);
  assert.equal((await o.look(600)).grey, false, 'the read ends');
  await o.stop();
  return phone;
}
/** The phone as 9eb18f03 leaves it, closed part-way and opened once more: `held` of its files' histories read, the list built from them. */
async function unfinishedPhone(held = 2) {
  const phone = await wholePhone();
  const k = structuredClone(phone.pages.load(NAME));
  const paths = Object.keys(k.adding).sort().slice(0, held);
  const events = k.built.value.events.map((e) => (e.kind === 'commit' || e.kind === 'merge' ? e : { ...e, occurred_at: 'not recorded', recorded_at: 'not recorded' }));
  phone.pages.save(NAME, { ...k, keptAt: null, adding: Object.fromEntries(paths.map((p) => [p, k.adding[p]])), changes: {}, readAt: {},
    texts: Object.fromEntries(paths.map((p) => [k.files[p], k.texts[k.files[p]]])), built: { ...k.built, value: { ...k.built.value, events } } });
  return { phone, paths, rest: Object.keys(k.adding).sort()[held], files: Object.keys(k.files).length };
}
const historyAsks = (gh) => {
  const asked = [];
  const f = gh.f;
  gh.f = (u, i) => { const p = new URL(String(u)).searchParams.get('path'); if (p && /\/commits$/.test(new URL(String(u)).pathname)) asked.push(p); return f(u, i); };
  return asked;
};
/** What an opening asked of /api/ready, each part answered by `say(part, n)` or, where that gives nothing, from the set. */
const asks = (say = () => null) => { const parts = []; return { parts, answer: (part) => { parts.push(part); return say(part, parts.length); } }; };

test('S-027 AC4: a read never finished is no list the device may use: the ready-made one is asked for at once, and none of the half-read rows is drawn while it comes', async () => {
  const { phone } = await unfinishedPhone();
  let land;
  const q = asks();
  const o = await opening(at, github(NEW, merged, answersAll()), phone, new Promise((r) => { land = () => r(null); }), q.answer);
  const v = await o.look(1);
  assert.deepEqual(q.parts, ['list'], 'asked for at once');
  assert.deepEqual(v.rows, [], 'no half-read row');
  assert.match(v.text, /Checking /);
  land();
  const w = await o.look(5);
  assert.deepEqual([w.grey, w.pull, w.rows.length > 0], [false, true, true]);
  await o.stop();
});

test('S-027 AC4: the ready-made list takes the unfinished read\'s place whole, on the screen and on the device', async () => {
  const fresh = phoneOf();
  const a = await opening(at, github(NEW, merged, answersAll()), fresh);
  const want = await a.look(5);
  await a.stop();
  const { phone } = await unfinishedPhone();
  const b = await opening(at, github(NEW, merged, answersAll()), phone);
  const got = await b.look(5);
  await b.stop();
  assert.deepEqual(got.rows, want.rows);
  const [x, y] = [fresh, phone].map((p) => p.pages.load(NAME));
  assert.equal(y.set.commit, OLD);
  assert.deepEqual(y.adding, x.adding);
  assert.deepEqual(y.built.value.events, x.built.value.events);
  assert.deepEqual(Object.keys(y.texts).sort(), Object.keys(x.texts).sort());
  const q = asks();
  const c = await opening(at + 600_000, github(NEW, merged, answersAll()), phone, null, q.answer);
  assert.equal((await c.look(5)).grey, false);
  assert.deepEqual(q.parts, [], 'a whole list held: nothing is asked for');
  await c.stop();
});

const LATE = { failed: true, retryAfter: null };
for (const [what, say, seconds] of [['none is to be had', NONE, 600], ['none comes in 30 seconds', () => LATE, 700], ['every one is refused', (part) => ({ ok: true, bytes: new Uint8Array(3), named: { project: SD.repo, version: READY_VERSION, part, commit: 'ab'.repeat(20), run: '7', made_at: '2026-10-06T09:00:00Z', sha256: '00' } }), 700]]) {
  test(`S-027 AC5: ${what}: the device's own read goes on from where it stood, and its rows come when it is whole`, async () => {
    const { phone, paths } = await unfinishedPhone(3);
    const gh = github(NEW, merged, answersAll());
    const asked = historyAsks(gh);
    const o = await opening(at, gh, phone, null, say);
    const v = await o.look(seconds);
    assert.deepEqual([v.grey, v.pull], [false, true]);
    assert.ok(asked.length > 0);
    assert.deepEqual(asked.filter((p) => paths.includes(p)), [], 'a history read before is not read again');
    await o.stop();
    assert.ok(Number.isFinite(phone.pages.load(NAME).keptAt), 'kept as a whole one');
  });
}

test('S-027 AC5, AC9: the set withdrawn once its list is drawn: its rows go, and the device\'s own read goes on from where it stood, kept again', async () => {
  const { phone, paths, rest } = await unfinishedPhone(3);
  const say = { pulls: 'answers', hold: encodeURIComponent(rest) }; // one history the device had not read stays out
  const gh = github(NEW, merged, say);
  const asked = historyAsks(gh);
  // main's stop record, which names the set, answers only once the set's list is drawn
  let read;
  const drawn = new Promise((r) => { read = r; });
  const f = gh.f;
  gh.f = async (u, i) => {
    if (!String(u).endsWith(`/git/blobs/${STOP_BLOB}`)) return f(u, i);
    await drawn;
    return new Response(JSON.stringify({ stopped: [], withdrawn: [{ project: SD.repo, version: READY_VERSION, commit: OLD }] }));
  };
  const q = asks((part, n) => (n > 2 ? NONE() : null));
  const o = await opening(at, gh, phone, null, q.answer);
  const v = await o.look(1);
  assert.deepEqual([q.parts, v.rows.length > 0, v.grey], [['list', 'reads'], true, true]);
  read();
  assert.deepEqual((await o.look(0)).rows, []);
  const k = phone.pages.load(NAME);
  assert.deepEqual([k.set, paths.every((p) => k.adding[p])], [undefined, true], 'the read it had is on the device again');
  say.hold = null;
  gh.free();
  assert.equal((await o.look(700)).grey, false);
  assert.deepEqual(asked.filter((p) => paths.includes(p)), []);
  await o.stop();
});

test('S-027 AC4: an older page still open keeps its unfinished read over the ready-made one: the next opening asks for the set again, and nothing of the two is mixed', async () => {
  const { phone } = await unfinishedPhone();
  const old = structuredClone(phone.pages.load(NAME));
  const a = await opening(at, github(NEW, merged, answersAll()), phone);
  const want = await a.look(5);
  await a.stop();
  phone.pages.save(NAME, old);
  const q = asks();
  const b = await opening(at + 600_000, github(NEW, merged, answersAll()), phone, null, q.answer);
  const got = await b.look(5);
  assert.deepEqual([q.parts, got.grey, got.rows], [['list', 'reads'], false, want.rows]);
  await b.stop();
});

test('S-027 AC4: a read finished only now and kept before the next check of GitHub is a whole one at the next opening, however much is newer by then', async () => {
  const { phone } = await unfinishedPhone();
  const o = await opening(at - 3_600_000, github(OLD, before, answersAll()), phone, null, () => LATE);
  assert.equal((await o.look(40)).grey, false, 'whole between two checks: its reading began at 30 seconds');
  await o.stop();
  assert.ok(Number.isFinite(phone.pages.load(NAME).keptAt), 'kept with a time');
  const q = asks();
  const b = await opening(at, github(NEW, merged, { pulls: 'answers', hold: encodeURIComponent('research/Q-002.md') }), phone, null, q.answer);
  assert.ok((await b.look(5)).rows.length > 0);
  assert.deepEqual(q.parts, []);
  await b.stop();
});

/** GitHub that never gives some files: their histories, and their texts, answered with an error each time. */
const without = (gh, paths, blobs = []) => {
  const f = gh.f;
  gh.f = (u, i) => (paths.includes(new URL(String(u)).searchParams.get('path')) || blobs.some((b) => String(u).endsWith(`/git/blobs/${b}`)) ? Promise.resolve(new Response('{}', { status: 502 })) : f(u, i));
  return gh;
};
const undated = (o) => o.events().filter((e) => e.occurred_at === 'not recorded' && e.recorded_at === 'not recorded').length;
/** The phone after a whole read of its own in which GitHub never gave most files' histories. */
async function gaveUpPhone() {
  const k = (await wholePhone()).pages.load(NAME);
  const phone = phoneOf();
  const o = await opening(at - 7_200_000, without(github(OLD, before, answersAll()), Object.keys(k.adding).sort().slice(2)), phone, null, NONE);
  for (let n = 0; n < 40 && !undated(o); n++) await o.look(60);
  assert.ok(undated(o) > 0, 'rows without their times');
  assert.equal((await o.look(60)).grey, false, 'whole, as far as GitHub gives it');
  await o.stop();
  assert.ok(Number.isFinite(phone.pages.load(NAME).keptAt));
  return phone;
}
for (const which of ['this desk', '9eb18f03, which kept no word of it']) {
  test(`S-027 AC4: a read that gave up on some files, kept by ${which}, is no whole one: the set is asked for, and no row without its time is drawn`, async () => {
    const phone = await gaveUpPhone();
    if (which !== 'this desk') { const { short, ...k } = phone.pages.load(NAME); phone.pages.save(NAME, k); }
    let land;
    const q = asks();
    const o = await opening(at, github(NEW, merged, answersAll()), phone, new Promise((r) => { land = () => r(null); }), q.answer);
    assert.deepEqual([(await o.look(1)).rows, q.parts], [[], ['list']]);
    land();
    const v = await o.look(5);
    assert.deepEqual([v.grey, v.rows.length > 0, undated(o)], [false, true, 0]);
    await o.stop();
  });
}

test('S-025 AC4, S-027 AC4: a list read whole in this opening stays drawn while a newer commit is read, though it gave up on some files; the next opening does not draw it while the set comes', async () => {
  const held = Object.keys((await wholePhone()).pages.load(NAME).adding).sort().slice(2);
  const phone = phoneOf();
  const gh = without(github(OLD, before, answersAll()), held);
  const o = await opening(at, gh, phone, null, NONE);
  for (let n = 0; n < 40 && !undated(o); n++) await o.look(60);
  const was = await o.look(60);
  assert.deepEqual([was.grey, was.rows.length > 0, undated(o) > 0], [false, true, true], 'whole, as far as GitHub gives it');
  const ids = o.events().map((e) => e.id);
  // main moves on, and what the new commits brought is asked for and not had yet
  const say = { pulls: 'answers', hold: '' };
  const newer = without(github(NEW, merged, say), [...held, 'research/Q-002.md'], [Q2_BLOB]);
  const f = newer.f;
  let stuck = true;
  gh.f = (u, i) => (stuck && String(u).includes('/compare/') ? Promise.resolve(new Response('{}', { status: 502 })) : f(u, i));
  for (let n = 0; n < 6; n++) {
    const v = await o.look(30);
    const now = new Set(o.events().map((e) => e.id));
    assert.deepEqual([v.rows.length > 0, ids.filter((x) => !now.has(x))], [true, []], `${(n + 1) * 30} seconds on`);
  }
  assert.equal((await o.look(0)).grey, true, 'the desk is checking');
  stuck = false;
  await o.stop();
  const q = asks();
  let land;
  const b = await opening(at + 3_600_000, github(NEW, merged, answersAll()), phone, new Promise((r) => { land = () => r(null); }), q.answer);
  assert.deepEqual([(await b.look(1)).rows, q.parts], [[], ['list']], 'the next opening');
  land();
  const w = await b.look(5);
  assert.deepEqual([w.grey, w.rows.length > 0, undated(b)], [false, true, 0]);
  await b.stop();
});

test('S-025 AC4: a read that gave up on some files, and no set to be had: it is drawn all the same, as soon as that is known', async () => {
  const phone = await gaveUpPhone();
  const o = await opening(at, github(OLD, before, { pulls: 'answers', hold: 'path=' }), phone, null, NONE);
  assert.ok((await o.look(1)).rows.length > 0);
  await o.stop();
});

test('S-027 AC4: with no connection a whole list that gave up on some files is drawn, not yet confirmed, and the set takes its place once there is one; a read never finished is not drawn', async () => {
  const phone = await gaveUpPhone();
  const q = asks();
  const o = await opening(at, github(NEW, merged, answersAll()), phone, null, q.answer, { on: false });
  const v = await o.look(120);
  assert.deepEqual([v.grey, v.rows.length > 0], [true, true]);
  o.online(true);
  // the clock is held back while the set comes: with a minute gone at once, a busy machine would have the 30 seconds pass
  // first, and the device's own reading of so small a project end before it
  const until = async (seen, step, most) => { for (let n = 0; n < most && !(await seen()); n++) await o.look(step); };
  await until(() => q.parts.length > 0, 1, 70);
  await until(() => q.parts.length > 1, 0.01, 1000);
  await until(async () => !(await o.look(0)).grey, 1, 70);
  assert.deepEqual(q.parts, ['list', 'reads']);
  const w = await o.look(0);
  assert.deepEqual([w.grey, w.pull, undated(o)], [false, true, 0]);
  await o.stop();
  assert.ok(phone.pages.load(NAME).set);
  const { phone: half } = await unfinishedPhone();
  const b = await opening(at, github(NEW, merged, answersAll()), half, null, null, { on: false });
  assert.deepEqual((await b.look(120)).rows, []);
  await b.stop();
});

test('S-025 AC4, S-027 AC2: such a list, once drawn, stays through every drop and return of the connection until the set takes its place in one draw, and the row being read holds', async () => {
  // a commit with a row of its own in the whole list too: one that added a record gives its place to the record's row there
  const all = await opening(at, github(NEW, merged, answersAll()), phoneOf());
  await all.look(5);
  const own = new Set(all.events().filter((e) => e.kind === 'commit' && !e.rolls_into).map((e) => e.id));
  await all.stop();
  const phone = await gaveUpPhone();
  let land;
  const o = await opening(at, github(NEW, merged, answersAll()), phone, new Promise((r) => { land = () => r(null); }), null, { on: false });
  await o.look(5);
  const dom = installDom('#/t/');
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?flap=${Date.now()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const page = addressOf(place('project', { project: SD.repo }));
    dom.location.hash = page;
    const draw = () => {
      const { node } = tl.view(page, o.world());
      const old = dom.document.querySelector('section.tl');
      if (old) {
        // as sandbox.js's morph does: a part drawn the same under the same name (`data-sig`) keeps its element on the screen
        for (const part of node.querySelectorAll('[data-sig]')) { const kept = part._from && old.querySelector(`[data-sig="${part.getAttribute('data-sig')}"]`); if (kept) part.replaceWith(kept); }
        old.replaceWith(node);
      } else dom.document.body.append(node);
      tl.restorePlace(page);
    };
    const rows = () => [...dom.document.querySelectorAll('.tl-list [data-event]')];
    const y = () => centreY(dom.window, dom.document);
    const pointer = () => { const el = rows().find((x) => { const b = x.getBoundingClientRect(); return b.top <= y() && b.bottom >= y(); }); return el && [el.getAttribute('data-event'), Math.round(el.getBoundingClientRect().top - y())]; };
    const scroll = (by) => { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY += by; dom.window.dispatch('scroll'); };
    draw();
    const commits = rows().filter((x) => own.has(x.getAttribute('data-event')));
    scroll(0);
    scroll(Math.round(commits[commits.length - 2].getBoundingClientRect().top + 13 - y()));
    const was = pointer();
    const n = rows().length;
    assert.ok(was && n > 0);
    for (const on of [true, false, true, false, true]) {
      o.online(on);
      draw();
      assert.deepEqual([rows().length, pointer()], [n, was], `the connection ${on ? 'back' : 'gone'}`);
      await o.look(3);
      draw();
      assert.deepEqual([rows().length, pointer()], [n, was], `3 seconds on, the connection ${on ? 'back' : 'gone'}`);
    }
    land();
    await o.look(20);
    draw();
    assert.deepEqual([undated(o), pointer()], [0, was], 'the set in its place');
  } finally {
    dom.restore();
  }
  await o.stop();
  assert.ok(phone.pages.load(NAME).set);
});

test('S-027 AC4: one newer file GitHub never gives, joined onto a list from a set: every later opening draws that list at once and asks for no set', async () => {
  const phone = phoneOf();
  const bad = () => without(github(NEW, merged, answersAll()), ['research/Q-002.md'], [Q2_BLOB]);
  const a = await opening(at, bad(), phone);
  for (let n = 0; n < 40 && (await a.look(60)).grey; n++);
  await a.stop();
  assert.ok(phone.pages.load(NAME).set);
  for (const n of [1, 2, 3]) {
    const q = asks();
    const o = await opening(at + n * 3_600_000, bad(), phone, null, q.answer);
    assert.ok((await o.look(0)).rows.length > 0, `opening ${n}`);
    await o.look(900);
    assert.deepEqual(q.parts, [], `opening ${n}`);
    await o.stop();
  }
});

test('S-025 AC4: a whole list with newer records still to read is a list all the same: it is drawn at once and no set is asked for', async () => {
  const phone = await wholePhone();
  const q = asks();
  const o = await opening(at, github(NEW, merged, { pulls: 'answers', hold: encodeURIComponent('research/Q-002.md') }), phone, null, q.answer);
  assert.ok((await o.look(5)).rows.length > 0);
  await o.stop();
  const b = await opening(at + 600_000, github(NEW, merged, answersAll()), phone, null, q.answer);
  assert.ok((await b.look(0)).rows.length > 0);
  assert.deepEqual(q.parts, []);
  await b.stop();
});

test('the fixture is the store 9eb18f03 leaves: commits, branches and files whole, most histories unread, a list built', async () => {
  const { phone, files } = await unfinishedPhone();
  const k = phone.pages.load(NAME);
  assert.deepEqual([k.v, k.keptAt, k.list.done, Array.isArray(k.branches.list), Boolean(k.built), Object.keys(k.adding).length], [4, null, true, true, true, 2]);
  assert.ok(files > 4);
});

test('S-027 AC2: a list this opening read by itself stays on the screen while a later commit\'s records are read', async () => {
  const say = { pulls: 'answers', hold: encodeURIComponent('research/Q-002.md') };
  const [a, b] = [github(OLD, before, answersAll()), github(NEW, merged, say)];
  let gh = a;
  const o = await opening(at, { f: (u, i) => gh.f(u, i) }, phoneOf(), null, NONE);
  const whole = await o.look(600);
  assert.equal(whole.grey, false);
  const had = o.events().map((e) => e.id);
  assert.ok(had.length > 0);
  gh = b;
  for (let k = 0; k < 40 && !say.held; k++) {
    await o.look(5);
    assert.ok(had.every((id) => o.events().some((e) => e.id === id)), `${k * 5} s on, a row of the list is gone`);
  }
  assert.ok(say.held, 'the setting: the later commit\'s records were being read');
  b.free();
  await o.stop();
});

test('S-027 AC4: with no list built yet, none is built from a read whose records are only part in; one built stays', async () => {
  const o = await opening(at, github(NEW, merged, answersAll()), phoneOf(), null, NONE);
  assert.equal((await o.look(600)).grey, false);
  // the pull requests answered only after a new commit had come: whole once, drawable, and no list built meanwhile
  const drawn = (over) => o.world((pr) => ({ ...pr, built: null, ...over })).pages[SD.repo].events;
  assert.ok(drawn({}).length > 0, 'the setting: a whole read is built');
  assert.equal(drawn({ done: false, whole: false }), null);
  assert.ok(drawn({ done: false, whole: true }).length > 0, 'whole, not confirmed yet in this opening: built');
  assert.ok(o.world((pr) => ({ ...pr, done: false, whole: false })).pages[SD.repo].events.length > 0, 'the list built with it stays');
  await o.stop();
});
