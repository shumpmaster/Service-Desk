// A small GraphQL reader for the job's side of GitHub: any query, over plain objects whose fields are values or functions
// of their arguments. A field the objects lack is an error that names it, so a check says "the setting" and not a wrong
// answer. Check author. Not a test file.
const LEX = /\s+|,|#[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|\.\.\.|[A-Za-z_]\w*|-?\d+(?:\.\d+)?|[{}()[\]:$!=@|&]/y;
function parse(src) {
  const t = []; LEX.lastIndex = 0; for (let m; LEX.lastIndex < src.length;) { const at = LEX.lastIndex; m = LEX.exec(src); if (!m) throw new Error(`Parse error at ${at}: ${src.slice(at, at + 20)}`); if (!/^(\s|,|#)/.test(m[0])) t.push(m[0]); }
  let i = 0; const eat = (x) => { if (t[i] !== x) throw new Error(`Parse error: expected ${x}, got ${t[i]}`); i += 1; }; const name = () => { if (!/^[A-Za-z_]/.test(t[i] || '')) throw new Error(`Parse error: expected a name, got ${t[i]}`); return t[i++]; };
  const value = () => { const x = t[i]; if (x === '$') { i += 1; return { v: name() }; } if (x === '[') { i += 1; const l = []; while (t[i] !== ']') l.push(value()); i += 1; return { l }; } if (x === '{') { i += 1; const o = {}; while (t[i] !== '}') { const k = name(); eat(':'); o[k] = value(); } i += 1; return { o }; } i += 1; return { c: x[0] === '"' ? JSON.parse(x.startsWith('"""') ? JSON.stringify(x.slice(3, -3)) : x) : /^-?\d/.test(x) ? Number(x) : { true: true, false: false, null: null }[x] ?? (x === 'null' ? null : x) }; };
  const args = () => { const o = {}; if (t[i] !== '(') return o; i += 1; while (t[i] !== ')') { const k = name(); eat(':'); o[k] = value(); } i += 1; return o; };
  const dirs = () => { const l = []; while (t[i] === '@') { i += 1; l.push({ name: name(), args: args() }); } return l; };
  const set = () => { eat('{'); const l = []; while (t[i] !== '}') { if (t[i] === '...') { i += 1; if (t[i] === 'on') { i += 1; const on = name(); const d = dirs(); l.push({ on, d, set: set() }); } else if (t[i] === '{' || t[i] === '@') { const d = dirs(); l.push({ d, set: set() }); } else { const spread = name(); l.push({ spread, d: dirs() }); } continue; } let n = name(); let as = n; if (t[i] === ':') { i += 1; n = name(); } const a = args(); const d = dirs(); l.push({ n, as, a, d, set: t[i] === '{' ? set() : null }); } i += 1; return l; };
  const type = () => { if (t[i] === '[') { i += 1; type(); eat(']'); } else name(); if (t[i] === '!') i += 1; };
  const ops = []; const frags = {};
  while (i < t.length) { if (t[i] === '{') { ops.push({ kind: 'query', vars: {}, set: set() }); continue; } const k = name(); if (k === 'fragment') { const n = name(); eat('on'); const on = name(); dirs(); frags[n] = { on, set: set() }; continue; } const op = { kind: k, vars: {} }; if (/^[A-Za-z_]/.test(t[i]) && t[i] !== '{') op.name = name(); if (t[i] === '(') { i += 1; while (t[i] !== ')') { eat('$'); const v = name(); eat(':'); type(); op.vars[v] = undefined; if (t[i] === '=') { i += 1; op.vars[v] = value(); } } i += 1; } dirs(); op.set = set(); ops.push(op); }
  return { ops, frags };
}
export function graphql(root, { query, variables = {}, operationName }) {
  const doc = parse(query); const op = operationName ? doc.ops.find((o) => o.name === operationName) : doc.ops[0]; if (op.kind !== 'query') throw new Error(`a ${op.kind}: the job may only read`);
  const val = (x) => ('v' in x ? (x.v in variables ? variables[x.v] : op.vars[x.v] ? val(op.vars[x.v]) : null) : 'l' in x ? x.l.map(val) : 'o' in x ? Object.fromEntries(Object.entries(x.o).map(([k, y]) => [k, val(y)])) : x.c);
  const is = (o, on) => !on || o.__typename === on || (o.__is || []).includes(on); const go = (d) => d.every((x) => (x.name === 'include' ? val(x.args.if) : x.name === 'skip' ? !val(x.args.if) : true));
  const run = (o, set, out = {}) => {
    for (const f of set) {
      if (!go(f.d)) continue; if (f.spread) { const g = doc.frags[f.spread]; if (is(o, g.on)) run(o, g.set, out); continue; } if (!f.n) { if (is(o, f.on)) run(o, f.set, out); continue; }
      if (!(f.n in o)) throw new Error(`the setting: the job's GitHub (s036-graphql.mjs, s036-github.mjs) has no field \`${f.n}\` on ${o.__typename || 'an object'}`);
      let v = o[f.n]; if (typeof v === 'function') v = v(Object.fromEntries(Object.entries(f.a).map(([k, y]) => [k, val(y)])));
      const deep = (y) => (y === null || y === undefined ? null : Array.isArray(y) ? y.map(deep) : f.set ? run(y, f.set) : y); const got = deep(v); out[f.as] = out[f.as] && f.set && !Array.isArray(got) ? { ...out[f.as], ...got } : got;
    } return out;
  };
  return run(root, op.set);
}
// A connection as GitHub pages it: at most 100 at a time, forwards or backwards.
export const connection = (list, more = {}) => (a = {}) => {
  let l = list; if (a.orderBy && a.orderBy.field) { const k = { CREATED_AT: 'createdAt', UPDATED_AT: 'updatedAt' }[a.orderBy.field]; if (k) l = [...l].sort((x, y) => Date.parse(x[k]) - Date.parse(y[k])); if (a.orderBy.direction === 'DESC') l = [...l].reverse(); }
  if (a.states) l = l.filter((x) => a.states.includes(x.state)); if (a.environments) l = l.filter((x) => a.environments.includes(x.environment)); if (a.filterBy) l = l.filter((x) => (!a.filterBy.checkType || a.filterBy.checkType === 'ALL' || !x.old) && (!a.filterBy.checkName || x.name === a.filterBy.checkName) && (!a.filterBy.appId || x.appId === a.filterBy.appId) && (!a.filterBy.conclusions || a.filterBy.conclusions.includes(x.conclusion)));
  const n = a.first ?? a.last; if (!(n >= 1 && n <= 100)) throw new Error('You must provide a `first` or `last` value of 1 to 100 to properly paginate the connection.');
  const at = (c) => Number(Buffer.from(c, 'base64').toString().slice(2)); let from = a.after ? at(a.after) + 1 : 0; let to = a.before ? at(a.before) : l.length; if (a.first) to = Math.min(to, from + n); else from = Math.max(from, to - n); const part = l.slice(from, to); const cur = (i) => Buffer.from(`c:${i}`).toString('base64');
  return { __typename: 'Connection', totalCount: l.length, nodes: part, edges: part.map((node, i) => ({ node, cursor: cur(from + i) })), pageInfo: { hasNextPage: to < l.length, endCursor: part.length ? cur(to - 1) : null, hasPreviousPage: from > 0, startCursor: part.length ? cur(from) : null }, ...more };
};
