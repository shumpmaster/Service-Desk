// The named steps of S-027's locked checks, as the desk stands with S-040: what waits on the owner opens in the panel, by
// home's own line on home, and by the bar at the right edge everywhere else (tests/acceptance/S-027/README.md, "The named steps").

/** Whether the panel is open, told from the panel itself: home and Needs you have no bar. */
const isOpen = async (page) => (await page.locator('.tl-npanel[role="dialog"]').count()) > 0;

/** Opens what waits: home's one line, or the bar; an open panel stays open. */
export async function openWhatWaits(page, place) {
  if (place === 'home' && !/^(#\/t\/)?$/.test(new URL(page.url()).hash)) {
    await page.evaluate(() => { location.hash = '#/t/'; });
    await page.locator('[data-screen="home"]').waitFor();
  }
  const opener = page.locator(place === 'home' ? '[data-needs-open]' : '.tl-nbar');
  await opener.waitFor();
  if (!(await isOpen(page))) await opener.tap();
  await page.locator('.tl-npanel[role="dialog"] h2').waitFor();
}

/** Opens Needs you: its tab, or with the panel open the panel's own link to it. */
export async function openNeedsYou(page) {
  await page.locator((await isOpen(page)) ? '.tl-npall' : '[data-k="tl-tab-needs"]').first().tap();
}
