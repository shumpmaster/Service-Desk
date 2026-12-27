// Loaded before the desk's drawing adapter (s035-lib.mjs, `drawn`): a case that hands over a list's events may hand over
// its phases, milestones and sprints too (`levels`), its sessions and its merges into other branches (`offMain`), as the
// list itself holds them, so that a real list is drawn under its own headings and a merge into a branch as what it is.
// The adapter's own way in takes the events alone. Check author, from specs/S-035.md. Not a test file.
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const SWAPS = [['{ events: c.events, sessions: [], levels: [] }', '{ events: c.events, sessions: c.sessions || [], levels: c.levels || [], offMain: c.offMain || [] }'], ['pageModel({ now: c.now, project: pl.project, events: read.events,', 'pageModel({ now: c.now, project: pl.project, offMain: read.offMain || [], events: read.events,']];
registerHooks({ load: (u, c, next) => { if (!/\/tests\/desk\/S-018\/view\.mjs$/.test(u)) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8'); for (const [had, has] of SWAPS) { if (!t.includes(had)) throw new Error('the setting: tests/desk/S-018/view.mjs no longer takes a case\'s events this way (s035-levels.mjs)'); t = t.replace(had, has); } return { format: 'module', source: t, shortCircuit: true }; } });
