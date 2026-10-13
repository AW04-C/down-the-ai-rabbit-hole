const { chromium } = require('playwright');
const URL = process.env.GAME_URL || require('url').pathToFileURL(require('path').resolve(__dirname, '..', '..', '1 PLAY THE GAME.html')).href;
let pass = 0, fail = 0; const errs = [];
const check = (ok, m) => { ok ? pass++ : fail++; if (!ok || process.env.VERBOSE) console.log((ok ? 'PASS ' : 'FAIL ') + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await wait(300);
  const tap = async sel => { await wait(320); await p.click(sel); };

  /* A. every station x choice x chance card */
  const data = await p.evaluate(() => STATIONS.map(s => ({ n: s.n, cards: s.cards || {}, choices: s.choices.map(c => ({ k: c.k, d: c.d, notes: c.notes || {}, card: c.card || null, hold: c.hold || 0,
    chance: c.chance ? [...new Map(c.chance.cards.map(x => [x.code, { code: x.code, d: x.d, text: x.text }])).values()] : null })) })));
  const KEYS = ['money', 'time', 'privacy', 'trust', 'fair'];
  let paths = 0;
  for (let i = 0; i < 10; i++) {
    for (const c of data[i].choices) {
      for (const o of (c.chance || [null])) {
        paths++;
        await p.evaluate(i => { resetToTitle(); S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.entry.P1 = 50; S.started = new Date().toISOString(); S.idx = i; startStation(); go('station'); }, i);
        const before = await p.evaluate(() => ({ ...S.wallet }));
        const id = `S${i + 1}${c.k}${o ? '/' + o.code : ''}`;
        await tap(`#action [data-k="${c.k}"]`);
        if (c.hold) {
          check(await p.locator('#holdbar').count() === 1, id + ': hold screen shown');
          await p.evaluate(() => { S.holdEnd = Date.now(); }); await wait(300);
        }
        if (o) {
          check(await p.locator('.dcard').count() === (await p.evaluate(() => S.deck.length)), id + ': deck laid out');
          const idx = await p.evaluate(code => S.deck.findIndex(x => x.code === code), o.code);
          await tap(`.dcard[data-i="${idx}"]`); await wait(850);
          check(await p.locator('#deckGoWrap:not(.hidden)').count() === 1, id + ': Next appears after the draw');
          await tap('#deckGo'); await wait(150);
        }
        const after = await p.evaluate(() => ({ ...S.wallet }));
        const exp = {}; KEYS.forEach(k => exp[k] = before[k] + (c.d[k] || 0) + ((o && o.d[k]) || 0));
        check(KEYS.every(k => after[k] === exp[k]), `${id}: wallet ${JSON.stringify(after)} = expected ${JSON.stringify(exp)}`);
        const hud = await p.evaluate(() => ['money', 'time', 'privacy', 'trust', 'fair'].map(k => Number(document.getElementById('w-' + k).textContent)));
        check(KEYS.every((k, j) => hud[j] === after[k]), `${id}: carpet bag shows the new totals`);
        const ledger = await p.$$eval('.ledger li', lis => lis.map(li => li.textContent.replace(/\s+/g, ' ').trim()));
        const rows = KEYS.filter(k => exp[k] - before[k] !== 0 || c.notes[k]);
        check(ledger.length === rows.length, `${id}: ledger has ${rows.length} rows (${ledger.join(' | ')})`);
        rows.forEach(k => { if (c.notes[k]) check(ledger.some(l => l.includes(c.notes[k].replace(/&ldquo;|&rdquo;/g, '').slice(0, 12))), `${id}: note shown for ${k}`); });
        const special = c.card ? data[i].cards[c.card] : null;
        check(special ? (await p.locator('.readcard').textContent()).includes(special.title) : (await p.locator('.readcard').count()) === 0, `${id}: read-aloud card ${special ? special.title : 'absent'}`);
        if (o) check((await p.locator('.prop.alarm').last().textContent()).includes(o.text.slice(0, 20)), `${id}: drawn card recapped`);
        if (await p.locator('#revBtn').count()) { await tap('#revBtn'); const t = await p.locator('#rev').textContent(); check(t.trim().length > 10 && !t.includes('{REAL}'), `${id}: reveal text "${t.trim().slice(0, 50)}"`); }
        const body = await p.locator('#app').textContent();
        check(!/\{REAL\}|undefined|NaN|\[object/.test(body), `${id}: no template leaks in the screen text`);
        check(await p.locator('#next[data-primary]').count() === 1, `${id}: Next button ready`);
      }
    }
  }
  console.log(`A. ${paths} station paths swept`);

  /* B. archetypes and mirror wording */
  const arche = await p.evaluate(() => {
    const out = {}; const want = ['rabbit', 'caterpillar', 'queen', 'cheshire', 'gryphon', 'alice'];
    let tries = 0;
    while (want.some(k => !out[k]) && tries < 20000) {
      tries++; const picks = STATIONS.map(() => 'ABC'[Math.floor(Math.random() * 3)]);
      const k = archetypeFor(picks).a.k; if (!out[k]) out[k] = picks.join('');
    }
    return out;
  });
  for (const [k, path] of Object.entries(arche)) {
    await p.evaluate(path => {
      resetToTitle(); S.counts = { parent: 1, teen: 1, grandparent: 0 }; buildMembers(); S.entry = { P1: 30, T1: 70 };
      S.picks = path.split(''); S.splits = S.picks.map((x, i) => i % 3 === 0); S.votes = S.picks.map((x, i) => ({ P1: x, T1: i % 3 === 0 ? (x === 'A' ? 'B' : 'A') : x }));
      S.wallet = { money: 10, time: 10, privacy: 10, trust: 10, fair: 10 };
      S.picks.forEach((x, i) => { const c = STATIONS[i].choices.find(y => y.k === x); for (const q in c.d) S.wallet[q] += c.d[q]; });
      S.idx = 9; S.finished = new Date().toISOString(); go('hall');
    }, path);
    await wait(250);
    const head = (await p.locator('.resulthead').textContent()).trim(), mq = (await p.locator('.mirrorquote').textContent()).trim();
    check(head.toLowerCase().includes(k === 'queen' ? 'queen of hearts' : k === 'cheshire' ? 'cheshire' : k), `archetype ${k} reachable via ${path}: "${head}"`);
    check(!/undefined|NaN|\{|\}/.test(mq) && mq.length > 40, `archetype ${k} mirror: "${mq}"`);
    const needle = await p.evaluate(() => { const n = document.querySelector('.needle'); return n ? n.dataset.to : null; });
    check(needle !== null && !isNaN(Number(needle)) && Number(needle) >= -90 && Number(needle) <= 90, `archetype ${k}: dial needle target ${needle}`);
    check(/split on \d+ of 10 stations, most often between the parent and the teenager/.test(await p.locator('#app').textContent()), `archetype ${k}: split line`);
  }
  const grammar = await p.evaluate(() => {
    const r = [];
    const set = (priv, chance, picks) => { S = fresh(); S.wallet = { money: 10, time: 10, privacy: priv, trust: 10, fair: 10 }; S.chance = chance; S.picks = picks || 'AAAAAAAAAA'.split(''); };
    set(10, []); r.push(mirrorFor('rabbit'));
    set(9, []); r.push(mirrorFor('rabbit'));
    set(4, []); r.push(mirrorFor('rabbit'));
    set(10, []); r.push(mirrorFor('caterpillar'));
    set(10, [{ d: { money: -3 } }]); r.push(mirrorFor('caterpillar'));
    set(10, [{ d: { money: -3 } }, null, { d: { money: -1 } }]); r.push(mirrorFor('caterpillar'));
    set(10, [], 'BAAAAAAAAA'.split('')); r.push(mirrorFor('queen'));
    set(7, [], 'CCCCCCCCCC'.split('')); r.push(mirrorFor('queen'));
    set(10, [], 'CAAAAAAAAA'.split('')); r.push(mirrorFor('queen'));
    set(10, [], 'AAABAACAAA'.split('')); r.push(mirrorFor('cheshire'));
    set(10, [], 'AAABAAAAAA'.split('')); r.push(mirrorFor('cheshire'));
    set(10, [], 'AAAAAACAAA'.split('')); r.push(mirrorFor('cheshire'));
    set(10, [], 'AAAAAAAAAA'.split('')); r.push(mirrorFor('cheshire'));
    return r;
  });
  console.log('B. mirror wording at the edges:\n   ' + grammar.join('\n   '));
  check(/gave away no silver keys/.test(grammar[0]) && /one silver key\./.test(grammar[1]) && /six silver keys/.test(grammar[2]), 'rabbit key counts read correctly (no / one / six)');
  check(/never drew/.test(grammar[3]) && /only one disaster card\./.test(grammar[4]) && /only two disaster cards/.test(grammar[5]), 'caterpillar disaster counts read correctly');
  check(/kept every key\. You also paid the loyalty penalty at one station\./.test(grammar[6]) && /seven of your ten keys/.test(grammar[7]) && /at two stations\./.test(grammar[8]), 'queen keys and loyalty penalty read correctly (S7 A counts: averse and costs money)');
  check(/gamed the Tea Party and optimised the Court/.test(grammar[9]) && /You gamed the Tea Party\. You/.test(grammar[10]) && /You optimised the Court\./.test(grammar[11]) && /angles/.test(grammar[12]), 'cheshire wording follows what the family did');

  /* C. lead-role wording for each household mix */
  const mixes = [{ parent: 2 }, { teen: 2 }, { grandparent: 2 }, { parent: 1, teen: 1 }, { teen: 1, grandparent: 1 }, { parent: 2, teen: 1, grandparent: 1 }, { parent: 1, grandparent: 3 }];
  const lead = await p.evaluate(mixes => mixes.map(m => { S = fresh(); S.counts = Object.assign({ parent: 0, teen: 0, grandparent: 0 }, m); return STATIONS.map(st => deciderText(st)); }), mixes);
  const bad = lead.flat().filter(t => /undefined|null|  /.test(t) || !t.length);
  check(bad.length === 0, 'lead wording has no gaps across ' + lead.flat().length + ' station/household combinations');
  console.log('C. lead wording samples:');
  mixes.forEach((m, j) => console.log('   ' + JSON.stringify(m).padEnd(42) + ' S2: ' + lead[j][1] + ' | S9: ' + lead[j][8] + ' | S10: ' + lead[j][9]));
  const pairs = await p.evaluate(() => {
    const run = (counts, votes) => { S = fresh(); S.counts = counts; buildMembers(); S.splits = [true]; S.votes = [votes]; return topPair(); };
    return [run({ parent: 2, teen: 0, grandparent: 0 }, { P1: 'A', P2: 'B' }), run({ parent: 1, teen: 1, grandparent: 0 }, { P1: 'A', T1: 'B' }), run({ parent: 0, teen: 2, grandparent: 1 }, { T1: 'A', T2: 'A', G1: 'C' })];
  });
  check(pairs[0] === 'the parents' && pairs[1] === 'the parent and the teenager' && pairs[2] === 'the teenagers and the grandparent', 'split pair wording: ' + pairs.join(' / '));

  /* D. research log edge cases */
  const csv = await p.evaluate(() => {
    const row = { reflection: '=cmd, "quoted" text' };
    const text = toCSV([row], ['reflection']);
    return text;
  });
  check(csv.split('\n')[1] === '"\'=cmd, ""quoted"" text"', 'CSV escapes quotes and commas and neutralises a formula: ' + csv.split('\n')[1]);
  await p.evaluate(() => {
    localStorage.setItem('wonderland.plays.v2', JSON.stringify([{ t: 'x', roles: 'solo', picks: 'AAAAAAAAAA' }, { t: 'y', roles: 'teen', picks: 'BBBBBBBBBB' }]));
    const mk = (id, s1) => { const r = { id, started: id, finished: id, n_parents: 1, n_teens: 0, n_grandparents: 0, entry_parent_mean: 40, exit_parent_mean: 55 }; for (let i = 1; i <= 10; i++) { r['s' + i] = i === 1 ? s1 : 'B'; r['split' + i] = ''; r['votes' + i] = ''; r['card' + i] = ''; } return r; };
    localStorage.setItem('wonderland.plays.v3', JSON.stringify([mk('a', 'A'), mk('b', 'A'), mk('c', 'A'), mk('d', 'C')]));
  });
  await p.evaluate(() => { resetToTitle(); });
  await tap('#facLink'); await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await wait(300);
  const fac = await p.locator('#app').textContent();
  check(/4 passports in the ballot box/.test(fac), 'facilitator counts 4 seeded passports');
  check(/A over 70%: tune/.test(fac) && (fac.match(/over 70%/g) || []).length === 10, '§7 flag: S1 (3 of 4 = 75% A) and S2 to S10 (100% B) flagged');
  check(/2 records from the earlier version/.test(fac), 'older-version records listed');
  check(/Parents: 40 to 55/.test(fac), 'generation line averages the seeded dots');
  await tap('#wipe'); check((await p.locator('#wipe').textContent()).includes('Press again'), 'clear log asks for a second press');
  check(await p.evaluate(() => JSON.parse(localStorage.getItem('wonderland.plays.v3')).length) === 4, 'first press clears nothing');
  await tap('#wipe'); await wait(200);
  check(/0 passports/.test(await p.locator('#app').textContent()), 'second press clears the log');

  /* E. back navigation keeps and trims dots */
  await p.evaluate(() => { resetToTitle(); });
  await tap('#start'); await tap('#next'); await tap('#yes');
  await tap('[data-r="parent"][data-d="1"]'); await tap('[data-r="parent"][data-d="1"]'); await tap('#next');
  await p.locator('#ln-entry-P1').fill('25'); await p.locator('#ln-entry-P2').fill('60');
  await tap('#back'); await tap('[data-r="parent"][data-d="-1"]'); await tap('#next');
  check(await p.locator('.lrow').count() === 1 && (await p.locator('#lv-entry-P1').textContent()) === 'Placed' && !(await p.locator('#go').isDisabled()), 'back, drop a parent, forward: one row, dot kept, can enter');
  check(await p.evaluate(() => JSON.stringify(S.entry)) === '{"P1":25}', 'removed player\'s dot discarded: ' + await p.evaluate(() => JSON.stringify(S.entry)));

  /* F. props and controls */
  await p.evaluate(() => { resetToTitle(); S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.entry.P1 = 50; S.idx = 9; startStation(); go('station'); });
  await wait(300);
  const m0 = await p.evaluate(() => getComputedStyle(document.getElementById('mirrorTxt')).transform);
  await tap('#mirrorBtn'); await wait(100);
  const m1 = await p.evaluate(() => getComputedStyle(document.getElementById('mirrorTxt')).transform);
  check(m0.startsWith('matrix(-1') && m1 === 'none', 'S10 mirror text reads only when held to the glass');
  await p.evaluate(() => { S.idx = 2; startStation(); go('station'); }); await wait(1200);
  check(await p.locator('#fadeInk.gone').count() === 1, 'S3 heat-fading paragraph fades');
  await p.evaluate(() => { S.idx = 5; startStation(); go('station'); }); await wait(300);
  const vm = await p.locator('[data-vm]').count();
  if (vm) { await tap('[data-vm="0"]'); check(true, 'S6 voicemail Play works without errors'); } else check(true, 'S6 voicemail Play hidden (no speech engine here)');
  await tap('#sndBtn'); check((await p.locator('#sndBtn').textContent()) === 'Sound off', 'sound toggles off');
  await p.reload(); await wait(300);
  check((await p.locator('#sndBtn').textContent()) === 'Sound off', 'sound setting survives a reload');
  await tap('#sndBtn');
  await tap('#fsBtn'); await wait(200); check(true, 'full screen button does not throw');

  console.log(`\nSWEEP: ${pass} pass, ${fail} fail; page errors: ${errs.length ? errs.join(' | ') : 'none'}`);
  await b.close();
})();
