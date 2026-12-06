// S-020 AC63 planted-violation fixture (specs/S-020.md:799): a stub entry in the place of src/notify/, importing
// three stub src/lib/ files, each of which does one thing AC63 forbids. Never under src/; not the desk's code.
import { readsEnv } from '../lib/reads-env.mjs';
import { readsFile } from '../lib/reads-file.mjs';
import { callsFetch } from '../lib/calls-fetch.mjs';

export async function run() {
  readsEnv();
  readsFile();
  await callsFetch();
}
