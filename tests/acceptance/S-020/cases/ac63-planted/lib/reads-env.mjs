// S-020 AC63 planted violation 1 of 3: reads an environment variable (process.env).
export function readsEnv() {
  return process.env.S020_AC63_PLANTED_SECRET;
}
