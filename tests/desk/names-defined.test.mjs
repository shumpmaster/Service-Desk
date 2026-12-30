// Every name the desk's own code uses is defined: declared where it is used, imported, or the browser's or Node's own (what a
// linter's no-undef says, with nothing installed: Node carries the parser). S-038: a name that was not there stopped home drawing,
// and only a page that held a ready-made list met it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../../src/', import.meta.url));
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === 'node_modules' ? [] : e.isDirectory() ? files(`${dir}${e.name}/`) : /\.m?js$/.test(e.name) ? [`${dir}${e.name}`] : []));

// run in a Node of its own, which lets its inner parser be reached
const finder = String.raw`
const { parse } = require('internal/deps/acorn/acorn/dist/acorn'); const fs = require('fs');
const BROWSER = 'window document navigator location history localStorage sessionStorage indexedDB caches self matchMedia requestAnimationFrame cancelAnimationFrame requestIdleCallback getComputedStyle innerWidth innerHeight scrollX scrollY scrollTo addEventListener removeEventListener dispatchEvent Element HTMLElement SVGElement Node Image Worker MutationObserver ResizeObserver IntersectionObserver PerformanceObserver CSS Notification postMessage onmessage importScripts visualViewport devicePixelRatio crypto'.split(' ');
const KNOWN = new Set([...Object.getOwnPropertyNames(globalThis), ...BROWSER, 'arguments', 'undefined', 'require', 'module', '__dirname', '__filename']);
const names = (p, out = []) => { if (!p) return out; if (p.type === 'Identifier') out.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((x) => names(x.type === 'RestElement' ? x.argument : x.value, out)); else if (p.type === 'ArrayPattern') p.elements.forEach((x) => names(x, out)); else if (p.type === 'AssignmentPattern') names(p.left, out); else if (p.type === 'RestElement') names(p.argument, out); return out; };
const kids = (n) => Object.entries(n).flatMap(([k, v]) => (k === 'type' ? [] : Array.isArray(v) ? v : [v])).filter((v) => v && typeof v.type === 'string');
const isFn = (n) => /Function/.test(n.type);
function vars(n, out) { if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach((d) => names(d.id, out)); for (const k of kids(n)) if (!isFn(k)) vars(k, out); return out; }
function lets(body, out) { for (let n of body) { if (/^Export/.test(n.type) && n.declaration) n = n.declaration; if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => names(d.id, out)); else if (/^(Function|Class)Declaration$/.test(n.type) && n.id) out.push(n.id.name); else if (n.type === 'ImportDeclaration') n.specifiers.forEach((s) => out.push(s.local.name)); } return out; }
function walk(n, scopes, say) {
  const go = (x, more) => x && walk(x, more ? [...scopes, new Set(more)] : scopes, say); const all = (l, more) => l.forEach((x) => go(x, more));
  switch (n.type) {
    case 'Identifier': if (!KNOWN.has(n.name) && !scopes.some((s) => s.has(n.name))) say(n); return;
    case 'MemberExpression': go(n.object); if (n.computed) go(n.property); return;
    case 'Property': case 'MethodDefinition': case 'PropertyDefinition': if (n.computed) go(n.key); go(n.value); return;
    case 'LabeledStatement': go(n.body); return; case 'BreakStatement': case 'ContinueStatement': case 'ImportDeclaration': case 'ExportAllDeclaration': case 'MetaProperty': return;
    case 'ExportNamedDeclaration': if (n.declaration) go(n.declaration); else if (!n.source) all(n.specifiers.map((s) => s.local)); return;
    case 'UnaryExpression': if (n.operator === 'typeof' && n.argument.type === 'Identifier') return; go(n.argument); return;
    case 'Program': case 'BlockStatement': case 'StaticBlock': { const more = lets(n.body, n.type === 'Program' ? vars(n, []) : []); all(n.body, more); return; }
    case 'SwitchStatement': go(n.discriminant); { const more = lets(n.cases.flatMap((c) => c.consequent), []); n.cases.forEach((c) => { go(c.test, more); all(c.consequent, more); }); } return;
    case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': all(kids(n), lets([n.init || n.left].filter(Boolean), [])); return;
    case 'CatchClause': { const more = names(n.param); if (n.param) go(n.param, more); go(n.body, more); return; }
    case 'ClassDeclaration': case 'ClassExpression': { const more = n.id ? [n.id.name] : []; go(n.superClass, more); all(n.body.body, more); return; }
    default:
  }
  if (isFn(n)) { const more = [...n.params.flatMap((p) => names(p)), ...(n.id ? [n.id.name] : []), ...vars(n.body, [])]; all(n.params, more); go(n.body, more); return; }
  all(kids(n));
}
const found = []; let read = 0;
for (const { name, text } of JSON.parse(fs.readFileSync(0, 'utf8'))) { read += 1; const tree = parse(text, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowHashBang: true }); walk(tree, [], (n) => found.push(name + ':' + n.loc.start.line + ' ' + n.name)); }
process.stdout.write(JSON.stringify({ read, found }));
`;
const look = async (list) => JSON.parse(execFileSync(process.execPath, ['--expose-internals', '-e', finder], { input: JSON.stringify(list), encoding: 'utf8', maxBuffer: 1 << 26 }));

test('every name used in the desk\'s own code is defined', async () => {
  const { readFileSync } = await import('node:fs'); const list = files(SRC).map((f) => ({ name: f.slice(SRC.length), text: readFileSync(f, 'utf8') }));
  const { read, found } = await look(list); assert.ok(read > 100, `only ${read} files`); assert.deepEqual(found, []);
});

test('the check itself finds a name that belongs to another function, and none in what is well', async () => {
  const well = 'import a, { b as c } from "x"; export { c }; const { d, e: [f = a], ...g } = c; function h(i, { j } = {}) { for (const k of i) { l(k, j); } var m; try { m = 1; } catch (n) { m = n; } return m; } function l() { return arguments; } class o extends h { p() { return new o().q; } } switch (d) { case 1: { const r = 1; f(r, g); } } typeof nowhere;';
  assert.deepEqual((await look([{ name: 'well', text: well }])).found, []);
  assert.deepEqual((await look([{ name: 'a', text: 'function one(r) { return r; }\nfunction two() { return one(r.value); }' }, { name: 'b', text: '{ const s = 1; s; }\n({ [t]: s });' }])).found, ['a:2 r', 'b:2 t', 'b:2 s']);
});
