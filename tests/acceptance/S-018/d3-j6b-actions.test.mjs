// join-test: S-018/J6
// J6 — an action button -> the page where the owner finishes it (specs/S-018.md line 423), the two cases
// d3-j6-actions.test.mjs does not hold (brief P-005-S-018-check-author-3b.md, item 3), with AC21 (line 185).
// Kind `action-page` (d3-README.md) with two result fields these buttons need: `reads`, the projects the
// button reads again now, and `offered`, the button the sheet offers for the target. Real-on-real
// (cases/d3-j6b): Service-Desk, and the event of commit 04b722ec, an Orchestrator run's commit whose
// `Agent-Session:` trailer names the headless run gha-43445775558-1. J6's third awkward case, a run past 30
// days unapproved, has no real record on the four projects; its case is an altered copy in cases/d3-j6
// (S018-D3-J6-approve-past-30-days, d3-README.md open point d3-15).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, sameProject } from './d3-lib.mjs';

const cases = loadCases('d3-j6b');
const show = (x) => JSON.stringify(x);
const host = (u) => { try { return new URL(u).hostname; } catch { return null; } };

for (const { file, data } of cases) {
  test(`J6 ${data.case}: ${data.button}`, () => {
    const r = runD3(data);
    const x = data.expect;
    const errs = [];
    for (const f of ['opens', 'copy', 'says']) if (!(f in r) || !(r[f] === null || typeof r[f] === 'string')) errs.push(`result.${f} is not a string or null (d3-README.md, kind action-page)`);
    if (x.nothing && (r.opens !== null || r.copy !== null)) errs.push(`${data.button} opens ${show(r.opens)} / copies ${show(r.copy)}; it opens no page`);
    if (x.reads) {
      if (!Array.isArray(r.reads)) errs.push('result.reads is not a list of the projects read again (d3-README.md)');
      else for (const p of x.reads) if (!r.reads.some((q) => sameProject(q, p))) errs.push(`Try again does not read ${p} again now (AC21: "Try again reads that project again now"): reads ${show(r.reads)}`);
    }
    if (x.offered) {
      if (r.offered !== x.offered) errs.push(`the sheet offers ${show(r.offered)}, not ${show(x.offered)} (J6: "a session with no Claude link recorded (a headless run) offers Run in place of Open in Claude")`);
      const h = host(r.opens);
      if (h === 'claude.ai' || String(h).endsWith('.claude.ai')) errs.push(`it opens Claude (${r.opens}) for a session with no Claude link`);
      if (r.opens !== null && !(String(r.opens) === x.run_page || String(r.opens).startsWith(x.run_page + '/') || String(r.opens).startsWith(x.run_page + '?') || String(r.opens).startsWith(x.run_page + '#'))) errs.push(`Run opens ${show(r.opens)}, not the run's page ${x.run_page}`);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}
