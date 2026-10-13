const { chromium } = require('playwright');
const SP = require('path').join(__dirname, 'output'); require('fs').mkdirSync(SP + '/shots', { recursive: true });
const results = [], errs = [];
const check = (c, m) => { const r = (c ? 'PASS ' : 'FAIL ') + m; results.push(r); console.log(r); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  for (const host of ['sandboxed', 'sameorigin', 'fullscreen']) {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1000 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(host + ' pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push(host + ' console: ' + m.text()); });
    await p.goto(`http://127.0.0.1:8765/${host}.html`); await wait(900);
    const f = p.frames().find(x => /game\.html/.test(x.url()));
    const F = p.frameLocator('#g');
    const txt = async sel => ((await F.locator(sel).first().textContent()) || '').replace(/\s+/g, ' ').trim();
    const key = async (k, ms = 350) => { await p.keyboard.press(k); await wait(ms); };
    check(!!f, `${host}: game loads inside the iframe`);
    const storageOK = await f.evaluate(() => { try { localStorage.setItem('x', '1'); localStorage.removeItem('x'); return true; } catch (e) { return false; } });
    console.log(`   (${host}: localStorage ${storageOK ? 'works' : 'throws'}; fullscreenEnabled ${await f.evaluate(() => document.fullscreenEnabled)})`);
    const px = await f.evaluate(() => { const c = document.getElementById('bg'); return c.getContext('2d').getImageData(Math.floor(c.width / 2), Math.floor(c.height * 0.85), 1, 1).data[3]; });
    check(px === 255, `${host}: synthwave backdrop draws`);
    const fsHidden = await f.evaluate(() => document.getElementById('fsBtn').hidden);
    check(fsHidden === !(await f.evaluate(() => document.fullscreenEnabled)), `${host}: Full screen button ${fsHidden ? 'hidden (not allowed here)' : 'shown (allowed here)'}`);
    await wait(350); await F.locator('#start').click(); await wait(400);
    check((await txt('#app .phead')) === 'What is the game about?', `${host}: start button works`);
    await key('m', 150); const snd1 = await txt('#sndBtn'); await key('m', 150); const snd2 = await txt('#sndBtn');
    check(snd1 !== snd2, `${host}: sound toggle works (${snd1} / ${snd2})`);
    await key('y'); await key('y');
    await wait(350); await F.locator('[data-r="parent"][data-d="1"]').click(); await wait(400);
    await key('Enter');
    await F.locator('#ln-entry-P1').fill('30'); await wait(350); await F.locator('#go').click(); await wait(400);
    for (let i = 0; i < 10; i++) {
      await key(i === 4 ? 'c' : 'a');
      if (await F.locator('#deck').count()) { await key('1', 950); await key('Enter'); }
      await key('Enter');
    }
    check(/Looking-Glass Hall/.test(await txt('#app .eyebrow')), `${host}: plays through all ten stations to the hall`);
    await key('Enter');
    await F.locator('#ln-exit-P1').fill('55'); await wait(300);
    await p.mouse.click(8, 8); await wait(350);
    await key('y', 500);
    const head = await txt('#app .phead'), lede = await txt('#app .lede');
    if (storageOK) check(head === 'Saving your responses.', `${host}: passport saved ("${head}")`);
    else check(/couldn't save/.test(lede), `${host}: storage blocked, says so honestly ("${lede.slice(0, 60)}...")`);
    await F.locator('#facLink').click(); await wait(200);
    await F.locator('#pinIn').fill('1865'); await key('Enter', 450);
    const fac = await txt('#app .phead');
    check(storageOK ? /1 passport/.test(fac) : /0 passports/.test(fac), `${host}: facilitator panel opens ("${fac}")`);
    if (storageOK) {
      check(await F.locator('#saveCsv').count() === 0, `${host}: no Save results file button inside a frame (downloads are blocked there)`);
      await F.locator('#copyCsv').click(); await wait(400);
      const cb = await txt('#copyCsv');
      check(/Copied|Selected/.test(cb), `${host}: Copy CSV responds ("${cb}")`);
      const rows = await f.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]'));
      check(rows.length === 1 && rows[0].s1 === 'A' && rows[0].s5 === 'C' && rows[0].exit_parent_mean == 55, `${host}: stored row matches the play`);
    }
    await F.locator('#backFac').click(); await wait(300);
    await p.screenshot({ path: `${SP}/shots/frame-${host}.png` });
    await ctx.close();
  }
  await b.close();
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + ' of ' + results.length + ' pass; errors: ' + (errs.length ? errs.join(' | ') : 'none'));
})();
