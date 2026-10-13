const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1100 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html');
  await p.waitForTimeout(1200);
  await p.screenshot({ path: './01-entry.png', fullPage: true });

  // pick three roles
  for (const r of ['teen','parent','grandparent']) await p.click(`[data-role="${r}"]`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: './02-entry-roles.png', fullPage: true });
  await p.click('#go');
  await p.waitForTimeout(400);

  const letters = 'ABCBACBABC'.split('');
  for (let i = 0; i < 10; i++) {
    // private votes: 3 turns, deliberately divergent
    for (let t = 0; t < 3; t++) {
      const hand = p.locator('#mine');
      if (await hand.count()) { await hand.click(); await p.waitForTimeout(120); }
      const want = ['A','B','C'][(i + t) % 3];
      const btn = p.locator(`#action [data-k="${want}"]`);
      if (await btn.count() && await btn.isEnabled()) await btn.click();
      else await p.locator('#action [data-k]:not([disabled])').first().click();
      await p.waitForTimeout(120);
    }
    await p.click('#toCommit');
    await p.waitForTimeout(150);
    if (i === 2) await p.screenshot({ path: './03-station3.png', fullPage: true });
    const want = p.locator(`#action [data-k="${letters[i]}"]`);
    if (await want.count() && await want.isEnabled()) await want.click();
    else await p.locator('#action [data-k]:not([disabled])').first().click();
    await p.waitForTimeout(400);
    const draw = p.locator('#draw');
    if (await draw.count()) { await draw.click(); await p.waitForTimeout(1400); }
    const hold = p.locator('#holdbar');
    if (await hold.count()) await p.waitForTimeout(9000);
    if (i === 1) await p.screenshot({ path: './04-outcome.png', fullPage: true });
    const rev = p.locator('#revBtn');
    if (await rev.count()) { await rev.click(); await p.waitForTimeout(150); }
    await p.click('#next');
    await p.waitForTimeout(400);
  }
  await p.waitForTimeout(500);
  await p.screenshot({ path: './05-result.png', fullPage: true });
  await p.fill('#refl', 'Agree a family safe-word this week.');
  await p.click('#facLink');
  await p.waitForTimeout(400);
  await p.screenshot({ path: './06-facilitator.png', fullPage: true });
  // mobile check of a station
  const m = await b.newPage({ viewport: { width: 390, height: 900 } });
  m.on('pageerror', e => errs.push('MOBILE ' + e.message));
  await m.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html');
  await m.waitForTimeout(800);
  await m.click('[data-role="solo"]'); await m.click('#go'); await m.waitForTimeout(400);
  await m.screenshot({ path: './07-mobile.png', fullPage: true });
  const ow = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  console.log('mobile scrollWidth/clientWidth', ow);
  console.log('console errors:', errs.length ? errs : 'none');
  await b.close();
})();
