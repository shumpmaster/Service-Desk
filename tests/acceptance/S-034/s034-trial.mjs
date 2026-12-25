// The proof that these checks can pass, and that each catches a wrong desk (README.md, "The proof"). It is no desk: it
// stands between today's page and today's server, reads each open pull request's events by AC4's rules, and tells the page
// that the pull request was opened when it was last marked ready, and a release branch's name as an ordinary one, so that
// the page's own old rules give the new plan's answer. A pull request whose moves are not read is told as opened in the
// year 2099, and the line the page then draws is left out of what the checks read (`unsaid`). S034_TRIAL names the desk:
// "right", or one of the wrong ones below. Check author, from the frozen spec. Not a test file.
export const KIND = process.env.S034_TRIAL || null;
export const WRONG = {
  opening: 'every wait counts from the opening', shown: 'the opening time stands in while the moves are not read', firstmove: 'the first move to ready counts, not the last',
  once: 'asked once, and never again when updated_at moves', often: 'a refused read is asked again at every read', always: 'asked at every read', guess: 'a move on the first page counts although pages were skipped',
  every: 'every page of events is read', forgets: 'the last time goes while a new answer is out', holds: 'a pull request is not listed until its moves are read', hurries: 'a refused read is asked again at once when updated_at moves', half: 'the first page stands when the last is refused',
  keeps: 'a merged, closed or draft one stays listed', gap: 'the line that is not known leaves its place empty (the phone file alone)',
  twice: 'the notice counts as a new one once the verdict is in (the notice file alone)', early: 'a draft counts as ready (the notice file alone)', leaks: 'the ready-made list takes in the new start of the wait (the ready file alone)',
};
const FAR = '2099-01-01T00:00:00Z'; const QUARTER = 15 * 60000;
const is = (...k) => k.includes(KIND);
export const unsaid = (t) => (KIND ? t.replace(/ ?waiting (?:-[\d ,.a-z]+?|0 min|less than a minute|just now|since [^:]*2099)(?= (?:pr:|1?\d? ?Dec|31 Dec|now))/g, '') : t);

export function trial(ask, owner) {
  if (!KIND) return null; const known = new Map(); const kept = new Map();
  const events = async (repo, n) => {
    const get = async (page) => { const r = await ask(`https://api.github.com/repos/${owner}/${repo}/issues/${n}/events?per_page=100${page > 1 ? `&page=${page}` : ''}`); if (r.status !== 200) throw new Error(String(r.status)); return [await r.json(), r.headers.get('link') || '']; };
    const [first, link] = await get(1); const last = Number((link.match(/[?&]page=(\d+)>; rel="last"/) || [])[1] || 1);
    const pages = [first]; if (is('every')) for (let p = 2; p <= last; p += 1) pages.push((await get(p))[0]); else if (last > 1) { try { pages.push((await get(last))[0]); } catch (e) { if (!is('half')) throw e; } }
    const move = (l) => { const m = l.filter((e) => e.event === 'ready_for_review'); return m.length ? (is('firstmove') ? m[0] : m.at(-1)).created_at : null; };
    const at = move(pages.at(-1)); if (at) return at; if (last > 2 && !is('guess', 'every')) return null; return move(pages.slice(0, -1).flat()) || 'never';
  };
  return {
    before(body) { if (!body.etags) return body; return { ...body, etags: Object.fromEntries(Object.entries(body.etags).filter(([u]) => !/\/pulls\?/.test(u))) }; },
    after(repo, json) {
      if (!json.pulls || typeof json.pulls[0] !== 'string') return json; let l = JSON.parse(json.pulls[0]);
      if (is('keeps')) { for (const p of l) if (!p.draft) kept.set(p.number, p); l = [...l.filter((p) => !p.draft), ...[...kept.values()].filter((p) => !l.some((x) => x.number === p.number && !x.draft))]; }
      const now = Date.now();
      l = l.map((p) => {
        const m = known.get(p.number) || { asked: null, seen: null, at: null, out: false }; known.set(p.number, m);
        const due = !m.out && (m.seen !== p.updated_at ? !(is('once') && m.seen) && !(m.failed && !is('hurries') && now - m.asked < QUARTER) : m.failed ? is('often') || now - m.asked >= QUARTER : is('always'));
        if (due && !p.draft) {
          if (is('forgets') && m.seen !== p.updated_at) m.at = null;
          m.asked = now; m.seen = p.updated_at; m.out = true; m.failed = false;
          events(repo, p.number).then((at) => { m.at = at; }, () => { m.failed = true; }).finally(() => { m.out = false; });
        }
        const o = { ...p, created_at: is('opening') || m.at === 'never' ? p.created_at : m.at || (is('shown') ? p.created_at : FAR) };
        if (/^item\//.test(p.head.ref) && p.head.repo.full_name === `${owner}/${repo}`) o.head = { ...p.head, ref: 'build/builder/P-005-x' };
        if (is('holds') && !m.at) o.draft = true; return o;
      });
      return { ...json, pulls: [JSON.stringify(l), ...json.pulls.slice(1)], state: json.state === 'unchanged' ? 'ok' : json.state };
    },
  };
}
