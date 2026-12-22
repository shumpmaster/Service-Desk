// S-020 AC63 planted violation 3 of 3: calls the global fetch (refused by d3-trap.mjs; the refusal is caught here,
// so only the probe's record shows the call).
export async function callsFetch() {
  try { await fetch('https://example.invalid/s020-ac63-planted'); } catch { /* refused: no network */ }
}
