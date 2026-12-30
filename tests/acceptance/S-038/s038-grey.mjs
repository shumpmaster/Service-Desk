// What counts as grey when the end of all the grey is timed or drawn: one rule, for s038-measured.mjs and for the proof's
// page (s038-standin-page.mjs). Check author, from specs/S-038.md (frozen 2026-12-27, AC1: "all confirmed") and S-027 AC2,
// where the list is greyed and its grey goes. Not a test file; s038-grey.test.mjs tries it.
//   Counted: every dashed circle (`data-still`, S-055), every `.reading`, and every `.asread` (what keeps its grey as GitHub couldn't be read), on the page, whatever it is on: the page itself, a step, the line of what is folded in one, a
// heading, a mark of the map. Not counted: what stands in the "At work now" row, whose dot says that the desk reads GitHub
// for who is at work; no step rests on it. That row holds no step, and one that does, or stands in a step, is counted.
//   Against a grey by another name, on a step or a fold's line alone (not on a heading or the map), `marked` also counts a row that still says it is one of the
// first confirmed (`data-checked` goes with the last grey), and `drawn` gives how each step and each fold's line looks.
export const greys = () => {
  const STEP = '[data-event], [data-roll]';
  const atWork = (e) => { const w = e.closest('.tl-work, [data-k="tl-work"]'); return !!w && !w.querySelector(STEP) && !w.closest(STEP); };
  const clear = (c) => /rgba\(0, 0, 0, 0\)|transparent/.test(c); const own = (e) => e.tagName === 'svg' || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  window.__s038Greys = () => [...document.querySelectorAll('.reading, .asread, [data-still]')].filter((e) => !atWork(e));
  window.__s038Work = () => [...document.querySelectorAll('.reading')].some(atWork); // the desk still reads who is at work
  window.__s038Marked = () => document.querySelectorAll('[data-event][data-checked]').length;
  // For each step in sight: its words, and the colours of all in it, a fold's line too, with all that is taken from them.
  window.__s038Drawn = () => {
    const out = new Map(); const list = document.querySelector('[data-k="tl-list"]'); if (!list) return out; const faded = new Map(); const fade = (e) => { if (!e || e.nodeType !== 1) return ''; if (!faded.has(e)) { const c = getComputedStyle(e); faded.set(e, `${fade(e.parentElement)}${c.opacity === '1' ? '' : ` o${Number(c.opacity).toFixed(2)}`}${c.filter === 'none' ? '' : ` ${c.filter}`}`); } return faded.get(e); };
    for (const r of list.querySelectorAll('[data-event]')) { if (!r.getClientRects().length) continue; const l = []; for (const e of [r, ...r.querySelectorAll('*')]) { if (!e.getClientRects().length) continue; const c = getComputedStyle(e); if (own(e)) l.push(`${c.color}${fade(e)}`); if (!clear(c.backgroundColor)) l.push(`on ${c.backgroundColor}${fade(e)}`); } out.set(r.dataset.event, { words: r.textContent.replace(/\s+/g, ' ').trim(), look: l.join('; ') }); } return out;
  };
};
// When all the grey is gone, for a page whose list is whole: `end()` is asked at each draw, and gives the moment or null.
// The grey must be gone by its marks, and stay gone; and how the steps are drawn must then stand still, but for the 1.2
// seconds a fade may take. A step that changes its look later, its words the same, was still grey: the end is then that
// moment, and its name is kept in `late`. A look that still changes within the fade is kept in `fade`, in ms: by so much the
// end may be too early.
export const ending = () => {
  window.__s038Ending = (t) => {
    const FADE = 1200; const STILL = 3000; let at = null; let was = null; let last = 0; let timer = null; let checked = [];
    const look = () => { timer = null; if (at === null) return; const now = Date.now(); const d = window.__s038Drawn(); const other = was ? [...d].filter(([id, r]) => { const w = was.get(id); return w && w.words === r.words && w.look !== r.look; }).map(([id]) => id) : []; was = d; if (other.length) { last = now; if (now - at <= FADE) t.fade = now - at; else checked.push(...other); } if (now - at >= FADE && now - Math.max(last, at + FADE) >= STILL) { t.all = checked.length ? last : at; t.late = [...new Set(checked)]; return; } timer = setTimeout(look, 300); };
    return (clear) => { if (t.all) return; if (!clear) { at = null; was = null; last = 0; checked = []; if (timer) clearTimeout(timer); timer = null; return; } if (at === null) { at = Date.now(); t.work = window.__s038Work(); timer = setTimeout(look, 300); } };
  };
};
