/* v52 (round 9, answer 13: "Go with your reccomendation on those"): one name per thing, the card map's glossary
   (docs/design/cards/README.md). What the records call a "plan review" the owner reads as a "spec review"; its role is
   "the reviewer". Applied to the words on screen only (text nodes and titles), never to the data's keys, so every
   event, station and sheet keeps its id. */
(function () {
  var R = [
    [/\bCheck (\d) of the plan\b/g, 'Spec review $1'],
    [/\bcheck (\d) of the plan\b/g, 'spec review $1'],
    [/\bthird check\b/g, 'third spec review'],
    [/\bPlan review(s?)\b/g, 'Spec review$1'],
    [/\bplan review(s?)\b/g, 'spec review$1'],
    [/\bthe plan reviewer\b/g, 'the reviewer'],
    [/\bThe plan reviewer\b/g, 'The reviewer'],
    [/\bplan reviewer\b/g, 'reviewer'],
    [/\bOne check of the plan\b/g, 'One spec review'],
    [/\bThree checks failed\b/g, 'Three spec reviews failed'],
    [/\bPlan checks\b/g, 'Spec reviews'],
    [/\bplan check failed\b/g, 'spec review failed'],
    [/\bthe records plan stopped\b/g, 'the records spec stopped'],
    [/\bplan stopped\b/g, 'spec stopped']
  ];
  function fix(t) { for (var i = 0; i < R.length; i++) t = t.replace(R[i][0], R[i][1]); return t; }
  function walk(n) {
    if (n.nodeType === 3) { var v = n.nodeValue, w = fix(v); if (w !== v) n.nodeValue = w; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    ['title', 'aria-label'].forEach(function (a) { var v = n.getAttribute(a); if (v) { var w = fix(v); if (w !== v) n.setAttribute(a, w); } });
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }
  var busy = false;
  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    try { ms.forEach(function (m) { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }); } finally { busy = false; }
  });
  walk(document.body);
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
})();
