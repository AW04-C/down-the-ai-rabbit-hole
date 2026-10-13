const { chromium } = require('playwright');
const SP = '.';
const URL = 'file:///C:/path/to/1%20PLAY%20THE%20GAME.html';
const results = []; const errs = [];
const check = (c, m) => { results.push((c ? 'PASS ' : 'FAIL ') + m); };
const txt = async (p, sel) => (await p.locator(sel).first().textContent() || '').trim();

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1000, height: 1250 } });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_TUNNEL|fonts\.g/.test(m.text())) errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(500);

  // reference-style flow driven by arcade keys
  check(/Press to start/.test(await txt(p, '#start')), 'title screen has an arcade start button');
  await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  check((await txt(p, 'h2')) === 'What is the game about?', 'Enter opens rules: "What is the game about?"');
  check(await p.locator('h3', { hasText: 'How to play?' }).count() === 1, 'rules include "How to play?"');
  await p.screenshot({ path: SP + '/shots/1-rules.png', fullPage: true });
  await p.keyboard.press('y'); await p.waitForTimeout(250);
  check((await txt(p, 'h2')) === 'This game is also research', 'Y continues to the consent notice');
  await p.keyboard.press('y'); await p.waitForTimeout(250);
  check((await txt(p, 'h2')) === "Who's playing today?", 'Y agrees and opens household setup');

  // household: 2 adults + 1 teen + 1 grandparent
  const plus = r => p.click(`[data-r="${r}"][data-d="1"]`);
  await plus('parent'); await plus('parent'); await plus('teen'); await plus('grandparent');
  check(/2 adults \+ 1 teen \+ 1 grandparent/.test(await p.locator('.stack.loose > p.small').textContent()), 'household reads "2 adults + 1 teen + 1 grandparent"');
  await p.click('#next'); await p.waitForTimeout(250);

  // entry line
  check(await p.locator('#go').isDisabled(), 'cannot enter until everyone has placed a dot');
  const entry = { P1: 20, P2: 45, T1: 15, G1: 80 };
  for (const [id, v] of Object.entries(entry)) await p.locator(`#ln-entry-${id}`).fill(String(v));
  check(!(await p.locator('#go').isDisabled()), 'enter unlocks once all four dots are placed');
  await p.click('#go'); await p.waitForTimeout(300);

  const commits = ['B', 'A', 'A', 'C', 'B', 'A', 'B', 'B', 'C', 'A'];
  const splitAt = [false, true, true, false, true, false, true, false, true, false];
  const roleCardSeen = {};
  for (let i = 0; i < 10; i++) {
    const heading = await txt(p, 'h2');
    const voters = ['P1', 'P2', 'T1', 'G1'];
    for (let t = 0; t < 4; t++) {
      if (await p.locator('#mine').count()) { await p.click('#mine'); await p.waitForTimeout(80); }
      if (await p.locator('.rolecard').count()) roleCardSeen[`S${i + 1}-${voters[t]}`] = true;
      const vote = splitAt[i] ? ['A', 'B', 'C', commits[i]][t] : commits[i];
      await p.keyboard.press(vote.toLowerCase()); await p.waitForTimeout(80);
      if (i === 1 && t === 0) await p.screenshot({ path: SP + '/shots/2-private-vote.png', fullPage: true });
    }
    if (splitAt[i]) {
      check(/You have 90 seconds to agree/.test(await txt(p, '#talkmsg')), `S${i + 1} split: 90-second negotiation starts`);
      if (i === 6) check(/the parents decide/.test(await txt(p, '#talkmsg')), 'S7 split: lead rule names the parents (two adults)');
      await p.click(`#action [data-k="${commits[i]}"]`);
    } else {
      check(/The votes agree/.test(await txt(p, '#action')), `S${i + 1} unanimous vote goes straight to the stamp`);
      await p.click('#stampIt');
    }
    await p.waitForTimeout(250);
    if (await p.locator('#holdbar').count()) { check(true, `S${i + 1} hold starts`); await p.waitForTimeout(41000); }
    if (await p.locator('#deck').count()) {
      const cards = await p.locator('.dcard').count();
      await p.keyboard.press('1'); await p.waitForTimeout(900);
      if (i === 9) await p.screenshot({ path: SP + '/shots/3-deck.png', fullPage: true });
      check(cards >= 2, `S${i + 1} deck laid out with ${cards} cards`);
      await p.click('#deckGo'); await p.waitForTimeout(200);
    }
    if (await p.locator('#revBtn').count()) await p.click('#revBtn');
    if (i === 1) check(await p.locator('.readcard').count() === 0, 'S2 choice A has no read-aloud card');
    if (i === 3) check(/you escaped|Fairness/.test(await txt(p, '.ledger')), 'S4 ledger shows its md notes');
    await p.click('#next'); await p.waitForTimeout(300);
  }
  check(roleCardSeen['S2-P1'] && roleCardSeen['S2-P2'] && !roleCardSeen['S2-T1'], 'S2 fee card shown privately to the parents only');
  check(roleCardSeen['S6-T1'] && !roleCardSeen['S6-G1'], 'S6 "which call was real" shown privately to the teenager only');
  check(roleCardSeen['S9-P1'] && !roleCardSeen['S9-T1'], 'S9 7-year retention card shown privately to the parents only');

  // hall
  check(/Looking-Glass Hall/.test(await txt(p, '#app .eyebrow')), 'reaches the Looking-Glass Hall');
  const arche = await txt(p, 'h2');
  check(/Household$/.test(arche), 'archetype revealed: ' + arche);
  check(/%/.test(await txt(p, '.headline')), 'reference-style percentage headline: ' + (await txt(p, '.headline')).replace(/\s+/g, ' ').slice(0, 90));
  check(/split on 5 of 10/.test(await p.locator('.stack.loose').textContent()), 'split record: 5 of 10 stations');
  await p.screenshot({ path: SP + '/shots/4-hall.png', fullPage: true });
  await p.click('#out'); await p.waitForTimeout(250);

  // exit + ballot box
  for (const [id, v] of Object.entries({ P1: 35, P2: 45, T1: 30, G1: 60 })) await p.locator(`#ln-exit-${id}`).fill(String(v));
  check(/15 toward worry/.test(await txt(p, '#lv-exit-P1')), 'exit line shows each person\'s shift');
  await p.fill('#refl', 'Set up a safe-word, and ask the Cat for sources.');
  await p.screenshot({ path: SP + '/shots/5-exit.png', fullPage: true });
  await p.locator('#refl').blur(); await p.mouse.click(5, 5);
  await p.keyboard.press('y'); await p.waitForTimeout(1100);
  check(/Your passport is in the ballot box/.test(await txt(p, '#app .eyebrow')), 'Y drops the passport in the ballot box');

  // facilitator
  await p.click('#facLink'); await p.fill('#pinIn', '0000'); await p.keyboard.press('Enter');
  check(/isn't right/.test(await txt(p, '#pinMsg')), 'wrong PIN is refused');
  await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
  check(/1 passport in the ballot box/.test(await txt(p, 'h2')), 'facilitator shows 1 passport');
  const csv = (await txt(p, '#csvBox')).split('\n');
  const head = csv[0].split(','); const row = {};
  const cells = csv[1].match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(s => s.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'));
  head.forEach((h, j) => row[h] = cells[j]);
  check(head.length === 63, `CSV has ${head.length} columns`);
  check(row.n_parents === '2' && row.n_teens === '1' && row.n_grandparents === '1', 'CSV role counts 2/1/1');
  check(commits.every((c, i) => row['s' + (i + 1)] === c), 'CSV s1..s10 match the stamped choices');
  check(splitAt.every((s, i) => row['split' + (i + 1)] === (s ? '1' : '0')), 'CSV split1..split10 match');
  check(row.votes2 === 'P1:A P2:B T1:C G1:A', 'CSV votes2 records who voted what: ' + row.votes2);
  check(['card2', 'card3', 'card6', 'card7', 'card10'].every(k => row[k]), 'CSV records the chance card drawn at 2, 3, 6, 7, 10');
  check(row.card1 === '' && row.card5 === '', 'CSV card is blank where no card was drawn');
  check(row.entry_parent_mean === '32.5' && row.exit_parent_mean === '40' && row.entry_teen_mean === '15' && row.exit_grandparent_mean === '60', 'CSV generation means correct');
  check(row.reflection === 'Set up a safe-word, and ask the Cat for sources.', 'CSV reflection kept intact (with its comma)');
  check(row.ran_out === '0000000000', 'CSV ran_out all zero (no timeouts)');
  console.log('\nCSV row sample:\n  ' + head.slice(0, 20).map(h => h + '=' + row[h]).join('  '));
  await p.click('#backFac'); await p.waitForTimeout(200);

  // solo family that declines
  await p.click('#again'); await p.waitForTimeout(200);
  await p.click('#start'); await p.click('#next'); await p.click('#yes');
  await p.click('[data-r="grandparent"][data-d="1"]'); await p.click('#next');
  await p.locator('#ln-entry-G1').fill('70'); await p.click('#go'); await p.waitForTimeout(200);
  for (let i = 0; i < 10; i++) {
    check(await p.locator('#mine').count() === 0 && await p.locator('.votebox').count() === 0, `solo S${i + 1}: no private vote`);
    await p.click('#action [data-k="C"]'); await p.waitForTimeout(200);
    if (await p.locator('#deck').count()) { await p.keyboard.press('1'); await p.waitForTimeout(900); await p.click('#deckGo'); }
    if (i === 1) check(/FOMO card/.test(await txt(p, '.readcard')), 'S2 C reads the FOMO card');
    if (i === 9) check(/Inflation card/.test(await txt(p, '.readcard')) && await p.locator('.stamps span').count() === 2, 'S10 C stamps the inflation card each round');
    await p.click('#next'); await p.waitForTimeout(250);
  }
  const soloArch = await txt(p, 'h2');
  check(!/split/.test(await p.locator('.stack.loose').textContent()), 'solo hall has no split record');
  check(/Queen of Hearts/.test(soloArch), 'all-C solo lands on the Queen of Hearts: ' + soloArch);
  check(/loyalty penalty at/.test(await txt(p, '.mirrorquote')), 'Queen mirror counts the loyalty penalty: ' + await txt(p, '.mirrorquote'));
  await p.click('#out'); await p.click('#noBox'); await p.waitForTimeout(300);
  check(/Nothing was saved/.test(await txt(p, '#app .eyebrow')), 'No thanks saves nothing');
  const n = await p.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]').length);
  check(n === 1, 'still exactly 1 passport after the declined household');
  await ctx.close();

  // timers and kiosk idle, on a fake clock
  const c2 = await b.newContext({ viewport: { width: 1000, height: 1100 } });
  const q = await c2.newPage();
  q.on('pageerror', e => errs.push('clock: ' + e.message));
  await q.clock.install();
  await q.goto(URL); await q.clock.runFor(500);
  await q.click('#start'); await q.click('#next'); await q.click('#yes');
  await q.click('[data-r="parent"][data-d="1"]'); await q.click('[data-r="teen"][data-d="1"]'); await q.click('#next');
  await q.locator('#ln-entry-P1').fill('40'); await q.locator('#ln-entry-T1').fill('20'); await q.click('#go'); await q.clock.runFor(300);
  await q.keyboard.press('b'); await q.click('#mine'); await q.keyboard.press('b'); await q.click('#stampIt'); await q.clock.runFor(300);
  await q.click('#next'); await q.clock.runFor(300);
  await q.keyboard.press('a'); await q.click('#mine'); await q.keyboard.press('c'); await q.clock.runFor(300);
  await q.clock.runFor(61000);
  check(await q.locator('#action [data-k="A"]').isDisabled(), 'S2: 60 seconds later option A is sold out');
  check(/Sold out/.test(await txt(q, '.offer .stock')), 'S2: the offer shows sold out');
  await q.clock.runFor(30000);
  check(/Time's up: the teenager decides/.test(await txt(q, '#talkmsg')), 'S2: after 90 seconds, "Time\'s up: the teenager decides"');
  await q.clock.runFor(60000);
  check(!(await q.locator('#idle').isHidden()), 'kiosk: "Still in Wonderland?" appears after 150 idle seconds');
  await q.clock.runFor(21000);
  check((await txt(q, '#start')) === 'Press to start', 'kiosk: unattended game resets to the title');
  check(await q.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]').length) === 0, 'kiosk: abandoned game saved nothing');
  await c2.close();

  // phone width
  const c3 = await b.newContext({ viewport: { width: 390, height: 860 } });
  const m = await c3.newPage();
  await m.goto(URL); await m.waitForTimeout(300);
  await m.click('#start'); await m.click('#next'); await m.click('#yes');
  await m.click('[data-r="parent"][data-d="1"]'); await m.click('[data-r="teen"][data-d="1"]'); await m.click('#next');
  await m.locator('#ln-entry-P1').fill('40'); await m.locator('#ln-entry-T1').fill('60');
  const w1 = await m.evaluate(() => document.documentElement.scrollWidth);
  await m.click('#go'); await m.waitForTimeout(300);
  await m.screenshot({ path: SP + '/shots/6-phone-vote.png', fullPage: true });
  const w2 = await m.evaluate(() => document.documentElement.scrollWidth);
  check(w1 === 390 && w2 === 390, `phone width: no sideways scroll (entry ${w1}px, station ${w2}px)`);
  await c3.close();

  await b.close();
  console.log('\n' + results.join('\n'));
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + ' of ' + results.length + ' pass; page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
})();
