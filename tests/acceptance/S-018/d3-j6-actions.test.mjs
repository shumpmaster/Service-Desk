// join-test: S-018/J6
// J6 — an action button -> the page where the owner finishes it (specs/S-018.md line 423; D3), with
// AC21 (line 185), AC24 (line 188) and AC22's device lanes (line 186).
// The adapter's kind `action-page` (d3-README.md) is handed a button and its target and returns the page
// it opens (`opens`), the text it copies (`copy`) and what it says (`says`); kind `notice-open` resolves a
// notice's open_key on a read's records; kind `action-lanes` gives the device's Waiting on you, Sent and
// Kicked back lanes and Answered. Every run refuses the network (d3-trap.mjs): the desk writes nothing to
// any repository (AC21). Real-on-real: real questions, cards, a pull request, a run, sessions and handovers
// (cases/d3-j6, each naming its source), and the J4 cases' records.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, waitingOf, clone, sameProject } from './d3-lib.mjs';

const cases = loadCases('d3-j6');
const show = (x) => JSON.stringify(x);

function result(data) {
  const r = runD3(data);
  for (const f of ['opens', 'copy', 'says']) if (!(f in r) || !(r[f] === null || typeof r[f] === 'string')) throw new Error(`case ${data.case}: result.${f} is not a string or null (d3-README.md, kind action-page)`);
  return r;
}
// GitHub's new-file page: https://github.com/<owner>/<repo>/new/<branch>[/<dir>]?filename=<path>[&value=<text>]
function newFile(url, project) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const pre = `/${project}/new/`;
  if (u.origin !== 'https://github.com' || !u.pathname.startsWith(pre)) return null;
  const rest = decodeURIComponent(u.pathname.slice(pre.length)).split('/').slice(1).join('/');
  const fn = u.searchParams.get('filename') || '';
  return { file: [rest, fn].filter(Boolean).join('/'), value: u.searchParams.get('value') };
}
// The handover's start prompt (Words used throughout): the text under `## Start prompt for the next session`
// up to the next heading of the same level or the file's end; with no such heading, the whole file.
function startPrompt(text) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => /^## Start prompt for the next session\s*$/.test(l));
  if (i < 0) return text;
  let j = lines.findIndex((l, k) => k > i && /^## /.test(l));
  if (j < 0) j = lines.length;
  return lines.slice(i + 1, j).join('\n');
}
const squash = (s) => String(s).replace(/\s+/g, ' ').trim();

for (const { file, data } of cases) {
  test(`J6 ${data.case}: ${data.button}`, () => {
    const r = result(data);
    const x = data.expect;
    const errs = [];
    if (x.new_file) {
      const nf = r.opens && newFile(r.opens, data.project);
      if (!nf) errs.push(`opens ${show(r.opens)} is not GitHub's new-file page in ${data.project}`);
      else {
        if (nf.file !== x.new_file) errs.push(`the new-file page names ${show(nf.file)}, not ${x.new_file}`);
        const filled = nf.value !== null && nf.value !== '';
        if (x.fallback_required && filled) errs.push('an answer too long for a link is filled into the link; J6: it uses the copy fallback');
        if (filled) {
          for (const h of x.holds || []) if (!nf.value.includes(h)) errs.push(`the filled answer does not hold ${show(h)}: ${show(nf.value.slice(0, 200))}`);
          for (const h of x.lacks || []) if (nf.value.includes(h)) errs.push(`the filled answer holds ${show(h)}`);
        } else {
          if (!r.copy) errs.push('the page is not filled in and nothing is offered to copy (J6: "with the copy-the-answer fallback")');
          for (const h of x.holds || []) if (r.copy && !r.copy.includes(h)) errs.push(`the copied answer does not hold ${show(h)}`);
          for (const h of x.lacks || []) if (r.copy && r.copy.includes(h)) errs.push(`the copied answer holds ${show(h)}`);
          if (x.copy_holds && !(r.copy && squash(r.copy).includes(squash(x.copy_holds)))) errs.push('the copied answer is not the owner\'s words as written');
        }
      }
    }
    if (x.opens && r.opens !== x.opens) errs.push(`opens ${show(r.opens)}, not ${x.opens}`);
    for (const h of x.says_has || []) if (!(typeof r.says === 'string' && r.says.toLowerCase().includes(h.toLowerCase()))) errs.push(`the sheet says ${show(r.says)}, which does not say "${h}" (J6: shown \`failed\` with that reason)`);
    if (x.nothing) {
      if (r.opens !== null || r.copy !== null) errs.push(`${data.button} opens ${show(r.opens)} / copies ${show(r.copy)}; J6: "no page; the sheet closes"`);
    }
    if (x.cannot_yet) {
      if (r.opens !== null) errs.push(`with no batch 1 record for T31 there is no page, but it opens ${show(r.opens)}`);
      if (!r.says) errs.push('it does not say it cannot be recorded yet');
    }
    if (x.opens_has) {
      let host = null;
      try { host = new URL(r.opens).hostname; } catch { /* not a URL */ }
      if (!r.opens || !decodeURIComponent(r.opens).includes(x.opens_has) || !(host === x.opens_host || String(host).endsWith('.' + x.opens_host))) errs.push(`opens ${show(r.opens)}, not a ${x.opens_host} page naming ${x.opens_has}`);
    }
    if (x.start_prompt_from_heading || x.start_prompt_whole) {
      const text = data.files[data.target.handover];
      const want = startPrompt(text);
      if (x.start_prompt_from_heading && want === text) errs.push('the case\'s handover has no start-prompt heading (case fault)');
      let host = null;
      try { host = new URL(r.opens).hostname; } catch { /* not a URL */ }
      if (!(host === 'claude.ai' || String(host).endsWith('.claude.ai'))) errs.push(`opens ${show(r.opens)}, not Claude`);
      const inLink = r.opens && [...new URL(r.opens).searchParams.values()].some((v) => squash(v) === squash(want));
      const copied = r.copy !== null && squash(r.copy) === squash(want);
      if (!inLink && !copied) errs.push('neither the link\'s first message nor the copied text is the handover\'s start prompt (Words used throughout; AC21; the owner\'s ruling 5A)');
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// AC21: the desk holds no key that can write, and writes nothing: every action ran with the network refused
// (runD3 fails a case that reaches for it). This test only makes that explicit across every button.
test('AC21: no action reaches the network or writes anywhere; each only names a page, copies or says', () => {
  for (const { data } of cases) result(data);
});

// AC24: a notice opens the desk at the step's address (J13: `#/p/<repo>/s/<kind>/<id>`), in its context; a
// step no longer waiting is said to be so.
function noticeOpen(name, from, openKey) {
  const base = caseByName('d3-j4', from);
  return runD3({ case: `S018-D3-AC24-${name}`, kind: 'notice-open', open_key: openKey, now: base.now, projects: base.projects,
    about: `open a notice on ${from}'s records`, spec: ['AC24 line 188', 'J13 line 430'] });
}
test('AC24: a notice for a waiting step opens its sheet\'s address; once the step is answered, the desk says it is no longer waiting', () => {
  const b = caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17');
  const entry = waitingOf(b).waiting.find((e) => e.id === 'P-005-stop-6');
  assert.ok(entry, 'P-005-stop-6 is on case B\'s list');
  const r1 = noticeOpen('waiting', 'S018-D3-J4-sd-2026-11-17', entry.open_key);
  const m = /^#\/p\/(.+)\/s\/([^/]+)\/([^/]+)$/.exec(String(r1.address));
  assert.ok(m, `address ${show(r1.address)} is not #/p/<repo>/s/<kind>/<id> (J13)`);
  assert.ok(sameProject(decodeURIComponent(m[1]), entry.project), `address names project ${m[1]}`);
  assert.equal(decodeURIComponent(m[2]), 'card', 'the sheet kind for a stop card');
  assert.equal(decodeURIComponent(m[3]), 'P-005-stop-6');
  assert.equal(r1.waiting, true);
  const r2 = noticeOpen('answered', 'S018-D3-J4-sd-2026-11-18-answered', entry.open_key);
  assert.equal(r2.waiting, false, 'decisions/P-005/stop-6.md is on main at 5a29e1ec');
  assert.ok(typeof r2.says === 'string' && r2.says.length > 0, 'the desk says the step is no longer waiting (AC24)');
  assert.ok(String(r2.address).endsWith('/P-005-stop-6'), 'it still opens the step, shown as done, with its record (AC24)');
});

// AC22's device lanes: Sent, being recorded; Kicked back after about 5 minutes with no record; never back to
// Waiting on you; neither lane changes the waiting list; a landed record joins Answered.
test('AC22: begun actions move to Sent, then Kicked back after about 5 minutes; the list is unchanged; a landed answer joins Answered', () => {
  const errs = [];
  for (const { file, data } of loadCases('d3-ac22')) {
    const base = caseByName('d3-j4', data.records_from);
    const c = { ...clone(data), projects: base.projects };
    const r = runD3(c);
    const ids = (l) => (Array.isArray(l) ? l.map((x) => x.id).sort() : null);
    for (const f of ['waiting_on_you', 'sent', 'kicked_back', 'answered', 'waiting']) if (!Array.isArray(r[f])) errs.push(`${file}: result.${f} is not a list (d3-README.md, kind action-lanes)`);
    if (errs.length) continue;
    const x = data.expect_lanes;
    if (show(ids(r.sent)) !== show([...x.sent].sort())) errs.push(`${file}: Sent ${show(ids(r.sent))}, not ${show(x.sent)}`);
    if (show(ids(r.kicked_back)) !== show([...x.kicked_back].sort())) errs.push(`${file}: Kicked back ${show(ids(r.kicked_back))}, not ${show(x.kicked_back)}`);
    for (const a of x.answered) if (!ids(r.answered).includes(a)) errs.push(`${file}: Answered does not hold ${a}`);
    const list = waitingOf({ ...clone(base), case: base.case }).waiting;
    if (show(ids(r.waiting)) !== show(ids(list))) errs.push(`${file}: the lanes changed the waiting list: ${show(ids(r.waiting))} vs ${show(ids(list))}`);
    const begun = data.begun.map((b) => b.id);
    const wy = ids(r.waiting_on_you);
    for (const b of begun) if (wy.includes(b)) errs.push(`${file}: ${b}, begun on this device, is still in Waiting on you`);
    const want = ids(list).filter((i) => !begun.includes(i));
    if (show(wy) !== show(want)) errs.push(`${file}: Waiting on you ${show(wy)}, not ${show(want)}`);
  }
  assert.deepEqual(errs, []);
});
