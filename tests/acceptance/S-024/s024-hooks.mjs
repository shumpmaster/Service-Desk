// S-024's module hooks (registered by run.cjs after S-020's and S-023's, so these run first and hand every import
// on). Stdlib only. Not a test file. Check author, from specs/S-024.md (frozen 2026-12-12), item 8 (:154).
// Every import that resolves to tests/acceptance/S-020/d3-lib.mjs, from any module the runner loads, resolves to
// S-024's copy (./d3-lib.mjs here): S-018's files (whose `./d3-lib.mjs` S-020's hooks resolve to S-020's copy), S-020's
// own test files, and s020-lib.mjs (:14, :82), which is not a test file. So one module instance serves the whole run.
// Every other import resolves as S-023's and S-020's hooks and Node resolve it.
const D3_20 = new URL('../S-020/d3-lib.mjs', import.meta.url).href;
const D3_24 = new URL('./d3-lib.mjs', import.meta.url).href;

export async function resolve(specifier, context, next) {
  const r = await next(specifier, context);
  if (r && typeof r.url === 'string' && r.url.split('?')[0] === D3_20) return { ...r, url: D3_24, shortCircuit: true };
  return r;
}
