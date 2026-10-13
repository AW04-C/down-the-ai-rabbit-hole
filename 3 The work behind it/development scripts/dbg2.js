const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1000, height: 900 }, reducedMotion: 'reduce' });
  const q = await ctx.newPage();
  await q.clock.install(); await q.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await q.clock.runFor(600);
  await q.evaluate(() => { window.__ev = []; ['pointerdown', 'mousedown', 'click'].forEach(t => document.addEventListener(t, e => window.__ev.push(t + ':' + (e.target.id || e.target.className || e.target.tagName)), true)); });
  await q.click('#facLink'); await q.clock.runFor(100);
  await q.keyboard.press('Tab'); await q.keyboard.press('Tab');
  await q.locator('#pinIn').focus(); await q.keyboard.press('Escape'); await q.clock.runFor(50);
  console.log('after esc hidden', await q.evaluate(() => document.getElementById('pin').hidden));
  await q.click('#facLink'); await q.clock.runFor(100);
  console.log('reopened hidden', await q.evaluate(() => document.getElementById('pin').hidden));
  await q.mouse.click(5, 5); await q.clock.runFor(50);
  console.log(await q.evaluate(() => ({ ev: window.__ev, hidden: document.getElementById('pin').hidden, inert: document.querySelector('.table').inert })));
  await b.close();
})();
