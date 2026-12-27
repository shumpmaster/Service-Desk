// Loaded before the desk's drawing adapter (s035-lib.mjs, `drawn`): a case that hands over a list's events may hand over
// its phases, milestones and sprints too (`levels`), and its sessions, so that a real list is drawn under its own headings.
// The adapter's own way in takes the events alone. Check author, from specs/S-035.md. Not a test file.
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const HAD = '{ events: c.events, sessions: [], levels: [] }';
registerHooks({ load: (u, c, next) => { if (!/\/tests\/desk\/S-018\/view\.mjs$/.test(u)) return next(u, c); const t = fs.readFileSync(fileURLToPath(u), 'utf8'); if (!t.includes(HAD)) throw new Error('the setting: tests/desk/S-018/view.mjs no longer takes a case\'s events this way (s035-levels.mjs)'); return { format: 'module', source: t.replace(HAD, '{ events: c.events, sessions: c.sessions || [], levels: c.levels || [] }'), shortCircuit: true }; } });
