// S-029 AC4 and J2: when early.js says that the desk couldn't load, and that it does what it has to alone. How its
// screen looks and reads is ac91-glance-load.test.mjs's; the locked tests run it in a real browser.
// join-test: S-029/J2
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { SRC } from './helpers.mjs';
import { El0 } from './sandbox-helpers.mjs';

const EARLY = readFileSync(join(SRC, 'public/early.js'), 'utf8');
const AT = 'https://desk.example';

/** early.js run on a page still "Checking…": { says(), window(event), document(event), timers }. */
function page() {
  const html = new El0('html');
  const add = html.classList.add;
  html.classList.add = (...cs) => cs.forEach(add);
  const els = { view: new El0('main'), 'screen-state': new El0('p'), foot: new El0('footer') };
  els.view.textContent = 'Checking…';
  const heard = { window: [], document: [] };
  const listen = (where) => (type, f, capture) => heard[where].push([type, f, capture]);
  const timers = [];
  const document = { baseURI: `${AT}/`, title: 'Service Desk', head: new El0('head'), documentElement: html, getElementById: (id) => els[id], querySelector: () => null,
    createElement: (t) => new El0(t), createElementNS: (ns, t) => new El0(t), addEventListener: listen('document') };
  const window = { addEventListener: listen('window') };
  vm.runInNewContext(EARLY, { window, document, location: { hash: '#/t/' }, URL, Object, setTimeout: (f, ms) => timers.push([f, ms]) });
  const send = (where) => (type, event) => { for (const [t, f, capture] of heard[where]) if (t === type) { assert.equal(capture, true, 'a script\'s own events don\'t bubble'); f(event); } };
  return { window, timers, atWindow: send('window'), atDocument: send('document'), says: () => els.view.textContent };
}
const script = (src) => ({ target: { tagName: 'SCRIPT', src } });
const FAILED = "The desk couldn't load.Reload";

test('AC4: early.js says so when app.js fails to load, and when it fails as it starts', () => {
  const lost = page();
  lost.atWindow('error', script(`${AT}/app.js`));
  assert.equal(lost.says(), FAILED);
  const broken = page();
  broken.atWindow('error', { target: broken.window, filename: `${AT}/app.js`, message: 'x is not defined' });
  assert.equal(broken.says(), FAILED);
  broken.atDocument('load', script(`${AT}/app.js`)); // the browser still reports the file as loaded
  assert.equal(broken.says(), FAILED);
});

test('AC4: never for another file, an error after app.js has started, or time passing', () => {
  const p = page();
  assert.deepEqual(p.timers, [], 'it waits on no clock');
  for (const event of [script(`${AT}/tl-build.js`), script(`${AT}/lib/app.js`), script(''), { target: { tagName: 'LINK', href: `${AT}/app.js` } }, { target: p.window, filename: '' }, { target: p.window, filename: `${AT}/early.js` }]) p.atWindow('error', event);
  p.atDocument('load', script(`${AT}/early.js`)); // another script's load is not app.js's
  assert.equal(p.says(), 'Checking…');
  p.atDocument('load', script(`${AT}/app.js`));
  p.atWindow('error', { target: p.window, filename: `${AT}/app.js` });
  assert.equal(p.says(), 'Checking…');
});

test('J2: early.js takes in no file, and hands over on `window` alone', () => {
  assert.doesNotMatch(EARLY, /^\s*(import|export)\b|\bimport\s*\(/m);
  assert.match(EARLY, /window\.deskEarly = early;/);
});
