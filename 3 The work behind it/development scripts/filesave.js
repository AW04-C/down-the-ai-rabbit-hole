const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ acceptDownloads: true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(500);
  await p.evaluate(() => localStorage.setItem('wonderland.plays.v3', JSON.stringify([{ id: 'x1', s1: 'A', reflection: 'Set up a safe-word, £W100 lesson' }])));
  await p.click('#facLink'); await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#saveCsv')]);
  const body = require('fs').readFileSync(await dl.path(), 'utf8');
  console.log('file:// save ->', dl.suggestedFilename(), '| bytes', body.length, '| BOM', body.charCodeAt(0) === 0xFEFF, '| has £ row', body.includes('£W100'), '| errors', errs.length ? errs : 'none');
  await b.close();
})();
