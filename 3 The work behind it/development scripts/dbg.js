const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const q = await b.newPage({ viewport: { width: 1000, height: 900 }, reducedMotion: 'reduce' });
  await q.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await q.waitForTimeout(500);
  await q.evaluate(() => { window.__ev = []; ['pointerdown', 'mousedown', 'click'].forEach(t => document.addEventListener(t, e => window.__ev.push(t + ':' + (e.target.id || e.target.className || e.target.tagName)), true)); });
  await q.click('#facLink'); await q.waitForTimeout(100);
  await q.mouse.click(5, 5); await q.waitForTimeout(100);
  console.log(await q.evaluate(() => ({ ev: window.__ev, hidden: document.getElementById('pin').hidden, at: (() => { const e = document.elementFromPoint(5, 5); return e.id || e.className || e.tagName; })() })));
  await b.close();
})();
