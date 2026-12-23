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
const theirs = fs.existsSync(file) ? await import(pathToFileURL(file).href) : {};
export const steps = { ...today, ...theirs, counts: { ...today.counts, ...(theirs.counts || {}) } };
