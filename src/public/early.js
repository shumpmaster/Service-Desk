// The first part of a project's ready-made list, asked for as the page starts, before the desk's own code has loaded
// (spec S-027, AC4). A script of its own, with nothing to import, so nothing goes before its request. Only where the
// address names a project's page and this device keeps no read of it, whole or not: where it keeps one never finished, the
// desk asks for the list itself once its code runs. The desk takes this request over (lib/readyset.js).
// VERSION, the store's name and the kept lists' names are lib/ready.js's, lib/store.js's and lib/scheduler.js's own;
// tests/desk/s027-loading.test.mjs fails where they differ.
(function () {
  'use strict';
  var VERSION = 1;
  var DB = 'desk-page-reads';
  var STORE = 'reads';
  var FORM = 4;
  var OWNER = 'shumpmaster';
  try {
    var m = /^#\/t\/p\/([^/?]+)/.exec(location.hash);
    if (!m) return;
    var repo = decodeURIComponent(m[1]);
    // an address may name a project by its name alone (J13)
    if (repo.indexOf('/') < 0) repo = OWNER + '/' + repo;
    if (!/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(repo)) return;
    var early = { repo: repo, at: Date.now(), last: null, onBytes: null, kept: null, done: null };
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
    var bytes = function () { early.last = Date.now(); if (early.onBytes) early.onBytes(); };
    early.kept = kept;
    early.done = kept.then(function (is) {
      if (is) return null;
      var ctl = new AbortController();
      var timer = setTimeout(function () { ctl.abort(); }, 90000);
      return fetch('/api/ready?project=' + encodeURIComponent(repo) + '&version=' + VERSION + '&part=list',
        { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', priority: 'high', signal: ctl.signal }).then(function (res) {
        bytes();
        if (res.status !== 200) return { status: res.status, headers: res.headers, bytes: null };
        var parts = [];
        var n = 0;
        var r = res.body.getReader();
        return r.read().then(function next(x) {
          if (!x.done) { bytes(); parts.push(x.value); n += x.value.length; return r.read().then(next); }
          var out = new Uint8Array(n);
          var at = 0;
          parts.forEach(function (p) { out.set(p, at); at += p.length; });
          return { status: 200, headers: res.headers, bytes: out };
        });
      }).catch(function () { return null; }).then(function (r) { clearTimeout(timer); return r; });
    });
    window.deskEarly = early;
  } catch (e) { /* the desk asks for itself */ }
}());
