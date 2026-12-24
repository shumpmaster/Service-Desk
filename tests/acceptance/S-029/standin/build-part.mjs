// the stand-in's part of the build: laid into build.mjs before it ends (s029-standin.mjs)
{
  const { make, text } = await import('./join.mjs');
  const { record, errors: wrong } = await make(join(SRC, 'node_modules/esbuild')).catch((e) => ({ record: null, errors: [`the join failed: ${e.message}`] }));
  errors.push(...wrong);
  if (record && WRITE && errors.length === 0) writeFileSync(join(SRC, 'joined.json'), text(record));
  else if (record && (!existsSync(join(SRC, 'joined.json')) || readFileSync(join(SRC, 'joined.json'), 'utf8') !== text(record))) errors.push('src/joined.json is stale; run `npm --prefix src run sync`');
}

