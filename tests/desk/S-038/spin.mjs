// The desk where nothing of today's reading can go on and a list's head stands with its new records in (tests/desk/s038-other-list.test.mjs):
// it says so and ends; one that spins never does. Not a test file.
import { copy, push, story } from '../../acceptance/S-038/s038-story.mjs';
import { close, isCut, open, SD, setOf } from '../../acceptance/S-038/s038-desk.mjs';
import { longList } from './long-list.mjs';

const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' });
const answer = await longList(set, new Promise(() => {})); const late = new Promise((k) => { globalThis.lateList = k; });
// GitHub gives none of main's commits by the page: today's reading, begun after 30 seconds with no list, has nothing it can ask for
const none = (g) => { const all = g.fetch; g.fetch = (i, o, c) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); return /\/commits$/.test(u.pathname) && !u.searchParams.has('path') ? new Response('{}', { status: 502 }) : all(i, o, c); }; };
const d = await open(x, set, { hold: ['reads'], before: none, onCall: async (c, p) => { if (c.path !== '/api/ready' || c.query.part !== 'list' || !c.query.project.endsWith(SD)) return null; await p.hold(late); return answer(); } });
for (let i = 0; i < 70; i += 1) await d.pass(1000); // past the 30 seconds, and into a check with calls to spare
const fell = d.calls.some((c) => c.path === '/api/blobs' && (c.body.page || []).some((i) => i.k === 'list'));
globalThis.lateList(); for (let i = 0; i < 20; i += 1) await d.pass(1000);
if (!fell || !d.ready('new').length) throw new Error(`the setting: today's reading ${fell}, new records asked for ${d.ready('new').length}`);
console.log('head, new records, fallback'); close(); process.exit(0);
