// The first part of a project's ready-made list, asked for as the page starts, before the desk's own code has loaded
// (spec S-027, AC4). A script of its own, with nothing to import, so nothing goes before its request. Only where the
// address names a project's page and this device keeps no read of it, whole or not: where it keeps one never finished, the
// desk asks for the list itself once its code runs. The desk takes this request over (lib/readyset.js).
// VERSION, the store's name and the kept lists' names are lib/ready.js's, lib/store.js's and lib/scheduler.js's own;
// tests/desk/s027-loading.test.mjs fails where they differ. The request ends only once 30 seconds have passed with nothing
// of it arriving, the page's hidden time left out (S-033 AC1), as lib/readyset.js's own do; tests/desk/ready-quiet.test.mjs
// holds both to it.
(function () {
  'use strict';
  // The worker's file (tl-build.js) is asked for here, ahead, but not on a project's page while its list is coming: nothing in the first
  // rows needs it, and on a weak signal it would hold them up. There the page asks for it once app.js runs: as the first rows are drawn
  // (timeline.js warmBuilder), or here, by app.js's word, 10 seconds after it began. `own`: the page has asked for it itself.
  var asked = false;
  var worker = function (own) {
    if (asked || typeof document === 'undefined') return;
    asked = true;
    if (own === true) return;
    try {
      var l = document.createElement('link');
      l.setAttribute('rel', 'modulepreload');
      l.setAttribute('fetchpriority', 'low');
      l.setAttribute('href', 'tl-build.js');
      document.head.append(l);
    } catch (e) { /* the page asks for it itself */ }
  };
  var VERSION = 3;
  var DB = 'desk-page-reads';
  var STORE = 'reads';
  var FORM = 4;
  var QUIET_MS = 30000; // lib/readyset.js's own
  var OWNER = 'shumpmaster';
  var NO_LIST = 'shumpmaster/portfolio'; // the entry of config/projects.json that runs no model: its page is read straight from GitHub (S-036 AC7)
  var WHOLE_ONLY = 'desk-packed-list-whole-only'; // lib/ready.js's: this phone gives nothing of a packed list before it is all in
  try {
    var m = /^#\/t\/p\/([^/?]+)/.exec(location.hash);
    if (!m) return worker();
    var repo = decodeURIComponent(m[1]);
    // an address may name a project by its name alone (J13)
    if (repo.indexOf('/') < 0) repo = OWNER + '/' + repo;
    if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repo) || repo === NO_LIST) return worker();
    var early = { repo: repo, at: Date.now(), last: null, onBytes: null, headers: null, parts: null, onPart: null, kept: null, done: null, end: null, worker: worker };
    var name = repo.split('/')[1];
    // whether a list is kept: only that it is there is looked at, so it takes a few milliseconds
    var kept = new Promise(function (ok) {
      try {
        if (!window.indexedDB) return ok(false);
        var req = indexedDB.open(DB, 1);
        req.onupgradeneeded = function () { try { req.result.createObjectStore(STORE); } catch (e) { /* already there */ } };
        req.onerror = req.onblocked = function () { ok(false); };
        req.onsuccess = function () {
          try {
            var got = req.result.transaction(STORE, 'readonly').objectStore(STORE).getKey(name + '#page-v' + FORM);
            got.onsuccess = function () { ok(got.result !== undefined); req.result.close(); };
            got.onerror = function () { ok(false); };
          } catch (e) { ok(false); }
        };
      } catch (e) { ok(false); }
    });
    // S-037: the packed list, where this phone opens one, and piece by piece
    var packed = false;
    try { packed = Boolean(new DecompressionStream('brotli')); } catch (e) { /* it can't */ }
    try { if (localStorage.getItem(WHOLE_ONLY) === 'true') packed = false; } catch (e) { /* nothing is kept */ }
    var since = 0; // when the 30 seconds last began
    var ctl = null;
    var over = false;
    early.end = function () { over = true; if (ctl) ctl.abort(); }; // the desk wants it no longer
    var bytes = function () { since = early.last = Date.now(); if (early.onBytes) early.onBytes(); };
    early.kept = kept;
    early.done = kept.then(function (is) {
      if (is || over) { worker(); return null; }
      ctl = new AbortController();
      var page = typeof document === 'undefined' ? null : document;
      var timer = null;
      var up = false; // the time was up at the last look: it looks once more a second later, then ends
      var look = function () {
        var left = since + QUIET_MS - Date.now();
        if (left <= 0 && up) { ctl.abort(); return; }
        up = left <= 0;
        timer = setTimeout(look, up ? 1000 : left);
      };
      var turn = function () {
        clearTimeout(timer);
        since = Date.now();
        up = false;
        if (!page || !page.hidden) look();
      };
      if (page) page.addEventListener('visibilitychange', turn);
      turn();
      return fetch('/api/ready?project=' + encodeURIComponent(repo) + '&version=' + VERSION + '&part=list' + (packed ? '&packed=1' : ''),
        { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', priority: 'high', signal: ctl.signal }).then(function (res) {
        bytes();
        if (res.status !== 200) return { status: res.status, headers: res.headers, bytes: null };
        // S-032: the desk reads the list's head from the pieces, those that came before it had loaded too
        var parts = early.parts = [];
        early.headers = res.headers;
        var n = 0;
        var r = res.body.getReader();
        return r.read().then(function next(x) {
          if (!x.done) { bytes(); parts.push(x.value); n += x.value.length; if (early.onPart) early.onPart(x.value); return r.read().then(next); }
          var out = new Uint8Array(n);
          var at = 0;
          parts.forEach(function (p) { out.set(p, at); at += p.length; });
          return { status: 200, headers: res.headers, bytes: out };
        });
      }).catch(function () { return null; }).then(function (r) {
        clearTimeout(timer);
        if (page) page.removeEventListener('visibilitychange', turn);
        if (!r || !r.bytes) worker(); // no list comes: the page builds its own
        return r;
      });
    });
    window.deskEarly = early;
  } catch (e) { worker(); /* the desk asks for the list itself */ }
}());

// The failed-load screen where app.js itself fails (spec S-029, AC4). With the page's code in one file, app.js can't say
// that it didn't come, so this file does: only when the browser reports that app.js failed to load, or that it failed as
// it started. Never because time has passed: on a slow connection it may still be coming. The screen is app.js's own
// (loadFailedScreen; S-001 AC89 (h), AC91 (k)); tests/desk/ac91-glance-load.test.mjs holds both to it.
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var WORDS = "The desk couldn't load.";
  var SVG = 'http://www.w3.org/2000/svg';
  var starting = true;
  var isApp = function (address) { try { return new URL(address, document.baseURI).pathname === '/app.js'; } catch (e) { return false; } };
  var make = function (el, attrs, children) {
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    children.forEach(function (c) { el.append(c); });
    return el;
  };
  function say() {
    starting = false;
    var view = document.getElementById('view');
    var state = document.getElementById('screen-state');
    var foot = document.getElementById('foot');
    if (state) { state.textContent = WORDS; state.className = 'cant-read'; }
    if (foot) foot.hidden = true;
    document.documentElement.classList.add('sb', 'v2-page');
    if (!document.querySelector('link[rel="stylesheet"][href="sandbox.css"]')) document.head.append(make(document.createElement('link'), { rel: 'stylesheet', href: 'sandbox.css' }, []));
    var cross = make(document.createElementNS(SVG, 'svg'), { viewBox: '0 0 16 16', width: '16', height: '16', class: 'v2-k v2-lfx', 'aria-hidden': 'true', focusable: 'false',
      fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }, [make(document.createElementNS(SVG, 'path'), { d: 'M4.5 4.5l7 7M11.5 4.5l-7 7' }, [])]);
    var words = document.createElement('span');
    words.className = 'v2-lfw';
    words.textContent = WORDS;
    var line = make(document.createElement('p'), { role: 'alert' }, [cross, words]);
    line.className = 'v2-lf';
    var button = make(document.createElement('button'), { type: 'button' }, []);
    button.className = 'v2-reload';
    button.textContent = 'Reload';
    button.addEventListener('click', function () { location.reload(); });
    var screen = make(document.createElement('section'), {}, [line, button]);
    screen.className = 'sb-screen v2-loadfail';
    view.replaceChildren(screen);
    document.title = 'Service Desk — ' + WORDS;
  }
  // A script's own load and error stop at the document or the window on their way down, so both are heard there. An
  // error in app.js as it starts is the window's, and comes before app.js's load.
  window.addEventListener('error', function (e) {
    if (!starting) return;
    var el = e.target;
    if (el && el !== window ? el.tagName === 'SCRIPT' && isApp(el.src) : isApp(e.filename)) say();
  }, true);
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'SCRIPT' && isApp(e.target.src)) starting = false;
  }, true);
}());
