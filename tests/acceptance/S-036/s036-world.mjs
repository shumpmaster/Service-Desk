// J4's world: the checked sample, GitHub's record of it, a list and a small file made by the desk's own makers, and the
// desk opened on them. Not a test file.
import { checked, hubOf } from './s036-checked.mjs';
import { job } from './s036-github.mjs';
import { makeSmall, putSmall } from './s036-small.mjs';
import { openDesk, listOf, PROJECT, SD, NOW } from './s036-desk.mjs';

let made = null; const hubs = [];
export async function fresh(more = null) { const r = checked(); const hub = await hubOf(r, more); hubs.push(hub); return { r, hub, small: await makeSmall(hub, r), put: await listOf(SD, r, r.plain) }; }
// One sample for a whole test file: its Git is only read.
export async function world() { if (!made) made = await fresh(); return made; }
export const shut = () => { for (const h of hubs) h.close(); };
// The same file as it would stand with another run's number and time: made by the maker again from the same record.
export const again = (w, now, more = null) => (more ? hubOf(w.r, more).then(async (h) => { hubs.push(h); return makeSmall(h, w.r, { now, before: w.small }); }) : makeSmall(w.hub, w.r, { now }));
// `small`: the files on the release, oldest first (none: []); the rest is openDesk's.
export async function open(w, { small = [w.small], wait = 130000, others = {}, ...o } = {}) { const d = await openDesk({ samples: { [SD]: w.r, ...others }, hash: PROJECT(SD), at: NOW, ...o, before: (gh) => { w.put(gh); for (const f of small) if (f) putSmall(gh, SD, f, { at: NOW - 3 * 60000 }); if (o.before) o.before(gh); } }); await d.pass(wait); return d; }
export const asked = (d) => d.ready('checks'); // the page's requests for the small file
// GitHub's side of a run on main that failed its tests: for `again` and `fresh`.
export const failing = (sha, ended, x = {}) => (hub) => { hub.run(SD, { sha, at: ended - 3e5, ended, jobs: [job('governance', 'failure', x.at || 'Tests')], ...x.run }); };
export const keyLine = (d) => (d.text().match(/(Shown: the last checks|Checks and deploys are not shown|Checks and deploys couldn't be read)[\s\S]{0,420}/) || [''])[0];
