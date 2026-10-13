const { chromium } = require('playwright');
const SP = '.';
const URL = 'file:///C:/path/to/1%20PLAY%20THE%20GAME.html';
const prof = SP + '/profile';
async function playStation(p, i, multiRoles) {
  if (multiRoles) {
    for (let t = 0; t < multiRoles; t++) {
      const hand = p.locator('#mine'); if (await hand.count()) await hand.click();
      const want = ['A','B','C'][(i + t) % 3];
      const b = p.locator(`#action [data-k="${want}"]`);
      if (await b.count() && await b.isEnabled()) await b.click(); else await p.locator('#action [data-k]:not([disabled])').first().click();
    }
    await p.click('#toCommit');
  }
  const pick = ['B','A','B','C','B','B','B','B','C','B'][i];
  const b = p.locator(`#action [data-k="${pick}"]`);
  if (await b.isEnabled()) await b.click(); else await p.locator('#action [data-k]:not([disabled])').first().click();
  await p.waitForTimeout(250);
  if (await p.locator('#draw').count()) { await p.click('#draw'); await p.waitForTimeout(1300); }
  if (await p.locator('#holdbar').count()) await p.waitForTimeout(8800);
  await p.click('#next'); await p.waitForTimeout(200);
}
const readLog = p => p.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v2') || '[]'));
(async () => {
  require('fs').rmSync(prof, { recursive: true, force: true });
  let ctx = await chromium.launchPersistentContext(prof);
  let p = await ctx.newPage();
  await p.goto(URL); await p.waitForTimeout(500);
  for (const r of ['teen','grandparent']) await p.click(`[data-role="${r}"]`);
  await p.fill('#att-teen', '20'); await p.fill('#att-grandparent', '75');
  await p.click('#go');
  for (let i = 0; i < 10; i++) await playStation(p, i, 2);
  await p.fill('#att-teen', '35'); await p.dispatchEvent('#att-teen', 'input');
  await p.fill('#att-grandparent', '60'); await p.dispatchEvent('#att-grandparent', 'input');
  await p.fill('#refl', 'Agree a family safe-word, and read the small print.');
  await p.waitForTimeout(200);
  console.log('After one complete household:', JSON.stringify(await readLog(p), null, 1));

  await p.click('#again'); await p.click('#go');
  for (let i = 0; i < 3; i++) await playStation(p, i, 2);
  await p.reload(); await p.waitForTimeout(400);
  console.log('\nRows after a household quits at station 4 and the page reloads:', (await readLog(p)).length);

  await ctx.close();
  ctx = await chromium.launchPersistentContext(prof);
  p = await ctx.newPage(); await p.goto(URL); await p.waitForTimeout(400);
  console.log('Rows after closing and reopening the browser:', (await readLog(p)).length);

  await p.click('#facLink'); await p.waitForTimeout(300);
  console.log('\nFacilitator CSV:\n' + await p.locator('#csvBox').textContent());
  await p.screenshot({ path: SP + '/facilitator.png', fullPage: true });
  await ctx.close();
})();
