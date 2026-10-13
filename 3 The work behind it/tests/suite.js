const { chromium } = require('playwright');
const SP = require('path').join(__dirname, 'output'); require('fs').mkdirSync(SP + '/shots', { recursive: true });
const URL = process.env.GAME_URL || require('url').pathToFileURL(require('path').resolve(__dirname, '..', '..', '1 PLAY THE GAME.html')).href;
const results = [], errs = [];
const check = (c, m) => { const r = (c ? 'PASS ' : 'FAIL ') + m; results.push(r); console.log(r); };
const txt = async (p, sel) => ((await p.locator(sel).first().textContent()) || '').replace(/\s+/g, ' ').trim();
const tap = async (p, sel) => { await p.waitForTimeout(330); await p.click(sel); };
const watch = (p, tag) => { p.on('pageerror', e => errs.push(tag + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|fonts\.g/.test(m.text())) errs.push(tag + ': ' + m.text()); }); };
const S = (p, expr) => p.evaluate(expr);

async function setup(p, counts, dots) {
  await tap(p, '#start'); await tap(p, '#next'); await tap(p, '#yes');
  for (const [r, n] of Object.entries(counts)) for (let i = 0; i < n; i++) await tap(p, `[data-r="${r}"][data-d="1"]`);
  await tap(p, '#next');
  for (const [id, v] of Object.entries(dots)) await p.locator(`#ln-entry-${id}`).fill(String(v));
  await tap(p, '#go'); await p.waitForTimeout(350);
}
async function finishStation(p, opts = {}) {
  if (await p.locator('#holdbar').count()) await p.waitForTimeout(41000);
  if (await p.locator('#deck').count()) { await p.keyboard.press(opts.card || '1'); await p.waitForTimeout(950); await tap(p, '#deckGo'); }
  if (await p.locator('#revBtn').count()) await tap(p, '#revBtn');
  await tap(p, '#next'); await p.waitForTimeout(350);
}

(async () => {
  const b = await chromium.launch(); const PART = process.argv[2] || 'all'; const run = n => PART === 'all' || PART.split(',').includes(String(n));

  /* 1. four-person family, reference flow, research record */
  if (run(1))
  {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 } });
    const p = await ctx.newPage(); watch(p, 'family');
    await p.goto(URL); await p.waitForTimeout(700);
    check(/Press Button to Start/.test(await txt(p, '.bigline')), 'title: "Press Button to Start", as in the reference');
    check((await txt(p, '#start')) === '' && (await p.getAttribute('#start', 'aria-label')) === 'Start', 'title: blank round start button, labelled Start for screen readers');
    check((await txt(p, '#timeLeft')) === '', 'title: no Time Remaining counter (attract screen)');
    const bgPixel = await p.evaluate(() => { const c = document.getElementById('bg'); const d = c.getContext('2d').getImageData(Math.floor(c.width / 2), Math.floor(c.height * 0.85), 1, 1).data; return d[3]; });
    check(bgPixel === 255, 'synthwave backdrop is drawn');
    await p.screenshot({ path: SP + '/shots/a1-title.png' });
    await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    check((await txt(p, '#app .phead')) === 'What is the game about?', 'rules open with "What is the game about?"');
    check(await p.locator('#app h3', { hasText: 'How to play?' }).count() === 1 && await p.locator('#app .phead', { hasText: 'Now, press YES to continue!' }).count() === 1, 'rules: "How to play?" and "Now, press YES to continue!"');
    check((await txt(p, '#next')) === 'Yes' && (await txt(p, '#back')) === 'No', 'rules: blue Yes, red No');
    check(/Time Remaining: \d+s/.test(await txt(p, '#timeLeft')), 'rules: faint "Time Remaining" counter, as in the reference');
    await p.screenshot({ path: SP + '/shots/a2-rules.png', fullPage: true });
    await p.keyboard.press('y'); await p.waitForTimeout(350);
    check((await txt(p, '#app .phead')) === 'This game is also research', 'Y key continues to the consent notice');
    await p.keyboard.press('y'); await p.waitForTimeout(350);
    check((await txt(p, '#app .phead')) === "Who's playing today?", 'Y key agrees; household setup opens');
    for (const r of ['parent', 'parent', 'teen', 'grandparent']) await tap(p, `[data-r="${r}"][data-d="1"]`);
    check(/2 adults \+ 1 teen \+ 1 grandparent/.test(await txt(p, '#hhsum')), 'household reads "2 adults + 1 teen + 1 grandparent"');
    await tap(p, '#next');
    check(await p.locator('#go').isDisabled(), 'entry: locked until every dot is placed');
    const entry = { P1: 20, P2: 45, T1: 15, G1: 80 };
    for (const [id, v] of Object.entries(entry)) await p.locator(`#ln-entry-${id}`).fill(String(v));
    check(!(await p.locator('#go').isDisabled()), 'entry: unlocks when all four dots are placed');
    await tap(p, '#go'); await p.waitForTimeout(350);

    const commits = ['B', 'A', 'A', 'C', 'B', 'A', 'B', 'B', 'C', 'A'];
    const splitAt = [false, true, true, false, true, false, true, false, true, false];
    const seen = {};
    for (let i = 0; i < 10; i++) {
      check(await p.locator('.medal').count() === 1, `S${i + 1}: character medallion shown`);
      const voters = ['P1', 'P2', 'T1', 'G1'];
      for (let t = 0; t < 4; t++) {
        if (await p.locator('#mine').count()) { await p.keyboard.press('y'); await p.waitForTimeout(120); }
        if (await p.locator('.rolecard').count()) seen[`S${i + 1}-${voters[t]}`] = true;
        const vote = splitAt[i] ? ['A', 'B', 'C', commits[i]][t] : commits[i];
        await p.keyboard.press(vote.toLowerCase()); await p.waitForTimeout(120);
        if (i === 1 && t === 0) await p.screenshot({ path: SP + '/shots/a3-vote.png', fullPage: true });
      }
      if (splitAt[i]) {
        check(/You have 90 seconds to agree/.test(await txt(p, '#talkmsg')), `S${i + 1}: split starts the 90-second negotiation`);
        if (i === 6) check(/the parents decide/.test(await txt(p, '#talkmsg')), 'S7: lead rule names "the parents" (two adults)');
        await tap(p, `#action [data-k="${commits[i]}"]`);
      } else {
        check(/The votes agree/.test(await txt(p, '#action')), `S${i + 1}: unanimous vote goes straight to the stamp`);
        await tap(p, '#stampIt');
      }
      await p.waitForTimeout(350);
      if (i === 4) check(await p.locator('#holdbar').count() === 1 && (await txt(p, '#timeLeft')) === '', 'S5: 40-second hold runs, idle counter paused');
      if (i === 9 && await p.locator('#deck').count()) { await p.keyboard.press('2'); await p.waitForTimeout(950); await p.screenshot({ path: SP + '/shots/a4-deck.png', fullPage: true }); await tap(p, '#deckGo'); }
      if (i === 5) { await finishStation(p, { card: '1' }); continue; }
      await finishStation(p);
      if (i === 0) check(/Station 2\/10/.test(await txt(p, '#app .eyebrow:nth-of-type(1)')) || /Station 02\/10/.test(await p.locator('#app').textContent()), 'moves on to station 2');
    }
    check(seen['S2-P1'] && seen['S2-P2'] && !seen['S2-T1'] && !seen['S2-G1'], 'S2: fee card private to the parents');
    check(seen['S6-T1'] && !seen['S6-G1'], 'S6: "which call was real" private to the teenager');
    check(seen['S9-P1'] && !seen['S9-T1'], 'S9: 7-year retention private to the parents');
    check(/Looking-Glass Hall/.test(await txt(p, '#app .eyebrow')), 'reaches the Looking-Glass Hall');
    check(await p.locator('.dialwrap svg polygon').count() === 1, 'hall: reference-style dial with pointer');
    check(/You took the calibrated path \d+% of the time/.test(await txt(p, '.bigline')), 'hall: "' + await txt(p, '.bigline') + '"');
    check(/Household$/.test(await txt(p, '.resulthead')), 'hall: archetype header "' + await txt(p, '.resulthead') + '"');
    check(/split on 5 of 10 stations/.test(await p.locator('#app').textContent()), 'hall: "split on 5 of 10 stations"');
    await p.screenshot({ path: SP + '/shots/a5-hall.png', fullPage: true });
    await tap(p, '#out');
    for (const [id, v] of Object.entries({ P1: 35, P2: 45, T1: 30, G1: 60 })) await p.locator(`#ln-exit-${id}`).fill(String(v));
    check(/15 toward worry/.test(await txt(p, '#lv-exit-P1')), 'exit: each person\'s shift shown');
    await p.locator('#refl').click(); await p.keyboard.type('Yes: set up a safe-word, and ask the Cat for sources. No names.');
    check(await p.locator('#app .phead', { hasText: 'Drop your passport' }).count() === 1, 'typing y, n, a in the reflection box does not press buttons');
    await p.screenshot({ path: SP + '/shots/a6-exit.png', fullPage: true });
    await p.mouse.click(5, 5); await p.waitForTimeout(100);
    await p.keyboard.press('y'); await p.waitForTimeout(500);
    check((await txt(p, '#app .phead')) === 'Saving your responses.', 'Y drops the passport: "Saving your responses."');
    await tap(p, '#facLink'); await p.fill('#pinIn', '0000'); await p.keyboard.press('Enter');
    check(/isn't right/.test(await txt(p, '#pinMsg')), 'facilitator: wrong PIN refused');
    await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    check(/1 passport in the ballot box/.test(await txt(p, '#app .phead')), 'facilitator: 1 passport');
    const csv = (await p.locator('#csvBox').textContent()).split('\n');
    const head = csv[0].split(','); const cells = csv[1].match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(s => s.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
    const row = {}; head.forEach((h, j) => row[h] = cells[j]);
    check(head.length === 63, 'CSV: 63 columns');
    check(commits.every((c, i) => row['s' + (i + 1)] === c) && splitAt.every((s, i) => row['split' + (i + 1)] === (s ? '1' : '0')), 'CSV: choices and splits match play');
    check(row.votes2 === 'P1:A P2:B T1:C G1:A', 'CSV: who voted what (' + row.votes2 + ')');
    check(['card2', 'card3', 'card6', 'card7', 'card10'].every(k => row[k]) && row.card1 === '', 'CSV: chance cards recorded only where drawn');
    check(row.entry_parent_mean === '32.5' && row.exit_grandparent_mean === '60', 'CSV: generation means');
    check(row.reflection.startsWith('Yes: set up a safe-word'), 'CSV: reflection intact');
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#saveCsv')]);
    const fn = dl.suggestedFilename(), body = require('fs').readFileSync(await dl.path(), 'utf8');
    check(/^wonderland-results-\d{4}-\d{2}-\d{2}-\d{4}\.csv$/.test(fn) && body.charCodeAt(0) === 0xFEFF && body.slice(1) === (await p.locator('#csvBox').textContent()), 'facilitator: "Save results file" saves the same CSV as a file (' + fn + ')');
    check(/Saved to your Downloads folder/.test(await txt(p, '#saveCsv')), 'facilitator: button confirms where the file went');
    await tap(p, '#backFac');
    await ctx.close();
  }

  /* 2. solo, keyboard-driven, decline at the ballot box */
  if (run(2))
  {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 1100 } });
    const p = await ctx.newPage(); watch(p, 'solo');
    await p.goto(URL); await p.waitForTimeout(400);
    await p.keyboard.press('Enter'); await p.waitForTimeout(350); await p.keyboard.press('y'); await p.waitForTimeout(350); await p.keyboard.press('y'); await p.waitForTimeout(350);
    await tap(p, '[data-r="teen"][data-d="1"]'); await p.waitForTimeout(350); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    await p.locator('#ln-entry-T1').focus(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
    check(!(await p.locator('#go').isDisabled()), 'keyboard: arrow keys place a dot on the line');
    await p.locator('#go').focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    for (let i = 0; i < 10; i++) {
      check(await p.locator('.votebox').count() === 0, `solo S${i + 1}: no private vote`);
      if (i === 8) check(/7 years/.test(await txt(p, '.prop')), 'S9 with no parent: retention shown on the shared card');
      await p.keyboard.press(i === 4 ? 'a' : 'c'); await p.waitForTimeout(350);
      if (await p.locator('#deck').count()) { const n = await p.locator('.dcard').count(); await p.keyboard.press(String(n)); await p.waitForTimeout(950); if (i === 4) check(n === 4, 'S5 A: 4-card deck, key 4 draws the fourth'); await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
      if (i === 1) check(/FOMO card/.test(await txt(p, '.readcard')), 'S2 C: FOMO card read aloud');
      if (i === 9) check(/Inflation card/.test(await txt(p, '.readcard')) && await p.locator('.stamps span').count() === 2, 'S10 C: inflation card stamped each round');
      await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    }
    check(/Looking-Glass Hall/.test(await txt(p, '#app .eyebrow')), 'keyboard-only run reaches the hall');
    check(await p.locator('#app .phead', { hasText: 'Where your family split' }).count() === 0, 'solo hall: no split record');
    await p.keyboard.press('Enter'); await p.waitForTimeout(350); await p.keyboard.press('n'); await p.waitForTimeout(400);
    check((await txt(p, '#app .phead')) === 'Nothing was saved.', 'N at the ballot box saves nothing');
    check(await S(p, () => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]').length) === 0, 'storage still empty after declining');
    await ctx.close();
  }

  /* 3. double taps, 12 players, facilitator mid-game, R reset, storage failure */
  if (run(3))
  {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 1100 } });
    const p = await ctx.newPage(); watch(p, 'edge');
    await p.goto(URL); await p.waitForTimeout(400);
    await setup(p, { parent: 1 }, { P1: 50 });
    const w0 = await S(p, () => S.wallet.time);
    await p.dblclick('#action [data-k="B"]'); await p.waitForTimeout(400);
    check(await S(p, () => S.wallet.time) === w0 - 1 && await S(p, () => S.picks.filter(Boolean).length) === 1, 'double-click on a choice commits once');
    await p.waitForTimeout(350); await p.dblclick('#next'); await p.waitForTimeout(450);
    check(await S(p, () => S.idx) === 1 && await S(p, () => S.picks[1] === undefined), 'double-click on Next moves one station and casts nothing');
    await tap(p, '#facLink'); await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await p.waitForTimeout(350); await tap(p, '#backFac');
    check(await S(p, () => S.screen === 'station' && S.idx === 1), 'facilitator opened mid-game returns to the same station');
    await p.waitForTimeout(350); await p.keyboard.press('r'); await p.waitForTimeout(350);
    check(await p.locator('#start').count() === 1, 'R key resets to the start screen, as in the reference');
    await setup(p, { parent: 4, teen: 4, grandparent: 4 }, Object.fromEntries(['P1','P2','P3','P4','T1','T2','T3','T4','G1','G2','G3','G4'].map((id, i) => [id, i * 8])));
    for (let t = 0; t < 12; t++) { if (await p.locator('#mine').count()) { await p.keyboard.press('y'); await p.waitForTimeout(60); } await p.keyboard.press(['a', 'b', 'c'][t % 3]); await p.waitForTimeout(60); }
    check(await p.locator('.tallyrow > span').count() === 12, '12-player household: all 12 private votes tallied');
    await p.screenshot({ path: SP + '/shots/a7-twelve.png', fullPage: true });
    await p.keyboard.press('r'); await p.waitForTimeout(350);
    await setup(p, { grandparent: 1 }, { G1: 70 });
    for (let i = 0; i < 10; i++) { await p.keyboard.press('b'); await p.waitForTimeout(350); if (await p.locator('#holdbar').count()) await p.waitForTimeout(41000); if (await p.locator('#deck').count()) { await p.keyboard.press('1'); await p.waitForTimeout(950); await p.keyboard.press('Enter'); await p.waitForTimeout(350); } await p.keyboard.press('Enter'); await p.waitForTimeout(350); }
    check(/Caterpillar/.test(await txt(p, '.resulthead')), 'all-B lands on the Caterpillar Household');
    await p.keyboard.press('Enter'); await p.waitForTimeout(350);
    await p.evaluate(() => { Storage.prototype.setItem = function () { throw new Error('quota'); }; });
    await p.keyboard.press('y'); await p.waitForTimeout(400);
    check(/couldn't save/.test(await txt(p, '#app .lede')), 'storage failure is reported honestly, not as saved');
    await ctx.close();
  }

  /* 4. timers and idle on a fake clock */
  if (run(4))
  {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 1100 }, reducedMotion: 'reduce' });
    const q = await ctx.newPage(); watch(q, 'clock');
    await q.clock.install({ time: new Date('2026-10-24T09:00:00Z') }); await q.clock.pauseAt(new Date('2026-10-24T09:00:01Z')); await q.goto(URL); await q.clock.runFor(600);
    const qtap = async sel => { await q.clock.runFor(350); await q.click(sel); };
    await qtap('#start'); await qtap('#next'); await qtap('#yes');
    await qtap('[data-r="parent"][data-d="1"]'); await qtap('[data-r="teen"][data-d="1"]'); await qtap('#next');
    await q.locator('#ln-entry-P1').fill('40'); await q.locator('#ln-entry-T1').fill('20'); await qtap('#go'); await q.clock.runFor(350);
    await q.keyboard.press('b'); await q.keyboard.press('y'); await q.keyboard.press('b');
    if (!(await q.locator('#stampIt').count())) { console.log('DIAG before stamp: ' + JSON.stringify(await q.evaluate(() => ({ screen: S.screen, idx: S.idx, phase: S.phase, turn: S.voteTurn, hidden: S.voteHidden, votes: S.votes[S.idx], active: document.activeElement && (document.activeElement.id || document.activeElement.tagName), idle: idleShown, members: S.members.map(m => m.id) })))); await q.screenshot({ path: SP + '/shots/diag-stamp.png' }); }
    await qtap('#stampIt'); await q.clock.runFor(350);
    await qtap('#next'); await q.clock.runFor(350);
    await q.keyboard.press('a'); await q.keyboard.press('y'); await q.keyboard.press('a'); await q.clock.runFor(400);
    check(await q.locator('#stampIt').count() === 1, 'S2: both vote A before the sand runs out');
    await q.clock.runFor(61000);
    check(/Everyone voted A, but the sand ran out/.test(await txt(q, '#action')) && await q.locator('#action [data-k="A"]').isDisabled(), 'S2: sand runs out on the tally; A becomes sold out');
    await q.locator('#action [data-k="B"]').click(); await q.clock.runFor(400);
    check(await q.evaluate(() => S.picks[1]) === 'B', 'S2: household recommits B');
    await qtap('#next'); await q.clock.runFor(350);
    await q.keyboard.press('a'); await q.keyboard.press('y'); await q.keyboard.press('c'); await q.clock.runFor(400);
    await q.clock.runFor(91000);
    check(/Time's up: the parent decides/.test(await txt(q, '#talkmsg')), 'S3: after 90 seconds, "Time\'s up: the parent decides"');
    await qtap('#action [data-k="C"]'); await q.clock.runFor(400);
    check(await q.evaluate(() => S.ranOut[2]) === true, 'S3: timeout recorded for the CSV ran_out column');
    await q.clock.runFor(151000);
    check(!(await q.locator('#idle').isHidden()), 'idle: "Still in Wonderland?" after 150 seconds');
    await q.clock.runFor(21000);
    check(await q.locator('#start').count() === 1, 'idle: resets to the start 20 seconds later');
    check(await q.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]').length) === 0, 'idle: abandoned game saved nothing');
    await ctx.close();
  }

  /* 5. phone width */
  if (run(5))
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 860 }, hasTouch: true });
    const m = await ctx.newPage(); watch(m, 'phone');
    await m.goto(URL); await m.waitForTimeout(400);
    const widths = [await m.evaluate(() => document.documentElement.scrollWidth)];
    await setup(m, { parent: 1, teen: 1 }, { P1: 40, T1: 60 });
    widths.push(await m.evaluate(() => document.documentElement.scrollWidth));
    await m.screenshot({ path: SP + '/shots/a8-phone.png', fullPage: true });
    await m.keyboard.press('a'); await m.keyboard.press('y'); await m.keyboard.press('a'); await m.waitForTimeout(350);
    await m.keyboard.press('Enter'); await m.waitForTimeout(400);
    widths.push(await m.evaluate(() => document.documentElement.scrollWidth));
    check(widths.every(w => w === 390), 'phone: no sideways scroll on title, station, outcome (' + widths.join('/') + ')');
    await ctx.close();
  }

  /* 6. overlays: PIN and idle trap focus, close cleanly, and never outlive a reset */
  if (run(6))
  {
    const ctx = await b.newContext({ viewport: { width: 1000, height: 900 }, reducedMotion: 'reduce' });
    const q = await ctx.newPage(); watch(q, 'overlay');
    await q.clock.install({ time: new Date('2026-10-24T09:00:00Z') }); await q.clock.pauseAt(new Date('2026-10-24T09:00:01Z')); await q.goto(URL); await q.clock.runFor(600);
    const inert = () => q.evaluate(() => document.querySelector('.table').inert);
    const act = () => q.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName) : ''; });
    await q.click('#facLink'); await q.clock.runFor(100);
    check(!(await q.locator('#pin').isHidden()) && await inert() && (await act()) === 'pinIn', 'PIN: opens, page behind goes inert, PIN box has focus');
    await q.keyboard.press('Tab'); const t1 = await act(); await q.keyboard.press('Tab'); const t2 = await act();
    check(t1 !== 'start' && t2 !== 'start' && !(await q.evaluate(() => document.querySelector('.table').contains(document.activeElement))), 'PIN: Tab stays out of the page behind (' + t1 + ', ' + t2 + ')');
    await q.locator('#pinIn').focus(); await q.keyboard.press('Escape'); await q.clock.runFor(50);
    check(await q.locator('#pin').isHidden() && !(await inert()) && (await act()) === 'facLink', 'PIN: Escape closes it and focus returns to the Facilitator button');
    await q.click('#facLink'); await q.clock.runFor(100);
    await q.mouse.click(12, 450); await q.clock.runFor(50);
    check(await q.locator('#pin').isHidden() && !(await inert()), 'PIN: tapping outside the box closes it');
    await q.click('#facLink'); await q.clock.runFor(100);
    await q.click('#pin label'); await q.clock.runFor(50);
    check(!(await q.locator('#pin').isHidden()), 'PIN: tapping inside the box keeps it open');
    await q.locator('#pinIn').fill('0000'); await q.keyboard.press('Enter'); await q.clock.runFor(50);
    check(/isn't right/.test(await txt(q, '#pinMsg')) && !(await q.locator('#pin').isHidden()) && await inert(), 'PIN: wrong PIN is refused and the box stays up');
    await q.keyboard.press('r'); await q.keyboard.press('m'); await q.clock.runFor(50);
    check(await q.evaluate(() => S.screen) === 'title' && !(await q.locator('#pin').isHidden()), 'PIN: game shortcuts do nothing while the box is up');
    await q.locator('#pinIn').fill('1865'); await q.keyboard.press('Enter'); await q.clock.runFor(100);
    check(await q.evaluate(() => S.screen) === 'fac' && await q.locator('#pin').isHidden() && !(await inert()), 'PIN: right PIN opens the facilitator panel with the page live again');
    await q.evaluate(() => resetToTitle()); await q.clock.runFor(100);
    await q.click('#facLink'); await q.clock.runFor(100);
    await q.clock.runFor(61000);
    check(await q.locator('#pin').isHidden() && !(await inert()), 'PIN: a forgotten PIN box closes itself after a minute');
    await q.evaluate(() => go('rules')); await q.clock.runFor(100);
    await q.click('#facLink'); await q.clock.runFor(100);
    await q.evaluate(() => { lastInput = Date.now() - 89500; }); await q.clock.runFor(1200);
    check(await q.evaluate(() => S.screen) === 'title' && await q.locator('#pin').isHidden() && !(await inert()), 'PIN: a kiosk reset never leaves the PIN box up');
    await q.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 0; startStation(); go('station'); lastInput = Date.now(); }); await q.clock.runFor(400);
    await q.locator('#action [data-k="B"]').focus();
    await q.clock.runFor(151000);
    check(!(await q.locator('#idle').isHidden()) && await inert(), 'idle: "Still in Wonderland?" covers an inert page');
    await q.keyboard.press('Shift'); await q.clock.runFor(100);
    check(await q.locator('#idle').isHidden() && !(await inert()) && await q.evaluate(() => document.activeElement && document.activeElement.dataset.k === 'B'), 'idle: any key dismisses it and focus goes back where it was');
    check(await q.evaluate(() => S.screen) === 'station' && await q.evaluate(() => S.votes[0] && Object.keys(S.votes[0]).length) === 0, 'idle: the dismissing key does not cast a vote');
    await q.clock.runFor(151000); await q.mouse.click(500, 450); await q.clock.runFor(100);
    check(await q.locator('#idle').isHidden() && !(await inert()) && await q.evaluate(() => S.screen) === 'station', 'idle: a tap dismisses it without pressing what was underneath');
    await ctx.close();
  }

  await b.close();
    console.log('\n' + results.filter(r => r.startsWith('PASS')).length + ' of ' + results.length + ' pass; page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
})();
