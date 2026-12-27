// S-040's proof: the desk's own tl-float.js, changed as it is sent to the phone. `S040_DESK=right` hides the bar on home and
// changes nothing else; any other name also breaks one thing. Used only when S040_DESK is set. Check author. Not a test file.
const RULE = "return where.place.screen === 'needs' ? null : barNode(home, state());";
const HIDE = "['needs', 'home'].includes(where.place.screen)";
const SHUT = "[bar(), ...['[data-needs-open]', '[data-k=\"tl-tab-needs\"]']";
const FAULTS = {
  right: [],
  // the bar back for a moment on coming home from a project
  moment: [[RULE, `if (where.place.screen === 'home' && globalThis.__was === 'project') { setTimeout(() => { const b = bar(); if (b && at.place.screen === 'home') b.remove(); }, 80); globalThis.__was = 'home'; return barNode(home, state()); } globalThis.__was = where.place.screen; return ${HIDE} ? null : barNode(home, state());`]],
  // gone on a project's page too
  project: [[RULE, "return ['needs', 'home', 'project'].includes(where.place.screen) ? null : barNode(home, state());"]],
  // focus lost when the panel closes
  focus: [[SHUT, "[bar(), ...[]"]],
  // focus not brought to the tab when home's line went meanwhile
  tabfocus: [[SHUT, "[bar(), ...['[data-needs-open]']"]],
  // the spoken line gone on home
  mute: [["if (at.place.screen === 'needs') { untold.clear(); return; }", "if (['needs', 'home'].includes(at.place.screen)) { untold.clear(); return; }"]],
  // the drawn-back sliver left on home, with no name
  sliver: [[RULE, `if (where.place.screen === 'home') { const b = barNode(home, { ...state(), back: true }); if (b) { b.attrs = { ...b.attrs, class: 'tl-nbar back', 'aria-label': 'x', 'aria-hidden': 'true' }; } return b; } return where.place.screen === 'needs' ? null : barNode(home, state());`]],
  // the bar fades in where it comes
  late: [['const GLIDE = 150;', "if (typeof document !== 'undefined') { const f = new CSSStyleSheet(); f.replaceSync('.tl-nbar{animation:s040 .25s}@keyframes s040{from{opacity:0}}'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, f]; }\nconst GLIDE = 150;"]],
  // "1 new" lost on leaving home within its 3 seconds
  newslost: [['if (moved) {\n          st.back = false;', 'if (moved) {\n          st.news = 0;\n          st.back = false;']],
  // the bar comes to home while something is new
  news: [[RULE, "return where.place.screen === 'needs' || (where.place.screen === 'home' && !st.news) ? null : barNode(home, state());"]],
  // a panel kept open across a reload stays shut on home
  reload: [['queueMicrotask(() => open(true));', "queueMicrotask(() => { if (at.place.screen !== 'home') open(true); });"]],
};
export const names = Object.keys(FAULTS);
export async function over(context, which) {
  if (!FAULTS[which]) throw new Error(`S040_DESK is one of ${names.join(', ')}`);
  const subs = [...FAULTS[which]]; if (!subs.some(([a]) => a === RULE)) subs.push([RULE, `return ${HIDE} ? null : barNode(home, state());`]);
  await context.route('**/tl-float.js*', async (r) => { const a = await r.fetch(); let t = await a.text(); for (const [x, y] of subs) { if (t.split(x).length !== 2) { console.error(`the proof: tl-float.js no longer reads as it did: ${x}`); await r.abort(); return; } t = t.replace(x, () => y); } await r.fulfill({ response: a, body: t }); });
}
