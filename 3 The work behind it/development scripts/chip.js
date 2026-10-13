const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [w, h] of [[640, 900], [390, 844], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(300);
    await p.evaluate(() => { go('rules'); lastInput = Date.now() - 70000; });
    await p.waitForTimeout(700);
    const st = await p.evaluate(() => { const t = document.getElementById('timeLeft'); const cs = getComputedStyle(t); return { text: t.textContent, far: t.classList.contains('far'), opacity: cs.opacity, bg: cs.backgroundColor }; });
    console.log(w, JSON.stringify(st));
    await p.screenshot({ path: `${process.argv[2]}/chip-${w}.png`, clip: { x: w - 260, y: h - 120, width: 260, height: 120 } });
    await p.evaluate(() => { lastInput = Date.now(); }); await p.waitForTimeout(700);
    console.log(w, 'after input:', await p.evaluate(() => { const t = document.getElementById('timeLeft'); return t.textContent + ' far=' + t.classList.contains('far') + ' opacity=' + getComputedStyle(t).opacity; }));
    await p.close();
  }
  await b.close();
})();
