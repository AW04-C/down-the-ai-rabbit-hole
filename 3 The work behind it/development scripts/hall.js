const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(200);
  await p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.picks = 'BAACBABBCA'.split(''); S.splits = [0, 1, 1, 0, 1, 0, 1, 0, 1, 0].map(Boolean); S.votes = S.picks.map((x, i) => ({ P1: x, P2: S.splits[i] ? 'C' : x, T1: x, G1: x })); S.wallet = { money: -3, time: 21, privacy: 3, trust: 22, fair: 17 }; S.idx = 9; go('hall'); });
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const B = document.querySelector('.screen').getBoundingClientRect();
    return [...document.querySelectorAll('.screen b')].map(e => { const r = e.getBoundingClientRect(); return { txt: e.textContent.slice(0, 40), right: Math.round(r.right), left: Math.round(r.left), parent: e.parentElement.className, gp: e.parentElement.parentElement.className, screenR: Math.round(B.right), ws: getComputedStyle(e).whiteSpace, pws: getComputedStyle(e.parentElement).whiteSpace }; }).filter(x => x.right > x.screenR);
  });
  console.log(JSON.stringify(r, null, 1));
  const el = await p.$('.screen');
  const bad = await p.evaluate(() => { const B = document.querySelector('.screen').getBoundingClientRect(); const e = [...document.querySelectorAll('.screen b')].find(e => e.getBoundingClientRect().right > B.right); if (!e) return null; const c = e.closest('div'); c.scrollIntoView(); const r = c.getBoundingClientRect(); return { y: r.top + window.scrollY, h: r.height }; });
  console.log(bad);
  if (bad) await p.screenshot({ path: process.argv[2] + '/hall-spill.png', clip: { x: 0, y: Math.max(0, bad.y - 60), width: 390, height: Math.min(500, bad.h + 160) }, fullPage: true });
  await b.close();
})();
