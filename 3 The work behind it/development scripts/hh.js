const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [320, 360, 375, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 740 }, reducedMotion: 'reduce' });
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(200);
    await p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; go('household'); });
    await p.waitForTimeout(200);
    const r = await p.evaluate(() => {
      const q = s => document.querySelector(s).getBoundingClientRect();
      const cs = s => getComputedStyle(document.querySelector(s));
      return { sw: document.documentElement.scrollWidth, table: Math.round(q('.table').width), app: Math.round(q('#app').width), panel: Math.round(q('.rulepanel').width),
        panelPad: cs('.rulepanel').padding, counter: Math.round(q('.counter').width), counterPad: cs('.counter').padding, cl: [...document.querySelectorAll('.cl')].map(e => e.textContent + ':' + Math.round(e.getBoundingClientRect().width)), cc: Math.round(q('.cc').width), tablePad: cs('.table').padding, appPad: cs('#app').padding };
    });
    console.log(w, JSON.stringify(r));
    if (w === 360) await p.screenshot({ path: process.argv[2] + '/hh360.png' });
    await p.close();
  }
  await b.close();
})();
