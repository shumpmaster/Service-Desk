// joincopy.mjs <copy> <esbuild's folder>: joins a throwaway copy's page as the deploy does, without src/joined.json's fingerprints.
import fs from 'node:fs'; const [copy, tool] = process.argv.slice(2); const J = '/dev/shm/b50'; const at = `${J}/${copy}/src`;
fs.rmSync(`${at}/public`, { recursive: true }); fs.cpSync(`${at}/public.src`, `${at}/public`, { recursive: true }); const { ownFiles, joinPage, writeJoined } = await import(`${at}/tools/join.mjs`); const own = ownFiles(); const { bytes, errors } = await joinPage(tool); if (errors.length) throw new Error(errors.join('\n'));
writeJoined(bytes, own); const br = (b) => (fs.existsSync ? b : b).length; console.log(copy, 'joined', Object.entries(bytes).map(([f, b]) => `${f} ${br(b)}`).join(', '));
