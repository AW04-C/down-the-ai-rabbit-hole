const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 1100 } });
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(300);
  await p.click('#start');
  const box = async sel => { const r = await p.locator(sel).boundingBox(); return r ? `${Math.round(r.width)}x${Math.round(r.height)}` : 'none'; };
  console.log('rules "No, go back" ghost button:', await box('#back'));
  await p.click('#next'); console.log('consent "No, go back":', await box('#back'));
  await p.click('#yes'); await p.click('[data-r="teen"][data-d="1"]'); await p.click('#next');
  await p.locator('#ln-entry-T1').fill('50'); await p.click('#go');
  for (let i = 0; i < 9; i++) {
    await p.click('#action [data-k="C"]'); await p.waitForTimeout(120);
    if (await p.locator('#deck').count()) { await p.keyboard.press('1'); await p.waitForTimeout(800); await p.click('#deckGo'); }
    if (i === 5) {}
    await p.click('#next'); await p.waitForTimeout(150);
  }
  console.log('S10 mirror button:', await box('#mirrorBtn'));
  const inside = await p.evaluate(() => { const b = document.getElementById('mirrorBtn').getBoundingClientRect(); const pr = document.getElementById('mirrorBtn').closest('.prop').getBoundingClientRect(); return b.bottom <= pr.bottom && b.left >= pr.left; });
  console.log('mirror button sits inside its prop box:', inside);
  const sp = await p.locator('#mirrorTxt').evaluate(e => getComputedStyle(e).transform);
  await p.click('#mirrorBtn'); await p.waitForTimeout(700);
  const sp2 = await p.locator('#mirrorTxt').evaluate(e => getComputedStyle(e).transform);
  console.log('mirror text before/after "hold to glass":', sp, '->', sp2);
  await b.close();
})();
