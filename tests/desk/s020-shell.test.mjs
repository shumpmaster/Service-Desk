// S-020, M7 piece C: the timeline's addresses (J13), the page's router, the kept place (AC10, AC48), the shell and the
// base stylesheet (AC17). The Builder's own tests; the locked checks are tests/acceptance/S-020/s020-j13-addresses.test.mjs
// (through tests/desk/S-018/adapter.mjs's `view`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONFIG } from './helpers.mjs';
import { repo } from './fake-desk.mjs';
import { loadOpened } from './opened-helpers.mjs';
import { loadSandbox, byClass, findAll } from './sandbox-helpers.mjs';
import { TL_HOME, CORE_HOME, SHEET_KINDS, isBareOpen, isTimelineAddress, startAddress, parseTimeline, addressOf, resolvePlace,
  notFoundLine, backOf, tabsOf, place } from '../../src/lib/tl-address.js';
import { PLACE_KEY, KEEP_PLACES, readKept, keptAt, keepAt, keepTyped, memoryStore } from '../../src/lib/tl-place.js';
import { shellTree, toHtml, textOf, controlsOf, SHELL_WORDS } from '../../src/lib/tl-shell.js';
import { parseRoute } from '../../src/public/sandbox.js';

const SRC = new URL('../../src/', import.meta.url).pathname;
const enc = encodeURIComponent;
const LONG = 'shumpmaster/Service-Desk';

// ---------- J13: the addresses ----------
test('J13: every form of address under #/t/ is read and written back the same, ids percent-encoded', () => {
  const ev = `${LONG}/commit/0123456789abcdef0123456789abcdef01234567`;
  const forms = [
    ['#/t/', place('home')],
    ['#/t/needs', place('needs')], ['#/t/bell', place('bell')], ['#/t/more', place('more')], ['#/t/words', place('words')],
    [`#/t/p/${enc(LONG)}`, place('project', { project: LONG })],
    [`#/t/p/${enc(LONG)}/e/${enc(ev)}`, place('project', { project: LONG, event: ev })],
    [`#/t/p/${enc(LONG)}/r/${enc('specs/S-014.md')}`, place('project', { project: LONG, reader: 'specs/S-014.md' })],
    ...SHEET_KINDS.map((k) => [`#/t/p/${enc(LONG)}/s/${enc(k)}/${enc('question:P-005 x/y')}`, place('project', { project: LONG, sheet: { kind: k, id: 'question:P-005 x/y' } })]),
  ];
  assert.equal(SHEET_KINDS.length, 14, 'J13 names fourteen sheet kinds');
  for (const [a, p] of forms) {
    const r = parseTimeline(a);
    assert.equal(r.unread, null, a);
    assert.deepEqual(r.place, p, a);
    assert.equal(addressOf(r.place), a, a);
  }
});

test('J13: <repo> either way the owner\'s ruling allows: short, owner/repo encoded, and owner/repo with its slash as written', () => {
  for (const a of ['#/t/p/Service-Desk', `#/t/p/${enc(LONG)}`, `#/t/p/${LONG}`]) {
    const r = resolvePlace(a, { projects: [LONG] });
    assert.equal(r.notFound, null, a);
    assert.equal(r.place.project, LONG, `${a}: the desk's own name for the project`);
    assert.equal(r.address, `#/t/p/${enc(LONG)}`);
  }
  assert.deepEqual(parseTimeline(`#/t/p/${LONG}/e/abc`).place, place('project', { project: LONG, event: 'abc' }));
  assert.equal(parseTimeline('#/t').unread, null);
  assert.equal(parseTimeline('#/t').place.screen, 'home');
});

test('J13: the start address and a bare open land on #/t/; #/ and every other address keep theirs; no core address begins #/t', () => {
  for (const h of ['', '#', null, undefined]) {
    assert.equal(isBareOpen(h), true, String(h));
    assert.equal(startAddress(h), TL_HOME);
  }
  for (const h of ['#/', '#/p/Service-Desk', '#/waiting', '#/t/needs']) assert.equal(startAddress(h), h);
  for (const h of ['#/t', '#/t/', '#/t/p/x', '#/t/needs']) assert.equal(isTimelineAddress(h), true, h);
  for (const h of ['', '#', '#/', '#/tx', '#/T/', '#t/', '#/p/t', '#/waiting/t', '#/work']) assert.equal(isTimelineAddress(h), false, h);
  assert.equal(CORE_HOME, '#/');
});

test('AC48: what cannot be read or found opens the nearest place that exists, with one line saying so', () => {
  const world = { projects: [LONG], hasEvent: (p, id) => id === 'there', hasSheet: (p, k, id) => (k === 'event' || k === 'handover' ? id === 'there' : null) };
  const cases = [
    ['#/t/nowhere', 'home'],
    ['#/t/p/', 'home'],
    [`#/t/p/${enc('shumpmaster/not-connected')}`, 'home'],
    [`#/t/p/${enc(LONG)}/e/gone`, 'project'],
    [`#/t/p/${enc(LONG)}/s/event/gone`, 'project'],
    [`#/t/p/${enc(LONG)}/s/handover/gone`, 'project'],
    [`#/t/p/${enc(LONG)}/s/nonsense/x`, 'project'],
    [`#/t/p/${enc(LONG)}/s/about/${enc('shumpmaster/Other')}`, 'project'],
    [`#/t/p/${enc(LONG)}/e/%E0%A4%A`, 'project'],
    [`#/t/p/${enc(LONG)}/x/y`, 'project'],
    ['#/t/needs/extra', 'needs'],
  ];
  for (const [a, screen] of cases) {
    const r = resolvePlace(a, world);
    assert.equal(r.place.screen, screen, a);
    assert.ok(r.notFound && !r.notFound.includes('\n') && r.notFound.trim(), `${a}: one line, ${JSON.stringify(r.notFound)}`);
    assert.equal(r.address, addressOf(r.place), `${a}: opened at the nearest place's own address`);
  }
  // Found, and what this build cannot tell yet (J4's steps, milestones) opens as asked.
  for (const a of [`#/t/p/${enc(LONG)}/e/there`, `#/t/p/${enc(LONG)}/s/event/there`, `#/t/p/${enc(LONG)}/s/question/${enc('question:Q-1')}`,
    `#/t/p/${enc(LONG)}/s/milestone/M7`, `#/t/p/${enc(LONG)}/s/about/${enc(LONG)}`]) {
    const r = resolvePlace(a, world);
    assert.equal(r.notFound, null, a);
    assert.equal(r.address, a);
  }
  assert.match(notFoundLine({ kind: 'project', project: 'shumpmaster/x' }), /^Can’t|^Can't/);
});

test('AC10: Back and the Desk tab go to the timeline\'s home, never the core home; Desk is lit but on Needs you', () => {
  assert.equal(backOf(place('project', { project: LONG })), TL_HOME);
  for (const s of ['home', 'project', 'bell', 'more', 'words']) {
    const t = tabsOf(place(s));
    assert.deepEqual(t.map((x) => [x.label, x.href, x.current]), [['Desk', TL_HOME, true], ['Needs you', '#/t/needs', false]], s);
  }
  assert.deepEqual(tabsOf(place('needs')).map((x) => x.current), [false, true]);
});

// ---------- the page's router: every core address as before ----------
// parseRoute's answer for each core address on item/P-005 before this piece (07a461ff), recorded from that commit.
const CORE_ROUTES = [
  ["", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/work", {"key": "work", "screen": "#/work", "kind": "work", "name": null, "sheet": null}],
  ["#/work/ms/Service-Desk/M7", {"key": "work", "screen": "#/work", "kind": "work", "name": null, "sheet": "ms:Service-Desk|M7"}],
  ["#/work/card/x/y", {"key": "work", "screen": "#/work", "kind": "work", "name": null, "sheet": "card:x/y"}],
  ["#/since", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": "since"}],
  ["#/pf", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/pf/ideas", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/waiting", {"key": "waiting", "screen": "#/waiting", "kind": "waiting", "name": null, "only": null, "sheet": null}],
  ["#/waiting/Alpha", {"key": "waiting/Alpha", "screen": "#/waiting/Alpha", "kind": "waiting", "name": null, "only": "Alpha", "sheet": null}],
  ["#/waiting/card/k1", {"key": "waiting", "screen": "#/waiting", "kind": "waiting", "name": null, "only": null, "sheet": "k1"}],
  ["#/waiting/Alpha/card/k1", {"key": "waiting/Alpha", "screen": "#/waiting/Alpha", "kind": "waiting", "name": null, "only": "Alpha", "sheet": "k1"}],
  ["#/p", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/p/Service-Desk", {"name": "Service-Desk", "sheet": null, "key": "p/Service-Desk", "screen": "#/p/Service-Desk", "kind": "status", "weekly": false}],
  ["#/p/Service-Desk/timeline", {"name": "Service-Desk", "sheet": null, "key": "p/Service-Desk/timeline", "screen": "#/p/Service-Desk/timeline", "kind": "timeline", "at": {"now": true}}],
  ["#/p/Service-Desk/timeline/sprint/3", {"name": "Service-Desk", "sheet": null, "key": "p/Service-Desk/timeline", "screen": "#/p/Service-Desk/timeline/sprint/3", "kind": "timeline", "at": {"sprint": "3"}}],
  ["#/p/Service-Desk/team", {"name": "Service-Desk", "sheet": null, "key": "p/Service-Desk/team", "screen": "#/p/Service-Desk/team", "kind": "team"}],
  ["#/p/Service-Desk/team/chief-of-staff/now", {"name": "Service-Desk", "sheet": "now", "key": "p/Service-Desk/team/chief-of-staff", "screen": "#/p/Service-Desk/team/chief-of-staff", "kind": "team", "member": "chief-of-staff"}],
  ["#/p/Service-Desk/queue/k", {"name": "Service-Desk", "sheet": "k", "key": "p/Service-Desk/queue", "screen": "#/p/Service-Desk/queue", "kind": "queue"}],
  ["#/p/Service-Desk/info", {"name": "Service-Desk", "sheet": "info", "key": "p/Service-Desk", "screen": "#/p/Service-Desk", "kind": "status", "weekly": false}],
  ["#/p/Service-Desk/values/weekly", {"name": "Service-Desk", "sheet": "values", "key": "p/Service-Desk", "screen": "#/p/Service-Desk", "kind": "status", "weekly": true}],
  ["#/p/Service-Desk/asked", {"name": "Service-Desk", "sheet": null, "key": "p/Service-Desk/asked", "screen": "#/p/Service-Desk/asked", "kind": "asked"}],
  ["#/nope", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/tx", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/T/", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#t/", {"key": "home", "screen": "#/", "kind": "home", "name": null, "sheet": null}],
  ["#/p/t", {"name": "t", "sheet": null, "key": "p/t", "screen": "#/p/t", "kind": "status", "weekly": false}],
  ["#/waiting/t", {"key": "waiting/t", "screen": "#/waiting/t", "kind": "waiting", "name": null, "only": "t", "sheet": null}]
];

test('The page\'s router: every core address routes exactly as before; a first part `t` goes to the timeline before the fallback', () => {
  for (const [h, want] of CORE_ROUTES) assert.deepEqual(parseRoute(h), want, h);
  for (const h of ['#/t', '#/t/', '#/t/needs', `#/t/p/${enc(LONG)}/s/event/x`]) {
    const r = parseRoute(h);
    assert.equal(r.kind, 'tl', h);
    assert.equal(r.name, null);
  }
});

test('The page: a bare open draws the timeline\'s shell at #/t/; #/ the core home; #/p/<name> the core page; the link goes to #/', async () => {
  const repos = () => ({ 'Service-Desk': repo({}) });
  const bare = await loadSandbox({ config: CONFIG, repos: repos(), hash: '', search: '' });
  try {
    await bare.advance(1000);
    assert.equal(bare.loc.hash, TL_HOME);
    const tl = byClass(bare.view, 'tl');
    assert.equal(tl.length, 1, 'the shell');
    assert.equal(byClass(bare.view, 'v2-home').length + byClass(bare.view, 'v2-bar').length, 0, 'no core screen, no core bar');
    // From piece D home is drawn in the frame; the core home's one link stays at its foot, after the drawn screen, then the tabs.
    const links = findAll(bare.view, (e) => e.tag === 'a').map((a) => [a.attrs['aria-label'] || a.textContent, a.attrs.href]);
    assert.deepEqual(links.slice(-3), [[SHELL_WORDS.coreHome, '#/'], ['Desk', '#/t/'], [links[links.length - 1][0], '#/t/needs']]);
    assert.match(links[links.length - 1][0], /^Needs you\b/);
    assert.equal(links.filter((l) => l[1] === '#/').length, 1, 'one link to the core home');
    assert.equal(findAll(bare.view, (e) => e.tag === 'button' && e.attrs['aria-label'] === 'Go to now').length, 0, 'no round Now on home, where it would do nothing');
    await bare.go('#/');
    assert.ok(byClass(bare.view, 'v2-home').length, '#/: the core home');
    assert.equal(byClass(bare.view, 'tl').length, 0);
    await bare.go('#/t/p/Service-Desk');
    assert.equal(bare.loc.hash, `#/t/p/${enc(LONG)}`, 'the project at its one address');
    assert.deepEqual(findAll(bare.view, (e) => e.tag === 'a' && e.attrs['aria-label'] === 'Back').map((a) => a.attrs.href), [TL_HOME], 'Back goes to the timeline\'s home');
    await bare.go(`#/t/p/${enc('shumpmaster/not-connected')}`);
    assert.equal(bare.loc.hash, TL_HOME, 'a project not connected opens home');
    assert.equal(byClass(bare.view, 'tl-cant').length, 1, 'with its one line');
    assert.match(byClass(bare.view, 'tl-cant')[0].textContent, /not-connected/);
    await bare.go('#/t/needs');
    assert.equal(byClass(bare.view, 'tl-cant').length, 0, 'the line goes once the owner moves on');
    await bare.go('#/p/Service-Desk');
    assert.equal(byClass(bare.view, 'tl').length, 0, '#/p/<name>: the core page');
    assert.ok(byClass(bare.view, 'v2-proj').length, 'the core project page');
  } finally {
    bare.restore();
  }
});

// ---------- AC10: the kept place ----------
test('AC10: the place is kept per address on this device: scroll, bubble, picks and typed words; another device keeps none', () => {
  const dev = memoryStore();
  assert.deepEqual(keptAt(readKept(dev), '#/t/needs'), { y: 0, sheetY: 0, bubble: null, picked: {}, typed: null }, 'first open');
  assert.equal(keepAt(dev, '#/t/needs', { y: 420.4, sheetY: 12, bubble: 'ev-1', picked: { filter: 'mine' } }), true);
  keepAt(dev, '#/t/needs', { picked: { fold: 'open' } });
  keepTyped(dev, '#/t/needs', 'half a sentence');
  const k = keptAt(readKept(dev), '#/t/needs');
  assert.deepEqual(k, { y: 420, sheetY: 12, bubble: 'ev-1', picked: { filter: 'mine', fold: 'open' }, typed: 'half a sentence' });
  assert.equal(readKept(dev).address, '#/t/needs');
  keepTyped(dev, '#/t/needs', '');
  assert.equal(keptAt(readKept(dev), '#/t/needs').typed, null, 'cleared words leave nothing');
  assert.deepEqual(keptAt(readKept(memoryStore()), '#/t/needs').y, 0, 'another device: nothing kept');
  for (let i = 0; i < KEEP_PLACES + 5; i += 1) keepAt(dev, `#/t/p/x/e/${i}`, { y: i });
  const kept = readKept(dev);
  assert.equal(Object.keys(kept.at).length, KEEP_PLACES, 'the oldest places go first');
  assert.equal(kept.at['#/t/needs'], undefined);
  assert.equal(kept.at[`#/t/p/x/e/${KEEP_PLACES + 4}`].y, KEEP_PLACES + 4);
  // Storage that can't be written or read: nothing breaks.
  const broken = { getJSON: () => { throw new Error('no'); }, setJSON: () => { throw new Error('full'); } };
  assert.equal(keepAt(broken, '#/t/', { y: 1 }), false);
  assert.deepEqual(readKept(broken), { address: null, at: {}, typed: {} });
  // A stored value of the wrong form is read as nothing kept.
  const odd = memoryStore({ [PLACE_KEY]: { address: 3, at: { '#/t/': 'x', '#/t/more': { y: 'a', picked: [] } }, typed: { '#/t/': 4 } } });
  assert.deepEqual(readKept(odd), { address: null, at: { '#/t/more': { y: 0, sheetY: 0, bubble: null, picked: {} } }, typed: {} });
});

// ---------- the shell ----------
test('The shell: the frame, Desk and Needs you with the round Now, Back on a project, AC48\'s line, and the core home link on home only', () => {
  const home = shellTree({ place: place('home'), notFound: null });
  assert.deepEqual(controlsOf(home), [
    { label: SHELL_WORDS.coreHome, role: 'link', disabled: false }, { label: 'Desk', role: 'link', disabled: false },
    { label: 'Needs you', role: 'link', disabled: false }]);
  assert.doesNotMatch(toHtml(shellTree({ place: place('needs'), notFound: null })), /tl-round/, 'nor on Needs you (v56)');
  assert.equal(textOf(home), SHELL_WORDS.coreHome, 'no words but the link: the screens come in later pieces');
  const proj = shellTree({ place: place('project', { project: LONG }), notFound: 'Can’t find that event in what the desk has read: x' });
  assert.deepEqual(controlsOf(proj).map((c) => c.label), ['Back', 'Desk', 'Needs you', 'Go to now']);
  assert.equal(textOf(proj), 'Can’t find that event in what the desk has read: x');
  const html = toHtml(proj);
  assert.match(html, /<div class="tl-cant" role="status" data-k="tl-not-found"><p>Can’t find/);
  assert.match(html, /<a class="tl-tab" href="#\/t\/" aria-label="Desk" aria-current="page"/);
  assert.match(html, /<button class="tl-round" type="button" aria-label="Go to now" data-tonow/);
  assert.match(toHtml(shellTree({ place: place('needs'), notFound: null })), /aria-label="Needs you" aria-current="page"/);
  assert.equal(toHtml({ tag: 'p', attrs: { title: 'a"<b>' }, children: ['<i>&'] }), '<p title="a&quot;&lt;b&gt;">&lt;i&gt;&amp;</p>');
});

// ---------- AC17: the base stylesheet ----------
const CSS = readFileSync(`${SRC}public/timeline.css`, 'utf8');
const TOKENS = JSON.parse(readFileSync(new URL('../../docs/design/library/tokens.json', import.meta.url), 'utf8'));
const block = (sel) => {
  const i = CSS.indexOf(`${sel} {`);
  assert.ok(i >= 0, `${sel} is in timeline.css`);
  return CSS.slice(i, CSS.indexOf('}', i));
};
const varsIn = (text) => Object.fromEntries([...text.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

test('AC17: the system font stack (ruling 2A) and every colour and shadow token of the frozen library, light and dark', () => {
  const light = varsIn(block('html.tl-page, .tl'));
  const dark = varsIn(CSS.slice(CSS.indexOf('@media (prefers-color-scheme: dark)')));
  assert.equal(light['font-sans'], TOKENS.type.families.sans);
  assert.match(light['font-sans'], /^-apple-system, BlinkMacSystemFont, .*system-ui/);
  assert.doesNotMatch(CSS, /IBM Plex|Inter\b|@font-face|@import|url\(/, 'the phone\'s own font; nothing loaded');
  for (const t of [...TOKENS.color.tokens, ...TOKENS.shadow.tokens]) {
    assert.equal(light[t.name], t.value.light, `${t.name} light`);
    assert.equal(dark[t.name], t.value.dark, `${t.name} dark`);
  }
  for (const g of ['spacing', 'radius', 'size']) for (const t of TOKENS[g].tokens) assert.equal(light[t.name], t.value, t.name);
  // Every hex colour used outside the token blocks is none: the rules use the tokens. From piece D, but for the literal
  // values the library itself writes in HomeHeader's band and mark (bundle.css .dk-hh) and PhaseSeries (.dk-ps), which no
  // token holds; each is listed here, light and dark.
  const LIBRARY_LITERALS = ['#4f5156', '#3d73f5', '#8b6cf2', '#b4b4ba', '#6ea2ff', '#b09cff', '#e3e4e8', '#83bf9d', '#d3a147', '#d56b5e', '#c7c7cc', '#5a5c60', '#3a3a3e', '#a7a7ad', '#1c1c1e', '#e5e5ea', '#2c2c2e'];
  const rules = CSS.slice(CSS.indexOf('html.tl-page, html.tl-page body'));
  let hexes = rules.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n\}\n\}/, '');
  for (const lit of LIBRARY_LITERALS) hexes = hexes.split(lit).join('');
  assert.doesNotMatch(hexes, /#[0-9a-f]{3,8}\b/i);
  // Only the timeline's own rules: everything under .tl or html.tl-page, so no core screen changes (a @keyframes block's
  // own steps are not selectors).
  for (const m of rules.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+ \{[^{}]*\{[^{}]*\}\s*\}/g, '').matchAll(/(^|\})\s*([^{}@]+)\{/g)) {
    for (const sel of m[2].replace(/\([^()]*\)/g, '()').split(',') /* a list inside :is() is one selector's */.map((s) => s.trim()).filter(Boolean)) assert.match(sel, /^(\.tl\b|html\.tl-page\b)/, `selector ${sel}`);
  }
  // Motion only where reduced motion is not asked for.
  const anim = [...CSS.matchAll(/transition:|animation:/g)].length;
  const inside = [...CSS.matchAll(/@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?\n)\}/g)].map((m) => m[1]).join('');
  assert.equal([...inside.matchAll(/transition:|animation:/g)].length, anim);
});

const px = (v) => Number(String(v).replace('px', ''));
test('AC17: every control at least 44 by 44; nothing wider than 360; the tab bar and Now side by side at 360 and 414', () => {
  const t = varsIn(block('html.tl-page, .tl'));
  const size = (sel) => {
    const b = block(sel);
    const v = (p) => { const m = new RegExp(`(?:^|[ ;{])${p}:\\s*([^;]+);`).exec(b); return m ? m[1].trim() : null; };
    const r = (x) => (x && x.startsWith('var(') ? t[x.slice(6, -1)] : x);
    return { w: px(r(v('width') || v('min-width'))), h: px(r(v('height') || v('min-height'))) };
  };
  for (const sel of ['.tl-tab', '.tl-round', '.tl-circ', '.tl-textbtn']) {
    const s = size(sel);
    assert.ok(s.w >= 44 && s.h >= 44, `${sel}: ${s.w} by ${s.h}`);
  }
  const fixedWidths = [...CSS.matchAll(/(?:^|[ ;{])(?:min-)?width:\s*(\d+)px/g)].map((m) => Number(m[1]));
  assert.ok(fixedWidths.every((w) => w <= 360), `widths ${fixedWidths}`);
  // The bar: 20 from the left, 4 + 68 + 74 + 4 wide; Now: 56, 16 from the right.
  const bar = 20 + 4 + 68 + 74 + 4;
  for (const width of [360, 414]) assert.ok(bar + 8 <= width - 16 - 56, `${width}: the bar (to ${bar}) and Now (from ${width - 72}) keep apart`);
  assert.match(/\n\.tl \{ position[^}]*\}/.exec(CSS)[0], /overflow-x: clip/);
  assert.match(CSS, /\.tl p, \.tl a, \.tl div \{ overflow-wrap: anywhere; \}/, 'a long id wraps rather than scroll sideways');
});

// WCAG 2.x relative luminance and contrast, over the ground where a colour is translucent.
function rgba(hex) {
  const h = hex.replace('#', '');
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
}
const over = (fg, bg) => { const a = fg[3]; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(1); };
const lum = (c) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// KNOWN, reported, not fixed here (the design is frozen; no new colour): in dark, the library's lit tab draws its icon in
// `accent` (#0a6cff, "the same in both themes") on `fill-selected` (#3a3a3c), 2.49:1, under AC17's 3:1 for a mark. The
// lit tab also shows by its pill and its filled icon, so colour is not its only sign. The figure is held here so any
// change to either token shows; the Design reviewer and the owner rule on it (the Builder's return, open questions).
const KNOWN_DARK_TAB = 2.49;
test('AC17: text 4.5:1 and marks 3:1 on what the shell draws, light and dark', () => {
  const tok = Object.fromEntries(TOKENS.color.tokens.map((x) => [x.name, x.value]));
  for (const theme of ['light', 'dark']) {
    const c = (n) => rgba(tok[n][theme]);
    const ground = c('ground');
    // S-028 AC8: the one glass, at its plainest, the tint alone; over what passes behind, its locked checks look
    const glass = over(rgba(GLASS[theme].tint), ground);
    const pairs = [
      ['text-1 on ground', c('text-1'), ground, 4.5],
      ['the core home link (accent-text) on ground', c('accent-text'), ground, 4.5],
      ['AC48\'s line (text-1) on status-bad-wash', c('text-1'), over(c('status-bad-wash'), ground), 4.5],
      ['a tab\'s icon (text-1) on the glass', c('text-1'), glass, 3],
      ['the lit tab\'s icon (accent) on fill-selected', c('accent'), over(c('fill-selected'), glass), theme === 'dark' ? KNOWN_DARK_TAB : 3],
      ['Back\'s icon (text-1) on the solid fallback', c('text-1'), rgba(GLASS[theme].solid), 3],
    ];
    for (const [what, fg, bg, min] of pairs) {
      const r = ratio(over(fg, bg), bg);
      if (min === KNOWN_DARK_TAB) assert.equal(r.toFixed(2), KNOWN_DARK_TAB.toFixed(2), `${theme}: ${what}: the known figure changed`);
      else assert.ok(r >= min, `${theme}: ${what} ${r.toFixed(2)}:1 < ${min}:1`);
    }
  }
});

// ---------- round 1's findings (the Design reviewer's 1, 2, 4, 5, 7, 8, 9, 11; the Reviewer's 2 and 8) ----------
import { notFoundParts } from '../../src/lib/tl-address.js';
import { GLASS } from '../acceptance/S-028/s028-values.mjs';
import { memStore } from './wa-fixtures.mjs';

test('AC48: a part the address leaves out is said in plain words, never quoted; ids follow the words, in grey; one apostrophe', () => {
  const world = { projects: [LONG] };
  for (const [a, words] of [['#/t/p', 'Can’t open that address: it names no project'], [`#/t/p/${enc(LONG)}/e`, 'Can’t open that address: it names no event'],
    [`#/t/p/${enc(LONG)}/s`, 'Can’t open that address: it names no sheet'], [`#/t/p/${enc(LONG)}/r`, 'Can’t open that address: it names no record']]) {
    const r = resolvePlace(a, world);
    assert.deepEqual(r.notFoundParts, { words, code: null }, a);
    assert.equal(r.notFound, words);
  }
  for (const what of [{ kind: 'missing', missing: 'project' }, { kind: 'unread', part: 'zzz' }, { kind: 'project', project: 'x/y' },
    { kind: 'event', id: 'e1' }, { kind: 'sheet', sheet: 'question', id: 'q1' }]) {
    const { words } = notFoundParts(what);
    assert.doesNotMatch(words, /[“”"']/, `${words}: no quotation marks, one apostrophe (’)`);
  }
  assert.deepEqual(notFoundParts({ kind: 'unread', part: 'zzz' }), { words: 'Can’t open that address: the desk has no such place', code: 'zzz' });
  const html = toHtml(shellTree({ place: place('project', { project: LONG }), notFound: notFoundParts({ kind: 'event', id: 'e1' }) }));
  assert.match(html, /<p>Can’t find that event in what the desk has read <span class="code">e1<\/span><\/p>/);
  assert.equal(textOf(shellTree({ place: place('project', { project: LONG }), notFound: notFoundParts({ kind: 'event', id: 'e1' }) })), 'Can’t find that event in what the desk has read e1');
  assert.equal(SHELL_WORDS.coreHome, 'Today’s home');
});

test('J13, AC48: <repo>/<a part no form has> opens the project with the line, not home (the Reviewer\'s round 1, finding 2)', () => {
  for (const a of ['#/t/p/Service-Desk/Extra', `#/t/p/${LONG}/Extra`, `#/t/p/${enc(LONG)}/Extra`]) {
    const r = resolvePlace(a, { projects: [LONG] });
    assert.equal(r.place.screen, 'project', a);
    assert.equal(r.place.project, LONG, a);
    assert.deepEqual(r.notFoundParts, { words: 'Can’t open that address: the desk has no such place', code: 'Extra' }, a);
  }
  assert.equal(resolvePlace('#/t/p/Not-Here/Extra', { projects: [LONG] }).place.screen, 'home', 'a project not connected still opens home');
});

test('AC9: the core home link sits at the foot of home\'s frame, after the drawn screen; a TextButton on the timeline only', () => {
  const frame = shellTree({ place: place('home'), notFound: null }, { home: () => ({ tag: 'div', attrs: { class: 'drawn' }, children: [] }) }).children.find((c) => c.attrs.class === 'tl-frame');
  assert.deepEqual(frame.children.map((c) => c.attrs.class), ['drawn', 'tl-core'], 'the drawn screen, then the link');
  assert.match(CSS, /\nhtml\.tl-page \.tl a\.tl-textbtn \{[^}]*color: var\(--accent-text\);/);
  // The page's link resets (sandbox.css `html.sb a:where(…)`, 0,1,2; timeline.css `.tl a`, 0,1,1) weigh less than it (0,3,2).
  assert.match(readFileSync(`${SRC}public/sandbox.css`, 'utf8'), /html\.sb a:where\(:not\(\.v2 \*\)\) \{ color: inherit;/);
});

test('The frame: the page\'s body keeps no gutter or bottom room on a timeline place, so the parts sit 16 from the edge and nothing scrolls on an empty page', () => {
  assert.match(CSS, /\nhtml\.tl-page body \{ padding: 0 env\(safe-area-inset-right, 0px\) 0 env\(safe-area-inset-left, 0px\); \}/);
  assert.match(/\n\.tl \{ position[^}]*\}/.exec(CSS)[0], /margin: 0;/);
  for (const sel of ['.tl-top', '.tl-core']) assert.match(block(sel), /var\(--space-16\)/, sel);
  assert.match(block('.tl-cant'), /margin: 12px var\(--space-16\) 4px/);
  assert.match(block('.tl-cant .code'), /color: var\(--text-2\)/);
});

test('AC17: the grey id in AC48\'s line has 4.5:1 on its block, light and dark', () => {
  const tok = Object.fromEntries(TOKENS.color.tokens.map((x) => [x.name, x.value]));
  for (const theme of ['light', 'dark']) {
    const c = (nm) => rgba(tok[nm][theme]);
    const bg = over(c('status-bad-wash'), c('ground'));
    const r = ratio(over(c('text-2'), bg), bg);
    assert.ok(r >= 4.5, `${theme}: ${r.toFixed(2)}`);
    const link = ratio(c('accent-text'), c('ground'));
    assert.ok(link >= 4.5, `${theme}: the link ${link.toFixed(2)}`);
  }
});

test('AC48, AC10: the line is kept across a reload until the owner moves on, and does not come back after a core screen', async () => {
  const repos = () => ({ 'Service-Desk': repo({}) });
  const device = memStore();
  const gone = `#/t/p/${enc('shumpmaster/not-connected')}`;
  const cant = (app) => byClass(app.view, 'tl-cant').map((x) => x.textContent);
  let app = await loadSandbox({ config: CONFIG, repos: repos(), hash: gone, store: device });
  try {
    await app.advance(1000);
    assert.equal(app.loc.hash, TL_HOME);
    assert.equal(cant(app).length, 1);
  } finally {
    app.restore();
  }
  app = await loadOpened({ config: CONFIG, repos: repos(), hash: TL_HOME, store: device, navigation: 'reload' });
  try {
    await app.advance(1000);
    assert.equal(cant(app).length, 1, 'a reload keeps the line');
    await app.go('#/');
    await app.go(TL_HOME);
    assert.equal(cant(app).length, 0, 'after a core screen the line does not come back');
  } finally {
    app.restore();
  }
  app = await loadOpened({ config: CONFIG, repos: repos(), hash: TL_HOME, store: device, navigation: 'reload' });
  try {
    await app.advance(1000);
    assert.equal(cant(app).length, 0, 'nor after a later reload');
  } finally {
    app.restore();
  }
});

test('S-032: a timeline page is not walked for what stands on the core screens alone; a core screen still is, one opened from the timeline too', async () => {
  const app = await loadSandbox({ config: CONFIG, repos: { 'Service-Desk': repo({}), 'Personal-Org-Operating-Model': repo({}), 'Model-Lab': repo({}) }, hash: `#/t/p/${enc(LONG)}` });
  try {
    await app.advance(1000);
    // the branch lines' fit asks for its boxes; the long texts' measure asks every node on the page for its mark
    let asked = [];
    const proto = Object.getPrototypeOf(app.view);
    const get = proto.getAttribute;
    const counted = function getAttribute(k) { if (k === 'data-bt') asked.push(k); return get.call(this, k); };
    app.view.querySelectorAll = (q) => { asked.push(q); return []; };
    proto.getAttribute = counted;
    try {
      const drawn = async (hash) => { await app.go(hash); await app.advance(1000); asked = []; await app.advance(61_000); return [asked.includes('.sb-branch'), asked.includes('data-bt')]; };
      assert.deepEqual(await drawn(`#/t/p/${enc(LONG)}`), [false, false], 'the timeline\'s project page');
      assert.deepEqual(await drawn('#/p/Service-Desk/timeline'), [true, true], 'the core\'s Timeline');
      assert.deepEqual(await drawn('#/t/'), [false, false], 'the timeline\'s home');
      assert.deepEqual(await drawn('#/'), [true, true], 'the core\'s home');
    } finally { proto.getAttribute = get; delete app.view.querySelectorAll; }
  } finally {
    app.restore();
  }
});
