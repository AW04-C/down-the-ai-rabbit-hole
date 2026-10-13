const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(1000);
  const perf = await p.evaluate(async () => {
    const times = []; for (let i = 0; i < 120; i++) { const t = performance.now(); drawBg(t); times.push(performance.now() - t); }
    const fr = await new Promise(res => { const ts = []; const f = t => { ts.push(t); if (ts.length < 90) requestAnimationFrame(f); else res(ts); }; requestAnimationFrame(f); });
    const gaps = fr.slice(1).map((t, i) => t - fr[i]);
    return { drawMsAvg: +(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2), drawMsMax: +Math.max(...times).toFixed(2), frameGapAvg: +(gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(1) };
  });
  console.log('backdrop cost per frame:', JSON.stringify(perf));
  await p.screenshot({ path: process.argv[2] + '/c1-title.png' });
  const tap = async s => { await p.waitForTimeout(340); await p.click(s); };
  await tap('#start'); await p.waitForTimeout(600); await p.screenshot({ path: process.argv[2] + '/c2-rules.png' });
  await tap('#next'); await tap('#yes'); await tap('[data-r="parent"][data-d="1"]'); await tap('[data-r="teen"][data-d="1"]'); await tap('#next');
  await p.locator('#ln-entry-P1').fill('30'); await p.locator('#ln-entry-T1').fill('70'); await tap('#go'); await p.waitForTimeout(500);
  await p.keyboard.press('b'); await p.waitForTimeout(150); await p.keyboard.press('y'); await p.waitForTimeout(700);
  await p.screenshot({ path: process.argv[2] + '/c3-vote.png', fullPage: true });
  await p.keyboard.press('a'); await p.waitForTimeout(400); await tap('#action [data-k="B"]'); await p.waitForTimeout(1200);
  await p.screenshot({ path: process.argv[2] + '/c4-outcome.png', fullPage: true });
  for (let i = 1; i < 10; i++) { await tap('#next'); await p.waitForTimeout(300); await p.keyboard.press('b'); await p.keyboard.press('y'); await p.keyboard.press('b'); await p.waitForTimeout(350); await tap('#stampIt'); await p.waitForTimeout(350); if (await p.locator('#holdbar').count()) await p.waitForTimeout(41000); if (await p.locator('#deck').count()) { await p.keyboard.press('1'); await p.waitForTimeout(950); await tap('#deckGo'); } }
  await tap('#next'); await p.waitForTimeout(2200);
  await p.screenshot({ path: process.argv[2] + '/c5-hall.png', fullPage: true });
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
