const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const dir = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.html')).sort()) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 90)); });
    await p.goto(require('url').pathToFileURL(path.join(dir, f)).href); await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(dir, f.replace('.html', '.png')) });
    let flow = 'n/a';
    try { flow = await p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 0; startStation(); go('station'); return document.querySelectorAll('#action [data-k]').length + ' choices on station 1'; }); } catch (e) { flow = 'error: ' + e.message.slice(0, 80); }
    await p.waitForTimeout(400); await p.screenshot({ path: path.join(dir, f.replace('.html', ' - station.png')) });
    console.log(f.padEnd(40), '|', flow, '| errors:', errs.length ? errs.join(' ; ') : 'none');
    await p.close();
  }
  await b.close();
})();
