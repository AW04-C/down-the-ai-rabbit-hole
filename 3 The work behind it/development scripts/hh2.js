const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [360, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 740 }, reducedMotion: 'reduce' });
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(200);
    await p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; go('household'); });
    await p.waitForTimeout(200);
    const r = await p.evaluate(() => [...document.querySelectorAll('.counter')].map(c => {
      const R = e => { const r = e.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right); };
      return { counter: R(c), gtc: getComputedStyle(c).gridTemplateColumns, kids: [...c.children].map(k => k.className + ':' + R(k)) };
    }));
    console.log(w, JSON.stringify(r, null, 0));
    await p.close();
  }
  await b.close();
})();
