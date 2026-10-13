const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const w of [360, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce', hasTouch: true });
    const p = await ctx.newPage();
    await p.goto('file:///C:/path/to/1%20PLAY%20THE%20GAME.html'); await p.waitForTimeout(250);
    const reset = () => p.evaluate(() => { stopHold(); speechStop(); closePin(); hideIdle(); S = fresh(); dealt = null; });
    await reset(); await p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; go('household'); }); await p.waitForTimeout(300);
    await (await p.$('.rulepanel')).screenshot({ path: `${out}/el-${w}-household.png` });
    await reset(); await p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 4; startStation(); go('station'); commit('A'); }); await p.waitForTimeout(400);
    await (await p.$('#action')).screenshot({ path: `${out}/el-${w}-deck4.png` });
    await p.evaluate(() => pickCard(0)); await p.waitForTimeout(900);
    await (await p.$('#deck')).screenshot({ path: `${out}/el-${w}-deck4-drawn.png` });
    await reset(); await p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 9; startStation(); go('station'); commit('B'); }); await p.waitForTimeout(400);
    await p.evaluate(() => pickCard(0)); await p.waitForTimeout(900);
    await (await p.$('#deck')).screenshot({ path: `${out}/el-${w}-deck3-drawn.png` });
    await reset(); await p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 6; startStation(); go('station'); commit('B'); }); await p.waitForTimeout(400);
    const ph = await p.evaluate(() => S.phase); if (ph === 'deck') { await p.evaluate(() => pickCard(0)); await p.waitForTimeout(900); await (await p.$('#deck')).screenshot({ path: `${out}/el-${w}-deck2-drawn.png` }); }
    await reset(); await p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.picks = 'BAACBABBCA'.split(''); S.splits = [0, 1, 1, 0, 1, 0, 1, 0, 1, 0].map(Boolean); S.votes = S.picks.map((x, i) => ({ P1: x, P2: S.splits[i] ? 'C' : x, T1: x, G1: x })); S.wallet = { money: -3, time: 21, privacy: 3, trust: 22, fair: 17 }; S.idx = 9; go('hall'); }); await p.waitForTimeout(1500);
    const ax = await p.$$('.axis'); if (ax[0]) await ax[0].screenshot({ path: `${out}/el-${w}-axis.png` });
    await reset(); await p.evaluate(() => { go('title'); openPin(); }); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/el-${w}-pin.png` });
    await ctx.close();
  }
  await b.close();
})();
