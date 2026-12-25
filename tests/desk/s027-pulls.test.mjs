// S-027 AC2: a ready-made list loses its grey only once GitHub's pull requests are read at main's head, in a first opening
// and in one with a list kept: with that read answering, still out, and refused. The stand-in gives a pull request merged
// after the set was made, as the real desk's scheduler, server and page code read it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW, OLD, at, before, github, merged, opening, phoneOf } from './s027-opening.mjs';

for (const which of ['first', 'second']) {
  const begin = async (pulls) => {
    const phone = phoneOf();
    if (which === 'second') {
      const one = await opening(at - 1_800_000, github(OLD, before, { pulls: 'answers' }), phone);
      assert.equal((await one.look(5)).grey, false, 'the opening before it ends confirmed');
      await one.stop();
    }
    const say = { pulls };
    const gh = github(NEW, merged, say);
    return { gh, say, o: await opening(at, gh, phone) };
  };

  test(`S-027 AC2, a ${which} opening: the pull requests answer: the grey goes, and the merged one is on the list`, async () => {
    const { o } = await begin('answers');
    const v = await o.look(5);
    assert.deepEqual([v.grey, v.pull], [false, true]);
    await o.stop();
  });

  test(`S-027 AC2, a ${which} opening: the pull requests still out: the list stays grey, and goes once they are in`, async () => {
    const { gh, o } = await begin('out');
    for (const s of [5, 10]) { const v = await o.look(s); assert.equal(v.grey, true, `after ${s} s more`); assert.match(v.text, /As of [\d:]+ [ap]m(, checking for anything newer|\. The connection is slow, and the desk is still trying\.)/); } // the slow connection's words in their place, S-031 AC6
    gh.free();
    const v = await o.look(1);
    assert.deepEqual([v.grey, v.pull], [false, true]);
    await o.stop();
  });

  test(`S-027 AC2, a ${which} opening: the pull requests refused: the list stays grey and says why; they are asked for at each check, and it goes once they answer`, async () => {
    const { say, o } = await begin('refused');
    const v = await o.look(5);
    assert.equal(v.grey, true);
    assert.match(v.text, /As of .*\. Can’t read Service-Desk’s pull requests since .*, so it stays grey\./);
    assert.doesNotMatch(v.text, /checking for anything newer/);
    const n = say.asked;
    assert.equal((await o.look(60)).grey, true);
    assert.ok(say.asked > n && say.asked <= n + 2, `asked ${say.asked - n} more in a minute`);
    say.pulls = 'answers';
    const w = await o.look(61);
    assert.deepEqual([w.grey, w.pull], [false, true]);
    assert.doesNotMatch(w.text, /pull requests since/);
    await o.stop();
  });
}

test('S-027 AC5: the list lands while today\'s reading has a call out: no record\'s text is asked of GitHub twice', async () => {
  const say = { pulls: 'answers', hold: encodeURIComponent('research/Q-002.md') };
  const gh = github(NEW, merged, say);
  let land;
  const o = await opening(at, gh, phoneOf(), new Promise((r) => { land = () => r(null); }));
  await o.look(35);
  assert.ok(say.held, 'today\'s reading asks for the newer records');
  land();
  await o.look(5);
  say.hold = null;
  gh.free();
  const v = await o.look(5);
  assert.equal(v.grey, false);
  const twice = say.blobs.filter((b, i) => say.blobs.indexOf(b) !== i);
  assert.deepEqual(twice, []);
  await o.stop();
});
