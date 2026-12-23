// S-027's named steps: how a check reaches what waits on the owner, and where each count of it is drawn. No check here
// looks for a waiting row, a count or a heading at a place of its own: it takes the place from this one object, so a
// later plan that moves what waits (specs/S-028.md) changes the Builder's file and no locked check. The defaults are
// where they stand on the desk at d66cbb07. The Builder may give others in tests/desk/S-027/steps.mjs, whose exports
// replace these by name (README.md, "The named steps"); what is read there, and what it must say, stays here and locked.
// Check author, written from specs/S-027.md (frozen 2026-12-22) before any work exists. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './s027-desk.mjs';

// What is wrong with a Builder's steps file, from its text and what it exports: it may give the named steps and nothing
// else, and may not reach the checks' own settings or files. Its text is looked at before it is run.
const COUNTS = ['badge', 'badgeLabel', 'pill', 'heading', 'sentence'];
export function wrongText(text) { return [...new Set(text.match(/\b(process|globalThis|global|import|require|eval|Function|constructor)\b/g) || [])].map((x) => `it uses "${x}"`); }
export function wrongExports(x) {
  const e = Object.keys(x).filter((k) => !['openWhatWaits', 'openNeedsYou', 'counts'].includes(k)).map((k) => `it exports "${k}", which is no named step`);
  for (const k of ['openWhatWaits', 'openNeedsYou']) if (k in x && typeof x[k] !== 'function') e.push(`${k} is not a function`);
  if ('counts' in x) for (const [k, v] of Object.entries(x.counts || { '': 0 })) if (!COUNTS.includes(k) || typeof v !== 'string') e.push(`counts.${k} is no place of a count`);
  return e;
}

const today = {
  // Opens what waits on the owner, on home or on a project's page (`place` is "home" or a project's name), by the
  // owner's own taps. After it, each waiting step is on the screen as an element `[data-wait="<J4 id>"]`, holding its
  // Show on timeline. Today it is on the screen already.
  async openWhatWaits(page, place) { if (place === 'home' && !/^(#\/t\/)?$/.test(new URL(page.url()).hash)) await page.evaluate(() => { location.hash = '#/t/'; }); },
  // Opens Needs you.
  async openNeedsYou(page) { await page.locator('[data-k="tl-tab-needs"]').first().tap(); },
  // Where each count of what waits is drawn: a selector for the element whose words hold it, one for each of AC6's.
  counts: {
    badge: '[data-k="tl-tab-needs"] .tl-tbadge', // the tab's badge
    badgeLabel: '[data-k="tl-tab-needs"]',       // the badge as a screen reader reads it (its aria-label)
    pill: '.tl-pill.proj summary .tl-badge',      // the project pill, on a project's page
    heading: 'h2.tl-prl-h small',                 // the Waiting on you heading, on Needs you
    sentence: '[data-screen="home"]',             // home's sentence: "3 things need you so far. …" is found in it
  },
};
const file = path.join(ROOT, 'tests/desk/S-027/steps.mjs');
const refuse = (e) => { if (e.length) throw new Error(`tests/desk/S-027/steps.mjs is refused: ${e.join('; ')} (README.md, "The named steps")`); };
let theirs = {};
if (fs.existsSync(file)) { refuse(wrongText(fs.readFileSync(file, 'utf8'))); const env = JSON.stringify(process.env); theirs = await import(pathToFileURL(file).href); refuse([...wrongExports(theirs), ...(JSON.stringify(process.env) === env ? [] : ['it changed the settings'])]); }
export const steps = { ...today, ...theirs, counts: { ...today.counts, ...(theirs.counts || {}) } };
