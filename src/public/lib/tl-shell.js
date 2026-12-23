// The timeline's shell (S-020: AC10, AC17, AC48, AC9's link to the core home). Pure: it gives the shell as a tree of
// plain nodes, { tag, attrs, children } or a string, which the page turns into elements (src/public/timeline.js) and
// the checks' adapter reads as markup, words and controls. No DOM, no storage, no network.
//
// What it draws, from the frozen design (docs/design/library/components/TabBar, RoundButton, TopButton, ProjectStates;
// docs/design/mockups/timeline-v56-craft.html): the frame each place is drawn in, the tab bar of Desk and Needs you
// with the round Now button beside it and Back on a project's page, AC48's one line in ProjectStates' can't-read block,
// and on the timeline's home its one link to the core home (AC9). The screens inside the frame (home, Needs you, a
// project's page with its sheets and reader, the bell and Words) are handed in as `built`; one not built yet (More) has
// its frame drawn empty, with no words of its own.

import { tabsOf, TL_HOME, CORE_HOME } from './tl-address.js';

// Phosphor icons (MIT), as the library draws them: bold for controls, fill for the selected tab.
const ICONS = {
  'desk-off': 'M222.14,105.85l-80-80a20,20,0,0,0-28.28,0l-80,80A19.86,19.86,0,0,0,28,120v96a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V164h24v52a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V120A19.86,19.86,0,0,0,222.14,105.85ZM204,204H164V152a12,12,0,0,0-12-12H104a12,12,0,0,0-12,12v52H52V121.65l76-76,76,76Z',
  'desk-on': 'M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z',
  'needs-off': 'M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v92H179.31a19.86,19.86,0,0,0-14.14,5.86L147,168H109L90.83,149.86A19.86,19.86,0,0,0,76.69,144H52V52ZM52,204V168H75l18.14,18.14A19.86,19.86,0,0,0,107.31,192h41.38a19.86,19.86,0,0,0,14.14-5.86L181,168h23v36Z',
  'needs-on': 'M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V168H76.69L96,187.32A15.89,15.89,0,0,0,107.31,192h41.38A15.86,15.86,0,0,0,160,187.31L179.31,168H208v40Z',
  now: 'M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm0-148a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64Zm0,104a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z',
  back: 'M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z',
};

export const SHELL_WORDS = {
  // AC9: the core home is reached by one link from the timeline's home. v56 does not draw the link (the spec: "the
  // link and its place are not drawn in v56, so the place is checked by the Design reviewer against the library"); its
  // words are the ones open question 35 used for that home as it was put to the owner.
  coreHome: 'Today’s home',
  tabs: 'Tabs',
  now: 'Go to now', // the round button's name to a screen reader (S-027 AC11)
  back: 'Back',
};

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false) });

function icon(name, cls = 'i') {
  return n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));
}

/**
 * AC48's one line, in ProjectStates' can't-read block (dk-npcant), as a status the screen reader says: its plain words,
 * then any id after them in grey (PlainTitle). `line` is { words, code } (tl-address.js notFoundParts) or plain words.
 */
export function notFoundNode(line) {
  if (!line) return null;
  const { words, code } = typeof line === 'string' ? { words: line, code: null } : line;
  return n('div', { class: 'tl-cant', role: 'status', 'data-k': 'tl-not-found' }, n('p', {}, words, code ? [' ', n('span', { class: 'code' }, code)] : null));
}

/**
 * The tab bar (TabBar: Desk and Needs you) and, on a project's page, the round Now button (RoundButton). `badge` is home's count of what waits
 * (tl-home.js badgeOf: { count, more, label }): Needs you carries it as its badge and in its label for screen readers (AC18,
 * AC54: "Needs you, nothing waiting" once nothing waits and every project is read; no badge then).
 */
export function tabBarNodes(pl, badge = null, hasList = true, bar = null) {
  const tabs = tabsOf(pl).map((t) => {
    const b = t.id === 'needs' && badge ? badge : null;
    return n('a', { class: 'tl-tab', href: t.href, 'aria-label': b ? b.label : t.label, 'aria-current': t.current ? 'page' : 'false', 'data-k': `tl-tab-${t.id}` },
      icon(`${t.id}-off`, 'i off'), icon(`${t.id}-on`, 'i on'), b && b.count ? n('span', { class: 'tl-tbadge', 'aria-hidden': 'true' }, b.count > 99 ? '99+' : `${b.count}${b.more ? '+' : ''}`) : null);
  });
  // Now centres a project's list on its Now line (RoundButton; timeline.js takes the tap). It is drawn only where it does
  // that: v56 hides it on Needs you, and on home it does nothing, so none is drawn ("No dead control ships", S-020), nor on
  // a page that keeps no list (the portfolio's: `hasList` false), whose Now is in sight as it opens.
  const now = pl && pl.screen === 'project' && hasList ? n('button', { class: 'tl-round', type: 'button', 'aria-label': SHELL_WORDS.now, 'data-tonow': true, 'data-k': 'tl-round-now' }, icon('now')) : null;
  return [n('nav', { class: 'tl-tabbar', 'aria-label': SHELL_WORDS.tabs }, tabs), bar, now];
}

/**
 * The shell for a place: { place, notFound, desk }, notFound as resolvePlace's notFoundParts (or plain words), desk what
 * every page shows of the desk's own state: { banners (tl-home.js bannerNodes: Late, Stopped), badge (badgeOf), bar (S-028's: tl-home.js barNode, next after the tab bar in reading order), noList (a project's page that keeps no list) }.
 * Returns the tree's root, a `section.tl`. `built` names the screens whose own drawing exists, each a function of
 * (place, banners) that draws the banners itself under its own header (home, Needs you); the others are drawn as
 * empty frames with the banners at their top, above anything that waits (AC14, AC15: "every page shows").
 */
export function shellTree({ place, notFound, desk = null }, built = {}) {
  const banners = desk && Array.isArray(desk.banners) ? desk.banners : [];
  const screen = place.screen;
  const top = [];
  // Back, on a project's page, returns to the timeline's home (AC10); TopPills draws it with the rest of the row (piece 10).
  if (screen === 'project') top.push(n('a', { class: 'tl-circ', href: TL_HOME, 'aria-label': SHELL_WORDS.back, 'data-k': 'tl-back' }, icon('back')));
  const body = [];
  if (notFound) body.push(notFoundNode(notFound));
  const drawn = typeof built[screen] === 'function' ? built[screen](place, banners) : null;
  if (!drawn) body.push(banners);
  body.push(drawn || n('div', { class: 'tl-empty', 'data-screen': screen, 'aria-hidden': 'true' }));
  // AC9's one link to the core home sits at the foot of home's frame, after the drawn screen, never above where HomeHeader
  // goes (the Chief of Staff's ruling on the Design reviewer's round 1, finding 2).
  if (screen === 'home') body.push(n('p', { class: 'tl-core' }, n('a', { class: 'tl-textbtn', href: CORE_HOME, 'data-k': 'tl-core-home' }, SHELL_WORDS.coreHome)));
  return n('section', { class: 'tl', 'data-screen': screen },
    top.length ? n('header', { class: 'tl-top' }, top) : null,
    n('div', { class: 'tl-frame' }, body),
    tabBarNodes(place, desk ? desk.badge : null, !(desk && desk.noList), desk ? desk.bar : null));
}

// ---------- reading a tree (the adapter; tests) ----------
const VOID = new Set(['path']);
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escText(s).replace(/"/g, '&quot;');

/** The tree as markup. */
export function toHtml(node) {
  if (node == null) return '';
  if (typeof node === 'string') return escText(node);
  const attrs = Object.entries(node.attrs).filter(([, v]) => v != null && v !== false)
    .map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${escAttr(v)}"`)).join('');
  if (VOID.has(node.tag)) return `<${node.tag}${attrs}/>`;
  return `<${node.tag}${attrs}>${node.children.map(toHtml).join('')}</${node.tag}>`;
}

/** Every word the tree shows, in order (what is hidden from sight is left out; accessible names are not words shown). */
export function textOf(node) {
  if (node == null) return '';
  if (typeof node === 'string') return node;
  if (node.tag === 'svg' || node.attrs['aria-hidden'] === 'true' || node.attrs.hidden === true) return '';
  return node.children.map((c) => textOf(c).trim()).filter((s) => s !== '').join(' ');
}

const ROLE = { a: 'link', button: 'button', nav: null };
/** Every control: { label, role }, its accessible name (aria-label, else its words) and role. */
export function controlsOf(node, out = []) {
  if (node == null || typeof node === 'string' || node.attrs.hidden === true) return out;
  const role = node.attrs.role || ROLE[node.tag];
  if ((node.tag === 'a' || node.tag === 'button') && role) out.push({ label: node.attrs['aria-label'] || textOf(node), role, disabled: node.attrs.disabled === true });
  for (const c of node.children) controlsOf(c, out);
  return out;
}
