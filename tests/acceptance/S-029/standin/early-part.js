// The stand-in's failed-load screen (AC4), laid at the end of the early request's file.
(function () {
  'use strict';
  var starting = true;
  var app = function (u) { return !!u && new URL(u, location.href).pathname === '/app.js'; };
  function say() {
    if (!document.body) return document.addEventListener('DOMContentLoaded', say);
    var v = document.getElementById('view'); var p = document.createElement('p'); var b = document.createElement('button');
    document.getElementById('top').hidden = true;
    p.textContent = "The desk couldn't load."; b.type = 'button'; b.textContent = 'Reload'; b.style.minHeight = '44px';
    b.addEventListener('click', function () { location.reload(); }); v.replaceChildren(p, b);
  }
  addEventListener('error', function (e) {
    if (!starting) return;
    if (e.target && e.target.tagName === 'SCRIPT') { if (app(e.target.src)) say(); return; }
    if (app(e.filename)) say();
  }, true);
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'SCRIPT' && app(e.target.src)) starting = false; }, true);
}());
