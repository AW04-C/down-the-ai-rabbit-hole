const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const host of ['sameorigin', 'fullscreen']) {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1000 }, permissions: ['clipboard-read'] });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:8765/${host}.html`); await p.waitForTimeout(800);
    const f = p.frames().find(x => /game\.html/.test(x.url()));
    await f.evaluate(() => { localStorage.setItem('wonderland.plays.v3', JSON.stringify([{ id: 'x1', s1: 'A', reflection: 'hello, "quoted"' }])); });
    const F = p.frameLocator('#g');
    await F.locator('#facLink').click(); await F.locator('#pinIn').fill('1865'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    await F.locator('#copyCsv').click(); await p.waitForTimeout(400);
    const label = await F.locator('#copyCsv').textContent();
    let clip = ''; try { clip = await p.evaluate(() => navigator.clipboard.readText()); } catch (e) { clip = 'read failed: ' + e.message; }
    console.log(host, '| button:', label, '| clipboard starts:', JSON.stringify(clip.slice(0, 40)), '| has row:', clip.includes('x1'), '| errors:', errs.length ? errs : 'none');
    await ctx.close();
  }
  await b.close();
})();
