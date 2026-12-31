// S-038 AC3, S-020 AC55: the old records are held back, each request for them ends after half a minute with nothing of it here, and the
// three tries are spent: a handover's lines go on saying "not read yet", in the list and in its record, till they are read. On the Check
// author's stand-ins (tests/acceptance/S-038/s038-desk.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, story } from '../acceptance/S-038/s038-story.mjs';
import { close, isCut, newest, open, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const says = (e) => (e.text != null ? e.text : (e.children || []).map(says).join(' ')).replace(/\s+/g, ' ');
const LINES = ['Got done', 'You ruled', 'Still open', 'Next starts with']; const SLOW = 'The connection is slow, and the desk is still trying.';

test('the old records are held back till the three tries for them are spent: a handover\'s lines are not read yet all the while, and are there once it is read', { timeout: 300000 }, async () => {
  const s = story(); const set = isCut(await setOf(s)); let held = []; let shut = true; let spent = 0; let own = false; // `own`: the page's own reading is held back as well
  const d = await open(copy(s), set, { onCall: async (c, p) => {
    const old = c.path === '/api/ready' && c.query.part === 'reads'; if (!shut || !(old || (own && c.path === '/api/blobs'))) return null;
    await p.hold(new Promise((k) => { held.push(k); })); if (old && shut) spent += 1; return shut ? new Response('', { status: 504 }) : null;
  } });
  const free = () => { const all = held; held = []; for (const k of all) k(); };
  await newest(d); own = true; const first = d.rows().find((r) => /handover/.test(r.attrs['data-event']) && /not read yet/.test(says(r))); assert.ok(first, 'the setting: no handover whose text is an old record');
  const id = first.attrs['data-event']; const row = () => says(d.rows().find((r) => r.attrs['data-event'] === id)); const card = async () => { await d.card(SD, id.split('/').slice(2).join('/')); return says(d.by('role', 'dialog').at(-1)); };
  const waits = (words, where) => { for (const h of LINES) assert.match(words, new RegExp(`${h}: +not read yet`), `${where}, ${spent} tries spent`); };
  let slow = false; for (let i = 0; i < 24 && !(spent >= 3 && slow); i += 1) { waits(row(), 'its row'); await d.pass(30000); slow = spent >= 3 && d.text().includes(SLOW); if (!slow) { free(); await d.pass(1000); } }
  assert.ok(spent >= 3 && slow, `the setting: ${spent} tries spent, the slow connection ${slow ? '' : 'not '}said`);
  waits(row(), 'its row'); waits(await card(), 'its record');
  shut = false; free(); await whole(d); assert.doesNotMatch(row(), /not read yet/); assert.match(row(), /Got done: +A sample/); assert.doesNotMatch(await card(), /not read yet/);
});
