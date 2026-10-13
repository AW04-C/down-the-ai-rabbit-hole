const { chromium } = require('playwright');
const out = process.argv[2], url = 'http://127.0.0.1:8765/game.html';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(700);
  await p.evaluate(() => go('rules')); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/k-rules.png` });
  await p.evaluate(() => { S = fresh(); S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.idx = 1; startStation(); go('station'); }); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}/k-station.png` });
  await p.evaluate(() => { S = fresh(); S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.picks = 'BAACBABBCA'.split(''); S.splits = [0, 1, 1, 0, 1, 0, 1, 0, 1, 0].map(Boolean); S.votes = S.picks.map((x, i) => ({ P1: x, P2: S.splits[i] ? 'C' : x, T1: x, G1: x })); S.wallet = { money: -3, time: 21, privacy: 3, trust: 22, fair: 17 }; S.idx = 9; go('hall'); }); await p.waitForTimeout(1600);
  await p.screenshot({ path: `${out}/k-hall.png` });
  await b.close(); console.log('errors:', errs.length ? errs : 'none');
})();
