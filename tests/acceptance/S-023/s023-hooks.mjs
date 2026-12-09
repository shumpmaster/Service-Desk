// S-023's module hooks (registered by run.cjs after S-020's s020-hooks.mjs, so these run first and hand every
// other import on to S-020's). Stdlib only. Not a test file. Check author, from specs/S-023.md (frozen 2026-12-09),
// item 8 (:84) and item 9 (:85-90).
//  - For a module in tests/acceptance/S-018/ and for S-020's own test files (tests/acceptance/S-020/s020-*.test.mjs),
//    `./d2-lib.mjs` resolves to S-023's copy (./d2-lib.mjs here), S-020's d2-lib.mjs line for line but that its
//    `view` carries AC14a's `opened_at` to the adapter (item 8), as S-020's hooks resolve S-020's copies for S-018.
//  - For S-020's own test files, `node:test` resolves to s023-node-test.mjs?from=<that file>, which skips the one
//    test s023-supersede.mjs names (item 7) and runs every other test unchanged.
// Every other import, and every import of any other module, resolves as S-020's hooks and Node resolve it.
const HERE = new URL('./', import.meta.url).href;
const S018 = new URL('../S-018/', import.meta.url).href;
const S020 = new URL('../S-020/', import.meta.url).href;

export async function resolve(specifier, context, next) {
  const parent = (context.parentURL || '').split('?')[0];
  const in18 = parent.startsWith(S018);
  const own20 = parent.startsWith(S020) && /^s020-[^/]*\.test\.mjs$/.test(parent.slice(S020.length));
  if ((in18 || own20) && specifier === './d2-lib.mjs') return { url: new URL('d2-lib.mjs', HERE).href, shortCircuit: true };
  if (own20 && specifier === 'node:test') return { url: `${HERE}s023-node-test.mjs?from=${encodeURIComponent(parent.slice(S020.length))}`, shortCircuit: true };
  return next(specifier, context);
}
