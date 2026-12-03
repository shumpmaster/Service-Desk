// Lets `node --test tests/acceptance/S-018/` run every *.test.mjs file of S-018's locked checks: Node 22
// resolves a directory argument as a module, and package.json's "main" points here. Stdlib only.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const files = fs.readdirSync(__dirname).filter((f) => /\.test\.mjs$/.test(f)).sort();
  for (const f of files) await import(pathToFileURL(path.join(__dirname, f)).href);
})();
