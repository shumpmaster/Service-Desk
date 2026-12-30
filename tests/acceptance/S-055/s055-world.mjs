// S-055's phone: S-038's world, half checked by hand, with every third of the newest steps left out of the names the job
// proved, so that a checked and an unchecked row of most kinds stand side by side. Check author. Not a test file.
import { world as base, newest, all, settle, PAGE, SD, NOW, OWNER } from '../S-038/s038-world.mjs';
import { remade } from '../S-038/s038-set.mjs';
import { verdict } from '../S-036/s036-repo.mjs';
import { reader } from './s055-circle.mjs';
import { circles } from './s055-standin.mjs';

const H = 36e5; const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z/, 'Z'); const line = (o) => `${JSON.stringify(o)}\n`;
export { newest, all, settle, PAGE, SD, NOW, OWNER };
export async function world(t, o = {}) {
  const w = await base(t, { sample: { big: 0, onBig: 0 }, ...o,
    before: (x) => { const sid = 's055-sample'; x.push({ 'reviews/641/reviewer.md': verdict('PASS', '641', { outcome: 'It holds' }), 'reviews/641/critic.md': verdict('FAIL', '641', { outcome: 'It does not hold' }) }, 'Record two verdicts on the open pull request', NOW - 48 * H - 12 * 60000); x.push({ [`sessions/chief-of-staff/${sid}.jsonl`]: line({ event: 'start', session: sid, time: iso(NOW - 50 * H), doing: 'Sorting the samples' }) + line({ event: 'end', session: sid, time: iso(NOW - 47 * H) }) }, 'Record a sample session', NOW - 47 * H + 60000); },
    // A session's start and a handover are listed only where the record places them (`reconstructed`); the list says so of one of each. Neither is among the job's names.
    put: { sound: true, damage: remade((x) => { const l = x.list.built.value.events; const one = l.find((e) => e.kind === 'session start'); const two = l.find((e) => /^Old sample memo 20$/.test(e.title)); const walk = (y) => { if (!y || typeof y !== 'object') return; if (y.id === one.id && 'reconstructed' in y) y.reconstructed = true; if (y.id === two.id && 'kind' in y) Object.assign(y, { kind: 'handover', reconstructed: true }); Object.values(y).forEach(walk); }; walk(x.list); let i = 0; x.new.right = x.new.right.map((id) => ((i += 1) % 3 === 0 || /critic\.md$/.test(id) ? `${id}-of-no-step` : id)); }) } }); // the notes stand in the names' order, so each place is kept
  await w.device.context.addInitScript(reader); if (process.env.S055_PAGE) await w.device.context.addInitScript(circles, process.env.S055_PAGE); return w;
}
export const read = (s) => s.page.evaluate(() => window.__s055()); export const said = (s) => s.page.evaluate(() => window.__s055Said());
export const frames = (s) => s.page.evaluate(() => ({ bad: window.__s055Frames, seen: window.__s055Seen })); export const watched = (s) => s.page.evaluate(() => window.__s055Watch());
// Opens every "Show".
export async function unfold(s) { for (let i = 0; i < 6; i += 1) { const n = await s.page.evaluate(() => { const l = [...document.querySelectorAll('[data-k="tl-list"] [data-roll][aria-expanded="false"]')].filter((e) => e.getClientRects().length); for (const e of l) e.click(); return l.length; }); await s.page.waitForTimeout(150); if (!n) return; } }
// Another size of the text and then width, on the page as it stands: the page breaks a first line in two by what it measures when the width
// changes, so the text must have its size by then. The page finds the place again by itself.
export async function size(s, width, grow = 1) { await s.page.evaluate((g) => window.__s055Css('text', g === 1 ? '' : `*{-webkit-text-size-adjust:${g * 100}%!important;text-size-adjust:${g * 100}%!important}`), grow); await s.page.setViewportSize({ width, height: 844 }); await s.page.waitForTimeout(500); }
export const few = (l, n = 10) => (l.length > n ? [...l.slice(0, n), `and ${l.length - n} more`] : l);
