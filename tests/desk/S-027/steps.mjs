// The named steps of S-027's locked checks, as the desk stands with S-028: what waits on the owner opens in the panel, by
// the bar at the right edge, from home and from a project's page alike (tests/acceptance/S-027/README.md, "The named steps").

/** Opens what waits: home's one line, or the bar; an open panel stays open. */
export async function openWhatWaits(page, place) {
  if (place === 'home' && !/^(#\/t\/)?$/.test(new URL(page.url()).hash)) {
    await page.evaluate(() => { location.hash = '#/t/'; });
    await page.locator('[data-screen="home"]').waitFor();
  }
  const bar = page.locator('.tl-nbar');
  await bar.waitFor();
  if ((await bar.getAttribute('aria-expanded')) !== 'true') await bar.tap();
  await page.locator('.tl-npanel[role="dialog"] h2').waitFor();
}

/** Opens Needs you: its tab, or with the panel open the panel's own link to it. */
export async function openNeedsYou(page) {
  const bar = page.locator('.tl-nbar');
  const open = (await bar.count()) > 0 && (await bar.getAttribute('aria-expanded')) === 'true';
  await page.locator(open ? '.tl-npall' : '[data-k="tl-tab-needs"]').first().tap();
}
