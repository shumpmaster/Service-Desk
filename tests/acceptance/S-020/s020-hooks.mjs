// S-020's module hooks (registered by run.cjs before S-018's standing test files load). Stdlib only. Not a test
// file. For a module in tests/acceptance/S-018/ only:
//  - `node:test` resolves to s020-node-test.mjs?from=<that file>, which skips the tests s020-supersede.mjs names;
//  - `./d2-lib.mjs` and `./d3-lib.mjs` resolve to S-020's copies (specs/S-020.md:772, :778, :781).
// Every other import, and every import of any other module, resolves as Node resolves it.
const HERE = new URL('./', import.meta.url).href;
const S018 = new URL('../S-018/', import.meta.url).href;
const LIBS = new Set(['./d2-lib.mjs', './d3-lib.mjs']);

export async function resolve(specifier, context, next) {
  const parent = context.parentURL || '';
  if (parent.startsWith(S018)) {
    const from = parent.slice(S018.length).split('?')[0];
    if (specifier === 'node:test') return { url: `${HERE}s020-node-test.mjs?from=${encodeURIComponent(from)}`, shortCircuit: true };
    if (LIBS.has(specifier)) return { url: new URL(specifier, HERE).href, shortCircuit: true };
  }
  return next(specifier, context);
}
