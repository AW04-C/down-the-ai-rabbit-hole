const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const out = [];
  for (const how of ['click', 'Enter', 'y']) {
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(500);
    const label = (await p.locator('#start').textContent()).trim();
    if (how === 'click') { await p.waitForTimeout(340); await p.click('#start'); } else await p.keyboard.press(how);
    await p.waitForTimeout(400);
    out.push(`${how}: label "${label}" -> ${(await p.locator('#app .phead').first().textContent()).trim()}`);
  }
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(600);
  await p.screenshot({ path: process.argv[2] + '/d1-title.png' });
  console.log(out.join('\n') + '\nerrors: ' + (errs.length ? errs : 'none'));
  await b.close();
})();
