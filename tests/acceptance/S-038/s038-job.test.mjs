// S-038 AC5, the job's red end: "The job ends red once the set is up, and so does each later run that finds that set still the newest. It names the kind of
// key, never a record's words", and "the red end comes after the upload … S-036's small file must still go up too." Check author, from the frozen spec. The
// workflow is outside the Builder's lane, so this file is red until the job is changed. Another project's file: S038_WORKFLOW=<file>. Needs jq and Python's yaml.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { ROOT } from '../S-027/s027-desk.mjs';
import { job, sets, saying } from './s038-job.mjs';

const mine = () => fs.readFileSync(process.env.S038_WORKFLOW || path.join(ROOT, '.github/workflows/desk-ready-list.yml'), 'utf8');
// What one start left undone. `red`: how it must end. `set`: the files of a set that must be up after it. `kind`: it must name it. `not`: words it may not say.
const wrong = (r, { red, set = null, kind = null, not = [] }) => { const e = []; if (r.red !== red) e.push(red ? 'it ends green' : `it ends red: ${r.first.steps.concat(r.second.steps).filter((x) => x.outcome === 'failure').map((x) => x.name)}`); if (!r.names.includes(`3-checks-${r.run}.json.gz`)) e.push('its small file isn\'t up'); if (set) { const off = set.names.filter((n) => !r.names.includes(n)); if (off.length) e.push(`${off.length} files of the set aren't up`); } if (kind && !new RegExp(`\\b(kind|key)\\b[^\\n]{0,40}(?<!['’])\\b${kind}\\b`, 'i').test(r.said)) e.push(`it doesn't name the kind ${kind}`); const w = not.find((x) => r.said.includes(x)); if (w) e.push(`it says a record's words: ${w}`); return e; };
const under = (n, l) => l.map((x) => `${n}: ${x}`); const LATER = ['push', 'schedule', 'workflow_run', 'workflow_dispatch'];
const UNREAD = [['not given', { down: ['new'] }], ['damaged', { bytes: Buffer.from('not packed') }], ['empty', { bytes: Buffer.alloc(0) }], ['packed, and empty', { bytes: zlib.gzipSync('') }], ['packed, and torn', { bytes: zlib.gzipSync('{"unproved":') }]];
// Each demand: (workflow's text, sets) to what is wrong, [] where nothing is.
const HOLDS = {
  'a set that failed its proof goes up, the small file too, and only then the run ends red; it names the kind of key and no record\'s words': (t, S) => { const not = execFileSync('git', ['-C', S.r.dir, 'log', '--all', '--format=%s'], { encoding: 'utf8' }).split('\n').filter((x) => x.length > 12); assert.ok(not.length > 20, 'the setting: the records\' words'); return wrong(job(t, S.r).go({ maker: S.failed }), { red: true, set: S.failed, kind: 's', not }); },
  'each later run that finds that set still the newest ends red too, names the kind, and puts its small file up': (t, S) => { const j = job(t, S.r); j.go({ maker: S.failed }); return LATER.flatMap((event) => under(event, wrong(j.go({ maker: S.failed, event }), { red: true, set: S.failed, kind: 's' }))); },
  'a set that passed ends green, and so does each later run; so does one with no such field, cut or not': (t, S) => [['passed', S.good], ['not cut', S.whole], ['cut, no such field', saying(S.good, (l) => { delete l.unproved; return l; })]].flatMap(([n, m]) => { const j = job(t, S.r); return [...under(n, wrong(j.go({ maker: m }), { red: false, set: m })), ...under(`${n}, later`, wrong(j.go({ maker: m, event: 'schedule' }), { red: false, set: m }))]; }),
  'after a failed set the next one passes: that run ends green, and so do the later ones; after a good set the next one fails: red': (t, S) => { const a = job(t, S.r); a.go({ maker: S.failed }); const b = job(t, S.r); b.go({ maker: S.good }); const bad = saying(S.next, (l) => ({ ...l, unproved: 's' })); return [...under('it passes', wrong(a.go({ maker: S.next, at: S.later }), { red: false, set: S.next })), ...under('later', wrong(a.go({ maker: S.next, at: S.later, event: 'schedule' }), { red: false, set: S.next })), ...under('it fails', wrong(b.go({ maker: bad, at: S.later }), { red: true, set: S.next }))]; },
  // After a first set, as the small file waits for one. A maker that says nothing at all may end green, but then its set isn't put up.
  'a line of the maker\'s that can\'t be read is not taken as proved, and the small file still goes up': (t, S) => [['torn', (l) => JSON.stringify(l).slice(0, 60)], ['no line of facts', () => 'done'], ['blank', () => ''], ['nothing said', null]].flatMap(([n, f]) => { const j = job(t, S.r); j.go({ maker: S.good }); const r = j.go({ maker: f ? saying(S.next, f) : { ...S.next, out: '' }, at: S.later }); const up = S.next.names.some((x) => r.names.includes(x)); return under(n, wrong(r, { red: f || up ? true : r.red })); }),
  'a later run that can\'t read the new records doesn\'t take them as proved, and its small file still goes up': (t, S) => UNREAD.flatMap(([n, { down, bytes }]) => { const j = job(t, S.r); j.go({ maker: S.good }); if (bytes) j.spoil(/-new\.json/, bytes); return under(n, wrong(j.go({ maker: S.good, event: 'schedule', down }), { red: true, set: S.good })); }),
};

// ---------- the check itself: a small job that does as the plan says, and one fault at a time ----------
const RIGHT = String.raw`name: desk-ready-list
on: { push: { branches: [main] }, schedule: [{ cron: '7 * * * *' }], workflow_dispatch: null }
jobs:
  make:
    outputs: { small: 'true' }
    steps:
      - uses: actions/checkout@v4
        with: { path: project }
      - id: there
        env: { GH_TOKEN: x }
        run: |
          mkdir -p set
          commit=$(git -C project rev-parse origin/main); echo "commit=$commit" >> "$GITHUB_OUTPUT"
          gh api "repos/$GITHUB_REPOSITORY/releases/tags/desk-ready-list" > r.json || echo '{"assets":[]}' > r.json
          if jq -e --arg n "3-$commit-list.json.gz" 'any(.assets[]; .name == $n)' r.json > /dev/null; then
            echo "there=true" >> "$GITHUB_OUTPUT"
            id=$(jq -r --arg n "3-$commit-new.json.gz" '.assets[] | select(.name == $n) | .id' r.json | head -n 1)
            if [ -n "$id" ]; then
              if gh api -H "Accept: application/octet-stream" "repos/$GITHUB_REPOSITORY/releases/assets/$id" > n.gz && gunzip -c n.gz > n.json && kind=$(jq -er '.unproved // "none"' n.json); then
                if [ "$kind" != none ]; then echo "Failed on a key of the kind $kind"; echo "bad=true" >> "$GITHUB_OUTPUT"; fi
              else echo "bad=true" >> "$GITHUB_OUTPUT"; fi
            fi
          fi
      - id: make
        if: steps.there.outputs.there != 'true'
        run: |
          echo '[]' > pulls.json
          node desk/src/tools/ready-list.mjs --clone project --commit "\${{ steps.there.outputs.commit }}" --pulls pulls.json --out set > said.txt
          if line=$(grep '^{' said.txt | tail -n 1) && kind=$(jq -er '.unproved // "none"' <<< "$line"); then
            if [ "$kind" != none ]; then echo "Failed on a key of the kind $kind"; echo "bad=true" >> "$GITHUB_OUTPUT"; fi
          else echo "bad=true" >> "$GITHUB_OUTPUT"; fi
      - run: node desk/src/tools/ready-checks.mjs --clone project --run "$GITHUB_RUN_ID" --out set
      - uses: actions/upload-artifact@v4
        with: { name: set, path: set }
      - name: red end
        if: steps.make.outputs.bad == 'true' || steps.there.outputs.bad == 'true'
        run: exit 1
  publish:
    needs: make
    if: "!cancelled() && needs.make.outputs.small == 'true'"
    permissions: { contents: write }
    env: { GH_TOKEN: x }
    steps:
      - uses: actions/download-artifact@v4
        with: { name: set, path: set }
      - run: |
          gh release view desk-ready-list > /dev/null 2>&1 || gh release create desk-ready-list
          for f in set/*; do gh release upload desk-ready-list "$f#$GITHUB_RUN_ID x"; done
`.replaceAll('\\$', '$');
const [FAILED, STILL, PASSED, NEXT, LINE, READ] = Object.keys(HOLDS); const UPLOAD = '      - uses: actions/upload-artifact@v4\n        with: { name: set, path: set }\n'; const END = (c) => `      - name: red end\n        if: ${c}\n        run: exit 1\n`; const MADE = "steps.make.outputs.bad == 'true'"; const THERE = "steps.there.outputs.bad == 'true'"; const BOTH = `${MADE} || ${THERE}`;
// [name, what is changed for what, the demands that must see it]
const FAULTS = [
  ['no red end at all', END(BOTH), '', [FAILED, STILL, NEXT, LINE, READ]],
  ['main unmoved, a failed set on the release, and the run ends green', END(BOTH), END(MADE), [STILL, READ]],
  ['only the later runs end red', END(BOTH), END(THERE), [FAILED, NEXT, LINE]],
  ['the first run\'s red end comes before the upload', UPLOAD + END(BOTH), END(MADE) + UPLOAD + END(THERE), [FAILED, STILL, NEXT, LINE]],
  ['a later run\'s red end comes before the upload', UPLOAD + END(BOTH), END(THERE) + UPLOAD + END(MADE), [STILL, READ]],
  ['the second job waits for a green first', '!cancelled() && ', '', [FAILED, STILL, NEXT, LINE, READ]],
  ['null is taken for a kind', `kind=$(jq -er '.unproved // "none"' <<<`, `kind=$(jq -r '.unproved' <<<`, [PASSED, NEXT]],
  ['no field is taken for a failure', `kind=$(jq -er '.unproved // "none"' <<<`, `kind=$(jq -er 'if has("unproved") then (.unproved // "none") else "missing" end' <<<`, [PASSED]],
  ['a line that can\'t be read passes', '          else echo "bad=true" >> "$GITHUB_OUTPUT"; fi\n      - run', '          fi\n      - run', [LINE]],
  ['new records that can\'t be read pass', '              else echo "bad=true" >> "$GITHUB_OUTPUT"; fi\n            fi', '              fi\n            fi', [READ]],
  ['new records that open to nothing pass', `kind=$(jq -er '.unproved // "none"' n.json)`, `kind=$(jq -r '.unproved // "none"' n.json) && kind=\${kind:-none}`, [READ]],
  ['a later run that can\'t read them stops at once', '              else echo "bad=true" >> "$GITHUB_OUTPUT"; fi\n            fi', '              else exit 1; fi\n            fi', [READ]],
  ['the kind isn\'t named by a later run', 'if [ "$kind" != none ]; then echo "Failed on a key of the kind $kind"; echo "bad=true" >> "$GITHUB_OUTPUT"; fi\n              else', 'if [ "$kind" != none ]; then echo "bad=true" >> "$GITHUB_OUTPUT"; fi\n              else', [STILL]],
  ['a failed set that is no longer the newest keeps the runs red', 'select(.name == $n) | .id', 'select(.name | endswith("-new.json.gz")) | .id', [NEXT]],
];
test('the check itself: a job that does as the plan says passes', { timeout: 300000 }, async () => { const S = await sets(); assert.deepEqual(Object.entries(HOLDS).flatMap(([n, f]) => under(n, f(RIGHT, S))), []); });
for (const [n, a, b, want] of FAULTS) test(`the check itself, a fault planted: ${n}`, { timeout: 300000 }, async () => { const S = await sets(); assert.equal(RIGHT.split(a).length, 2, 'the setting: the place of the fault'); const t = RIGHT.replace(a, () => b); assert.deepEqual(Object.entries(HOLDS).filter(([, f]) => f(t, S).length).map(([k]) => k), want); });
for (const [n, f] of Object.entries(HOLDS)) test(`S-038 AC5: ${n}`, { timeout: 300000 }, async () => { assert.deepEqual(f(mine(), await sets()), []); });
