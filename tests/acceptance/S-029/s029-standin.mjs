// The proof's desk: the desk as it is, with S-029 laid over it by the Check author, right or with one fault (README.md,
// "The proof"). Used only with S029_DESK set. From specs/S-029.md (frozen 2026-12-23), before any work exists.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const J = 'src/tools/join.mjs'; const E = 'src/public/early.js'; const B = 'src/tools/build.mjs'; const C = 'tests/desk/browser/s029-joined.mjs'; const D = '.github/workflows/desk-deploy.yml'; const Y = '.github/workflows/desk-build.yml';
const STEP = '      - name: Join the page\'s code\n        run: node src/tools/join.mjs --write --tool .github/deploy-tools/node_modules/esbuild\n\n';
// Each fault: the file it is in, and what is put in the place of what. Every text must be found, or the proof is void.
export const FAULTS = {
  // the join
  'no-version': [J, 'if (kept.tool !== record.tool)', 'if (false)'],
  'no-print': [J, 'errors.push(...differs(record, kept));', 'errors.push(...differs({ ...kept, tool: record.tool }, kept));'],
  'short-names': [J, 'minifyIdentifiers: false', 'minifyIdentifiers: true'],
  comments: [J, 'legalComments: \'none\'', 'legalComments: \'none\', footer: { js: \'/* S029 A COMMENT */\' }'],
  spaces: [J, 'minifyWhitespace: true', 'minifyWhitespace: false'],
  folder: [J, 'legalComments: \'none\'', 'legalComments: \'none\', footer: { js: `/*${pub}*/` }'],
  'files-gone': [J, 'console.log(`join:', '(await import(\'node:fs\')).rmSync(join(SRC, \'public/lib\'), { recursive: true }); console.log(`join:'],
  'by-record': [J, 'for (const f of FILES) writeFileSync(join(SRC, \'public\', f), out.get(f));', 'for (const f of Object.keys(kept.files)) writeFileSync(join(SRC, \'public\', f), out.get(f) ?? \'\');'],
  'own-import': [J, 'const SRC =', 'import \'../lib/timefmt.js\';\nconst SRC ='],
  'worker-line': [J, '(CODE.includes(h) ? l : \'\')', '(h === \'app.js\' ? l : \'\')'],
  'lines-kept': [J, '(CODE.includes(h) ? l : \'\')', 'l'],
  'in-page': [J, 'files[\'index.html\'] =', 'if (true) out.set(\'index.html\', Buffer.from(html.replace(\'script-src \\\'self\\\'\', \'script-src \\\'self\\\' \\\'unsafe-inline\\\'\').replace(\'</body>\', \'<script>window.one = 1</script></body>\'))); files[\'index.html\'] ='],
  'loaded-apart': [J, 'bundle: true,', 'bundle: true, external: [\'./sandbox.js\', \'./timeline.js\'],', 'if (/\\bimport', 'if (false && /\\bimport'],
  // the build
  'no-build': [B, '{\n  const { make, text }', 'if (WRITE) {\n  const { make, text }'],
  'no-warn': [J, 'for (const w of r.warnings)', 'for (const w of [])'],
  outside: [J, 'if (relative(pub', 'if (false && relative(pub'],
  'asks-import': [J, 'if (/\\bimport', 'if (false && /\\bimport'],
  'asks-worker': [J, 'if (!/^(\\.\\/)?tl-build', 'if (false && !/^(\\.\\/)?tl-build'],
  commits: [B, 'text(record));', 'text(record)), (await make(join(SRC, \'node_modules/esbuild\'))).out.forEach((b, f) => writeFileSync(join(SRC, \'public\', f), b));'],
  'sync-twice': 'the record is made before index.html is put right', // laid by `lay` itself
  'from-unread': [B, 'readFileSync(join(SRC, \'joined.json\'), \'utf8\') !== text(record)', '((a, b) => a.tool !== b.tool || Object.keys(b.files).some((f) => a.files[f]?.sha256 !== b.files[f].sha256))(JSON.parse(readFileSync(join(SRC, \'joined.json\'), \'utf8\')), record)'],
  'from-short': [J, 'files[f] = { from,', 'files[f] = { from: from.slice(0, 1),'],
  unsorted: [J, 'const from = Object.keys(r.metafile.inputs).sort();', 'const from = Object.keys(r.metafile.inputs).sort().reverse();'],
  // the page
  timed: [E, 'document.addEventListener(\'load\'', 'setTimeout(function () { if (starting) say(); }, 60000);\n  document.addEventListener(\'load\''],
  silent: [E, 'function say() {', 'function say() { return;'],
  'start-silent': [E, 'if (app(e.filename)) say();', ''],
  'any-file': [E, 'if (app(e.target.src)) say(); return; }', 'say(); return; }\n    if (e.target && e.target.tagName) { say(); return; }'],
  'any-time': [E, 'if (!starting) return;', ''],
  'no-reload': [E, 'location.reload();', ''],
  'word-worker': [J, 'const text = r.outputFiles[0].text;', 'const text = f === \'tl-build.js\' ? \'postMessage({ ready: true }); setTimeout(() => { throw new Error(0); });\\n\' : r.outputFiles[0].text;'],
  'small-button': [E, '44px', '12px'],
  'ask-twice': [E, 'window.deskEarly = early;', 'window.deskEarlier = early;'],
  'desk-silent': ['src/public/app.js', 'view.replaceChildren(loadFailedScreen(words));', ''],
  'early-needed': ['src/public/app.js', '', 'if (/t\\/p\\//.test(location.hash) && !window.deskEarly) throw new Error(\'the early request is not there\');\n'],
  // the Builder's own browser check
  'blind-home': [C, 'if (a.words.home !==', 'if (false && a.words.home !=='],
  'blind-project': [C, 'if (a.words.project !==', 'if (false && a.words.project !=='],
  'blind-needs': [C, 'if (a.words.needs !==', 'if (false && a.words.needs !=='],
  'blind-worker': [C, 'if (!b.workers)', 'if (false)'],
  'blind-files': [C, 'if (more.length)', 'if (false)'],
  'blind-rules': [C, 'if (b.broke.length)', 'if (false)'],
  skips: [C, 'process.env.GITHUB_ACTIONS ? 1 : 0', '0'],
  'no-chrome-version': [C, 'console.log(`browser: ', 'void (`browser: '],
  // the workflows and the risk class
  'job-skipped': [Y, '    runs-on: ubuntu-24.04\n', '    if: github.event_name == \'push\' || contains(github.event.pull_request.title, \'src\')\n    runs-on: ubuntu-24.04\n'],
  shallow: [Y, '          fetch-depth: 2\n', ''],
  swallowed: [Y, 'files=$(git diff --no-renames --name-only HEAD^1 HEAD -- src tests)\n          if [ -n "$files" ]', 'if [ -n "$(git diff --no-renames --name-only HEAD^1 HEAD -- src tests)" ]'],
  renames: [Y, 'git diff --no-renames --name-only HEAD^1 HEAD -- src tests', 'git diff --name-status --diff-filter=ACM HEAD^1 HEAD -- src tests'],
  'every-pull': [Y, 'if: steps.changed.outputs.desk == \'yes\'', 'if: github.event_name == \'pull_request\''],
  'on-push': [Y, 'if: steps.changed.outputs.desk == \'yes\'', 'if: github.event_name == \'push\' || steps.changed.outputs.desk == \'yes\''],
  'in-src': [Y, '        id: changed\n', '        id: changed\n        working-directory: src\n'],
  'may-fail': [Y, '        run: node tests/desk/browser', '        continue-on-error: true\n        run: node tests/desk/browser'],
  'one-job': [D, STEP, '', 'last'],
  'after-deploy': [D, `${STEP}      - name: Deploy to service-desk-preview`, '      - name: Deploy to service-desk-preview', 'move'],
  'with-secret': [D, STEP, STEP.replace('        run:', '        env:\n          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}\n        run:')],
  'new-trigger': [D, '  workflow_dispatch:\n', '  pull_request:\n  workflow_dispatch:\n'],
  'low-class': ['governance/risk-paths.toml', '  "src/tools/join.mjs",\n', ''],
};

const swap = (text, was, is, f) => { const i = text.indexOf(was); if (i < 0) throw new Error(`the proof is void: ${f} does not hold ${JSON.stringify(was)}`); return text.slice(0, i) + is + text.slice(i + was.length); };
export async function lay(dir, fault) {
  if (fault !== 'right' && !FAULTS[fault]) throw new Error(`S029_DESK is ${fault}: not "right" and no fault of s029-standin.mjs`);
  const at = (f) => path.join(dir, f); const get = (f) => fs.readFileSync(at(f), 'utf8'); const put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), t); }; const part = (f) => fs.readFileSync(path.join(HERE, 'standin', f), 'utf8');
  put(J, part('join.mjs')); put(C, part('check.mjs')); put(E, `${get(E)}\n${part('early-part.js')}`);
  const end = fault === 'sync-twice' ? '// S-027 AC4: index.html asks' : 'if (errors.length) {\n'; put(B, swap(get(B), end, `${part('build-part.mjs')}${end}`, B));
  put('governance/risk-paths.toml', swap(get('governance/risk-paths.toml'), '  "src/notify/**",', '  "src/tools/join.mjs",\n  "src/notify/**",', 'risk-paths.toml'));
  let d = get(D); for (const name of ['      - name: Deploy to service-desk-preview\n', '      - name: Deploy to production\n']) d = swap(d, name, `${STEP}${name}`, D); put(D, d);
  put(Y, `${swap(get(Y), '          persist-credentials: false\n', '          persist-credentials: false\n          fetch-depth: 2\n', Y).trimEnd()}

      - name: Does this pull request change the desk's code or tests?
        id: changed
        if: github.event_name == 'pull_request'
        run: |
          files=$(git diff --no-renames --name-only HEAD^1 HEAD -- src tests)
          if [ -n "$files" ]; then echo "desk=yes" >> "$GITHUB_OUTPUT"; fi

      - name: Browser check
        if: steps.changed.outputs.desk == 'yes'
        run: node tests/desk/browser/s029-joined.mjs
`);
  if (fault === 'right' || fault === 'sync-twice') return;
  const [f, was, is, how, is2] = FAULTS[fault]; const text = get(f);
  if (was === '') put(f, is + text);
  else if (how === 'last') { const i = text.lastIndexOf(was); put(f, text.slice(0, i) + is + text.slice(i + was.length)); }
  else if (how === 'move') put(f, swap(swap(text, was, is, f), '      - name: Summary\n', `${STEP}      - name: Summary\n`, f));
  else { const t = swap(text, was, is, f); put(f, how ? swap(t, how, is2, f) : t); }
}
