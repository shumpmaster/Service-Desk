// The timeline's screens on the page (S-020, M7): the shell for every place under `#/t/` (J13, AC48, AC10, AC17).
// The page's address parser (sandbox.js parseRoute) sends a first part `t` here before its fallback; every core
// address is the core screens' as before. This module draws the shell from src/lib/tl-shell.js's tree, opens the
// address against what the desk knows (src/lib/tl-address.js resolvePlace), and keeps the place on the device
// (src/lib/tl-place.js). The screens inside the frame come in M7's later pieces; until then their frames are empty.

import { resolvePlace, isTimelineAddress } from './lib/tl-address.js';
import { shellTree } from './lib/tl-shell.js';
import { keepAt, keptAt, readKept } from './lib/tl-place.js';

const SVG = 'http://www.w3.org/2000/svg';

/** The timeline's stylesheet, added once, the first time a timeline place is drawn (index.html stays as it is). */
export function ensureStyles() {
  try {
    if (document.querySelector('link[href="timeline.css"]')) return;
    const link = document.createElement('link');
    link.setAttribute('rel', 'stylesheet');
    link.setAttribute('href', 'timeline.css');
    document.head.append(link);
  } catch {
    // the shell still draws, on the page's own styles
  }
}

/** A shell tree's node as an element (svg in its own namespace); text as text. */
export function domOf(node, inSvg = false) {
  if (typeof node === 'string') return document.createTextNode(node);
  const svg = inSvg || node.tag === 'svg';
  const el = svg ? document.createElementNS(SVG, node.tag) : document.createElement(node.tag);
  for (const [k, v] of Object.entries(node.attrs)) {
    if (v == null || v === false) continue;
    el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of node.children) el.append(domOf(c, svg));
  return el;
}

// The line saying what could not be found stays on the place it opened until the owner moves on (AC48), across a reload
// too (AC10): it is kept on the device with the address it was said on, and goes once the owner opens any other place,
// a core screen among them.
export const SAID_KEY = 'desk-tl-said-v1';

/** Whether the page shows a timeline place for this address. */
export const isTimeline = isTimelineAddress;

/**
 * The timeline on one opening of the page, over the device's store (src/lib/store.js): what it holds lasts as long as
 * the page, so each opening starts from what the device kept. Returns { view, forgetSaid, keepPlace, restorePlace,
 * leftPlace }.
 */
export function createTimeline(store) {
  const said = { address: null, line: null };
  try {
    const v = store ? store.getJSON(SAID_KEY, null) : null;
    if (v && typeof v.address === 'string' && v.line && typeof v.line.words === 'string') Object.assign(said, { address: v.address, line: v.line });
  } catch {
    // nothing kept: no line
  }
  const saveSaid = () => {
    try {
      if (!store) return;
      if (said.address) store.setJSON(SAID_KEY, { address: said.address, line: said.line });
      else store.remove(SAID_KEY);
    } catch {
      // the line stays for this opening only
    }
  };
  const restored = new Set();
  const api = {
    /** The owner moved on (to any other place, or to a core screen): the line goes. */
    forgetSaid() {
      if (!said.address) return;
      Object.assign(said, { address: null, line: null });
      saveSaid();
    },
    /**
     * The timeline's place for an address, as the page draws it: { address, place, notFound, node }. `world` is what the
     * desk knows (resolvePlace's): the connected projects, and whether an event or a step is in the records read.
     */
    view(hash, world) {
      const r = resolvePlace(hash, world);
      if (r.notFoundParts) {
        Object.assign(said, { address: r.address, line: r.notFoundParts });
        saveSaid();
      } else if (said.address !== r.address) api.forgetSaid();
      const notFound = said.address === r.address ? said.line : null;
      ensureStyles();
      return { ...r, notFound, node: domOf(shellTree({ place: r.place, notFound })) };
    },
    /** Keep where the owner is on this place (its scroll), on this device only (AC10). */
    keepPlace(address) {
      try {
        keepAt(store, address, { y: typeof window !== 'undefined' ? window.scrollY || 0 : 0 });
      } catch {
        // the device's storage can't be written: the place is still the address
      }
    },
    /** Once per address opened, put the owner back where they were on it (the scroll kept on this device). */
    restorePlace(address) {
      if (restored.has(address)) return;
      restored.add(address);
      try {
        const k = keptAt(readKept(store), address);
        if (k.y && typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, k.y);
      } catch {
        // nothing kept, or storage unreadable: the place opens at its top
      }
    },
    /** Forget which addresses were put back, so an address opened again restores its place again. */
    leftPlace(address) {
      restored.delete(address);
    },
  };
  return api;
}
