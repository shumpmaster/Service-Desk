// S-027 AC10's judge: where a jump landed, read off the screen, and whether that is the step's own place. Check author.
// Not a test file.
import { world, SD, ML, PF, OWNER, P, E, part } from './s027-world.mjs';
export { world, SD, ML, PF, OWNER, P, E, part };

export const STEPS = (w) => ['P-002-criteria-2', 'P-001-stop-1', 'question:P-001-first-question', 'question:P-001-second-question', 'status:P-003', 'question:P-001-ml-question', 'pr:701', 'Q-900-merge-by-hand', w.sd.holdId, 'deploy:9002/1'];
// `record`: its own record's name in an event's id, which a list that holds it would show.
// A step's own event, and what its row or the line about it must say. `known`: the id S-020 J1 fixes for it, so an event
// it must have; the others may have an event or none (`null`), as J1's join sheet leaves to the read.
export function own(w, id) {
  const sd = `${OWNER}/${SD}`;
  return {
    'P-002-criteria-2': { known: `${sd}/gate/queue/P-002-criteria-2.md`, names: /P-002[ -]criteria-2|Sample Build gate/ },
    'P-001-stop-1': { known: `${sd}/stop/queue/P-001-stop-1.md`, names: /P-001[ -]stop-1|Sample stop/ },
    'pr:701': { known: `${sd}/pull request/701`, names: /Sample pull request|#701/ },
    'question:P-001-first-question': { record: /P-001-first-question/, ids: /P-001-first-question/, names: /P-001-first-question|Sample question one|first sample question/ },
    'question:P-001-second-question': { record: /P-001-second-question/, ids: /P-001-second-question/, names: /P-001-second-question|Sample question two|second sample question/ },
    'question:P-001-ml-question': { record: /P-001-ml-question/, ids: /P-001-ml-question/, names: /P-001-ml-question|Model-Lab sample question/, repo: ML },
    'Q-026-stop-1': { record: /Q-026-stop-1/, ids: /Q-026-stop-1/, names: /Q-026[ -]stop-1|Portfolio sample stop/, repo: PF },
    'question:P-001-pf-question': { record: /P-001-pf-question/, ids: /P-001-pf-question/, names: /P-001-pf-question|Portfolio sample question/, repo: PF },
    'status:P-003': { record: /status\/P-003/, ids: /P-003/, names: /P-003/ },
    'Q-900-merge-by-hand': { record: /Q-900-merge-by-hand/, ids: /Q-900/, names: /Q-900/ },
    [w.sd.holdId]: { record: new RegExp(w.sd.holdId), ids: new RegExp(w.sd.holdId), names: /ci-hold|[Hh]old card/ },
    'deploy:9002/1': { record: /9002/, ids: /9002/, names: /[Dd]eploy/ },
  }[id];
}
// Where it landed: the settled screen, with the line that says the step has no row, when there is one.
// `held`: something is held back, so the list stays greyed. Otherwise the list is waited for, though the step's own card is open
// over the page: tapped before the list is read, the card opens at once and the row takes the pointer once the list is in (AC10).
export async function land(s, { gone = null, held = false } = {}) {
  if (gone) await s.until('the project\'s page, once Show on timeline was tapped', (o) => o.hash !== gone && o.project);
  await s.until(held ? 'the project\'s rows or its step\'s own card' : 'the project\'s rows', (o) => o.project && (o.ids.length > 0 || (held && o.dialog)), held ? 20000 : 60000);
  if (!held) await s.until('the list no longer greyed', (o) => o.ids.length > 0 && o.grey === false, 60000);
  const o = await s.settled();
  o.noRow = (o.text.split('\n').find((l) => /(has|have) no row|no row (on|of)|isn't on the timeline|not on the timeline/i.test(l)) || null);
  return o;
}
// Every row the page can show, "Earlier" tapped to the end: what a step with a row of its own would be found in.
export async function answers(s) {
  for (let i = 0; i < 12 && await s.page.locator('[data-k="tl-earlier"]').count(); i += 1) { await s.page.locator('[data-k="tl-earlier"]').first().tap({ timeout: 3000 }).catch(() => {}); await s.page.waitForTimeout(120); }
  return (await s.look()).rows;
}
// null when the step landed on its own place; otherwise what is wrong, in words.
export function judge(w, id, o, every = null) {
  const me = own(w, id); const repo = `${OWNER}/${me.repo || SD}`;
  const at = o.waitsAt.length ? `the waiting card ${o.waitsAt.join(', ')}` : o.atNow ? 'Now' : (o.at.map((a) => a.id).join(', ') || 'nothing');
  if (o.project !== repo) return `opened ${o.project || 'no project\'s page'}, not ${repo}`;
  if (o.noRow) {
    if (me.known) return `the page says it has no row ("${o.noRow}"), but its event is ${me.known}`;
    if (!me.names.test(o.noRow)) return `the line that says it has no row does not name it: "${o.noRow}"`;
    if (!o.atNow) return `it has no row, and the page is at ${at}, not at Now`;
    const row = every && every.find((r) => me.record.test(r.id)); return row ? `the page says it has no row, but the list holds ${row.id}` : null;
  }
  if (!o.at.length) return `landed on ${at}, not on its own row`;
  const hit = o.at.find((a) => (me.known ? a.id === me.known : me.ids.test(a.id)) || me.names.test(a.text));
  return hit ? null : `landed on ${at}: another step or event, not its own`;
}
// A finger on that step's own "Show on timeline".
export async function tapShow(s, id) {
  await s.openWhatWaits('home'); await s.until(`${id} in what waits`, (o) => o.waits.some((x) => x.id === id), 20000);
  await s.page.locator(`[data-wait="${id}"]`).getByText('Show on timeline', { exact: true }).first().tap();
}
