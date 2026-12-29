# patch.py <copy> <causes>: puts a trial's change into the unjoined page of a throwaway copy. Never the product.
import sys
copy, which = sys.argv[1:3]; P = f'/dev/shm/b50/{copy}/src/public.src/'
def put(f, *pairs):
    s = open(P + f, encoding='utf8').read()
    for a, b in pairs:
        if s.count(a) != 1: raise SystemExit(f'{f}: {s.count(a)} times: {a[:80]}')
        s = s.replace(a, b)
    open(P + f, 'w', encoding='utf8').write(s)
if 'a' in which:  # the packed list is opened once, as it comes, while the code is still on its way
    put('early.js',
        ("        early.headers = res.headers;\n", """        early.headers = res.headers;
        var opened = null; // the packed list, opened here once as its pieces come: { pieces, onPiece, done }
        if (res.headers.get('x-ready-packed') === '1') {
          try {
            var ds = new DecompressionStream('brotli');
            var w = ds.writable.getWriter();
            var from = ds.readable.getReader();
            w.closed.catch(function () { /* told by done */ });
            opened = early.opened = { pieces: [], onPiece: null, w: w };
            opened.done = from.read().then(function next(x) {
              if (x.done) return true;
              opened.pieces.push(x.value);
              if (opened.onPiece) opened.onPiece(x.value);
              return from.read().then(next);
            }).catch(function () { return false; });
          } catch (e) { opened = null; }
        }
"""),
        ("bytes(); parts.push(x.value); n += x.value.length;", "bytes(); parts.push(x.value); n += x.value.length; if (opened) for (var i = 0; i < x.value.length; i += 8192) w.write(x.value.subarray(i, i + 8192)).catch(function () { /* told by done */ });"),
        ("          var at = 0;\n", "          var at = 0;\n          if (opened) w.close().catch(function () { /* told by done */ });\n"),
        ("return { status: 200, headers: res.headers, bytes: out };", "return { status: 200, headers: res.headers, bytes: out, opened: opened, sha: opened && crypto.subtle.digest('SHA-256', out) };"))
    put('lib/readyset.js',
        ("      reader = createHeadReader(named, (head) => onHead({ named, head }));", "      reader = createHeadReader(named, (head) => onHead({ named, head }), began && began.opened);"),
        ("return { ok: true, bytes: r.bytes, named, silent", "return { ok: true, bytes: r.bytes, named, opened: r.opened || null, sha: r.sha || null, silent"),
        ("await checkReady(r.bytes, r.named)", "await checkReady(r.bytes, r.named, r)"))
    put('lib/ready.js',
        ("export async function checkReady(bytes, named) {", "export async function checkReady(bytes, named, { opened = null, sha = null } = {}) {"),
        ("must(await sha256Of(bytes) === named.sha256,", "must((sha ? hex(await sha) : await sha256Of(bytes)) === named.sha256,"),
        ("try { text = await openText(bytes, named.packed ? 'brotli' : 'gzip'); }", "try { if (opened) { if (!await opened.done) throw new Error('it does not open'); text = await new Blob(opened.pieces).text(); } else text = await openText(bytes, named.packed ? 'brotli' : 'gzip'); }"),
        ("export function createHeadReader(named, onHead) {", "export function createHeadReader(named, onHead, opened = null) {"),
        ("  const stop = () => { if (!over) { over = true; if (writer) writer.abort().catch(() => {}); } };\n", """  const stop = () => { if (!over) { over = true; if (writer) writer.abort().catch(() => {}); if (opened) opened.onPiece = null; } };
  if (opened) {
    // early.js opens it already: its pieces are read, those that came before too
    const line = []; let wake = null; let end = false;
    const give = (value) => { line.push(value); if (wake) { wake(); wake = null; } };
    for (const p of opened.pieces) give(p);
    opened.onPiece = give; opened.done.then(() => { end = true; if (wake) wake(); });
    read({ read: async () => { while (!line.length && !end) await new Promise((k) => { wake = k; }); return line.length ? { value: line.shift(), done: false } : { done: true }; } }).catch(() => {}).then(stop);
    return { piece() {}, stop, get gave() { return gave; } };
  }
"""))
if 'b' in which:  # no drawing without rows while the list is in hand, and no wait for the phone's store, which early.js has asked already
    put('early.js', ("    early.done = kept.then(function (is) {\n", "    early.done = kept.then(function (is) {\n      early.none = !is; // this phone keeps no read of it\n"),
        ("          return { status: 200, headers: res.headers, bytes: out", "          early.whole = true;\n          return { status: 200, headers: res.headers, bytes: out"))
    put('lib/scheduler.js',
        ("      if (pageStore.remove) for (const old of oldPageStoreNames(st.project.name)) { try { Promise.resolve(pageStore.remove(old)).catch(() => {}); } catch { /* nothing kept to delete */ } }\n      return pageStore.load(pageStoreName(st.project.name));",
         "      const clean = () => { if (pageStore.remove) for (const old of oldPageStoreNames(st.project.name)) { try { Promise.resolve(pageStore.remove(old)).catch(() => {}); } catch { /* nothing kept to delete */ } } };\n      const early = opts.ready && opts.ready.early;\n      if (early && early.none && early.repo === st.project.repo) { clock.setTimeout(clean, 3000); return null; }\n      const got = pageStore.load(pageStoreName(st.project.name)); clean(); return got;"),
        ("      const own = homeLists && !st.keptFirst && !holdsList(st) ? await homeLists.kept(st.project.name) : null;", "      const early = opts.ready.early;\n      const own = homeLists && !st.keptFirst && !holdsList(st) && !(early && early.none && early.repo === st.project.repo) ? await homeLists.kept(st.project.name) : null;"))
    s = open(P + 'sandbox.js', encoding='utf8').read(); n = s.count('  boot(render, desk);'); print('boot found', n)
    put('sandbox.js', ("  boot(render, desk);", """  const early = window.deskEarly;
  if (early && early.none && early.whole && nav.route.kind === 'tl' && location.hash === `#/t/p/${encodeURIComponent(early.repo.split('/')[1])}`) {
    // the list is in hand: the page is first drawn with its rows, or as it is after 2 seconds
    const real = render; let first = true; const go = () => { if (first) { first = false; render = real; real(); } };
    const name = early.repo.split('/')[1];
    render = () => { const st = desk.states.get(name); if (st.firstBuilt || st.headBuilt) go(); };
    clock.setTimeout(go, 2000);
    desk.start(); desk.wantPage(name);
  } else boot(render, desk);"""))
