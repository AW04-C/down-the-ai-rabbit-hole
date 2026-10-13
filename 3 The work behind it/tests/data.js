const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const { pathToFileURL } = require('url');

const HERE = __dirname;
const GAME = process.env.GAME_FILE || path.resolve(HERE, '..', '..', '1 PLAY THE GAME.html');
const FILE_URL = pathToFileURL(GAME).href;
const WEB_URL = process.env.WEB_URL || '';
const OUT = process.env.OUT_DIR || path.join(HERE, 'output');
fs.mkdirSync(OUT, { recursive: true });
const STN = require(path.resolve(HERE, '..', 'stations.js'));

const results = [], errs = [];
const check = (c, m) => { const r = (c ? 'PASS ' : 'FAIL ') + m; results.push(r); console.log(r); };
const T = (p, ms) => p.clock.runFor(ms);
const tap = async (p, sel) => { await T(p, 350); await p.click(sel); await T(p, 150); };
const key = async (p, k) => { await p.keyboard.press(k); await T(p, 150); };
const txt = async (p, sel) => ((await p.locator(sel).first().textContent()) || '').replace(/\s+/g, ' ').trim();
const stored = p => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('wonderland.plays.v3') || '[]'); } catch (e) { return null; } });
const watch = (p, tag) => p.on('pageerror', e => errs.push(tag + ': ' + e.message));
let day = 0;
async function startClock(p) {
  day++;
  const t0 = Date.UTC(2026, 9, 20 + day, 9, 0, 0);
  await p.clock.install({ time: new Date(t0) }); await p.clock.pauseAt(new Date(t0 + 1000));
}

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  row.push(cell); rows.push(row);
  const head = rows[0];
  return { head, rows: rows.slice(1).filter(r => r.length === head.length).map(r => Object.fromEntries(head.map((h, i) => [h, r[i]]))) };
}

const ROLE_IDS = { parent: 'P', teen: 'T', grandparent: 'G' };
function membersOf(counts) {
  const m = [];
  for (const r of ['parent', 'teen', 'grandparent']) for (let i = 1; i <= (counts[r] || 0); i++) m.push({ id: ROLE_IDS[r] + i, role: r });
  return m;
}

async function playFamily(p, f) {
  const members = membersOf(f.counts), multi = members.length > 1;
  await tap(p, '#start'); await tap(p, '#next'); await tap(p, '#yes');
  for (const r of ['parent', 'teen', 'grandparent']) for (let i = 0; i < (f.counts[r] || 0); i++) await tap(p, `[data-r="${r}"][data-d="1"]`);
  await tap(p, '#next');
  for (const m of members) await p.locator(`#ln-entry-${m.id}`).fill(String(f.entry[m.id]));
  await tap(p, '#go'); await T(p, 400);
  for (let i = 0; i < 10; i++) {
    const st = f.plan[i];
    if (!multi) await key(p, st.toLowerCase());
    else {
      for (let t = 0; t < members.length; t++) {
        if (await p.locator('#mine').count()) await key(p, 'y');
        await key(p, st.votes[t].toLowerCase());
      }
      await T(p, 300);
      if (new Set(st.votes).size > 1) {
        if ((f.timeoutAt || []).includes(i)) await T(p, 91000);
        await key(p, st.commit.toLowerCase());
      } else await tap(p, '#stampIt');
    }
    await T(p, 400);
    if (await p.locator('#holdbar').count()) await T(p, 41000);
    if (await p.locator('#deck').count()) { await key(p, '1'); await T(p, 1000); await tap(p, '#deckGo'); }
    if (await p.locator('#revBtn').count()) await tap(p, '#revBtn');
    await tap(p, '#next'); await T(p, 400);
  }
  const state = await p.evaluate(() => ({ screen: S.screen, started: S.started, finished: S.finished, picks: S.picks.slice(), wallet: Object.assign({}, S.wallet),
    cards: Array.from({ length: 10 }, (_, i) => (S.chance[i] ? S.chance[i].code : '')), ranOut: STATIONS.map((s, i) => (S.ranOut[i] ? 1 : 0)).join('') }));
  if (state.screen !== 'hall') throw new Error('did not reach the hall: ' + state.screen);
  await tap(p, '#out');
  for (const m of members) await p.locator(`#ln-exit-${m.id}`).fill(String(f.exit[m.id]));
  if (f.reflection != null) await p.locator('#refl').fill(f.reflection);
  if (f.ballot === 'yes') await tap(p, '#yesBox');
  else if (f.ballot === 'double-yes') { await T(p, 350); await p.dblclick('#yesBox'); await T(p, 300); }
  else if (f.ballot === 'no') await tap(p, '#noBox');
  await T(p, 300);
  return Object.assign(state, { members });
}

async function openFac(p) {
  await T(p, 350); await p.click('#facLink'); await T(p, 120);
  await p.fill('#pinIn', '1865'); await p.keyboard.press('Enter'); await T(p, 400);
}
async function facCsv(p) { return parseCSV(await p.locator('#csvBox').textContent()); }

function expectRow(label, row, fam, f) {
  const ms = fam.members, multi = ms.length > 1;
  const n = r => String(ms.filter(m => m.role === r).length);
  check(row.id === fam.started && row.started === fam.started && row.finished === fam.finished && fam.finished > fam.started, `${label}: id, start and finish times recorded`);
  check(row.n_parents === n('parent') && row.n_teens === n('teen') && row.n_grandparents === n('grandparent'), `${label}: household size ${row.n_parents} adults, ${row.n_teens} teens, ${row.n_grandparents} grandparents`);
  check(fam.picks.every((k, i) => row['s' + (i + 1)] === k) && fam.picks.length === 10, `${label}: all ten choices match what was played (${fam.picks.join('')})`);
  if (multi) {
    const splits = f.plan.map(s => (new Set(s.votes).size > 1 ? '1' : '0'));
    check(splits.every((s, i) => row['split' + (i + 1)] === s), `${label}: agree/split recorded at every station (${splits.join('')})`);
    const votesOk = f.plan.every((s, i) => row['votes' + (i + 1)] === ms.map((m, t) => m.id + ':' + s.votes[t]).join(' '));
    check(votesOk, `${label}: who voted what recorded at every station (e.g. ${row.votes2})`);
    check(row.ran_out === fam.ranOut && row.ran_out.length === 10, `${label}: ran-out-of-time record ${row.ran_out}`);
  } else {
    check([...Array(10).keys()].every(i => row['split' + (i + 1)] === '' && row['votes' + (i + 1)] === '') && row.ran_out === '', `${label}: single player, so split, votes and ran_out are left blank`);
  }
  check(fam.cards.length === 10 && fam.cards.every((c, i) => row['card' + (i + 1)] === c), `${label}: chance cards recorded where drawn (${fam.cards.map((c, i) => (c ? 'S' + (i + 1) + ' ' + c : '')).filter(Boolean).join(', ') || 'none'})`);
  check(['money', 'time', 'privacy', 'trust', 'fair'].every(k => row[k] === String(fam.wallet[k])), `${label}: final currencies match the carpet bag (${['money', 'time', 'privacy', 'trust', 'fair'].map(k => fam.wallet[k]).join('/')})`);
  check(row.archetype === STN.archetypeFor(fam.picks).a.k && row.calibrated === String(STN.tagCounts(fam.picks)['AI-C'] || 0), `${label}: household type ${row.archetype}, calibrated ${row.calibrated}`);
  check(row.entry === ms.map(m => m.id + ':' + f.entry[m.id]).join(' ') && row.exit === ms.map(m => m.id + ':' + f.exit[m.id]).join(' '), `${label}: every person's entrance and exit dot recorded`);
  const mean = (role, side) => { const v = ms.filter(m => m.role === role).map(m => f[side][m.id]); return v.length ? String(Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10) : ''; };
  check(['parent', 'teen', 'grandparent'].every(r => row['entry_' + r + '_mean'] === mean(r, 'entry') && row['exit_' + r + '_mean'] === mean(r, 'exit')), `${label}: averages by generation correct`);
}

(async () => {
  const b = await chromium.launch();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'wonderland-profile-'));

  /* A. one stand laptop across a day: four families, then the browser is closed and reopened */
  const F1 = { counts: { parent: 2, teen: 1 }, entry: { P1: 10, P2: 30, T1: 70 }, exit: { P1: 20, P2: 30, T1: 50 },
    plan: [{ votes: ['A', 'A', 'A'] }, { votes: ['B', 'A', 'B'], commit: 'B' }, { votes: ['C', 'C', 'C'] }, { votes: ['A', 'B', 'A'], commit: 'A' }, { votes: ['A', 'A', 'A'] },
      { votes: ['B', 'B', 'B'] }, { votes: ['C', 'A', 'C'], commit: 'C' }, { votes: ['B', 'B', 'B'] }, { votes: ['A', 'A', 'A'] }, { votes: ['C', 'B', 'A'], commit: 'B' }],
    reflection: 'Mum said "no", Dad said: yes, £W100 & 🙂\nthen we agreed', ballot: 'double-yes' };
  const F2 = { counts: { grandparent: 1 }, entry: { G1: 60 }, exit: { G1: 40 }, plan: 'BACBBABCAC'.split(''),
    reflection: '=HYPERLINK("http://example.com","click me")', ballot: 'yes' };
  const F3 = { counts: { parent: 1, teen: 1 }, entry: { P1: 50, T1: 50 }, exit: { P1: 50, T1: 50 }, plan: 'AAAAAAAAAA'.split('').map(k => ({ votes: [k, k] })) };
  const F4 = { counts: { teen: 1 }, entry: { T1: 30 }, exit: { T1: 30 }, plan: 'CCCCCCCCCC'.split(''), ballot: 'no' };
  let fam1, fam2, savedPath;
  {
    const ctx = await chromium.launchPersistentContext(prof, { viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce', acceptDownloads: true });
    const p = ctx.pages()[0] || await ctx.newPage(); watch(p, 'day');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    fam1 = await playFamily(p, F1);
    check((await txt(p, '#app .phead')) === 'Saving your responses.' && /saved anonymously on this machine/.test(await txt(p, '#app .lede')), 'family 1 (3 people): Yes at the ballot box says it was saved');
    check((await stored(p)).length === 1, 'family 1: a double tap on Yes still saves exactly one record');
    await key(p, 'r'); await T(p, 300);
    check((await stored(p)).length === 1 && await p.locator('#start').count() === 1, 'R on the thank-you screen goes back to the start and keeps the record');
    await openFac(p);
    check(/^1 passport in the ballot box$/.test(await txt(p, '#app .phead')), 'facilitator mid-day: 1 passport');
    await tap(p, '#backFac');
    fam2 = await playFamily(p, F2);
    check((await txt(p, '#app .phead')) === 'Saving your responses.', 'family 2 (1 grandparent, with the 40-second hold): saved');
    await T(p, 26000);
    check(await p.locator('#start').count() === 1 && (await stored(p)).length === 2, 'thank-you screen returns to the start on its own; 2 records kept');
    await playFamily(p, Object.assign({}, F3, { ballot: null }));
    check(await p.locator('#app .phead', { hasText: 'Drop your passport' }).count() === 1, 'family 3 reached the ballot box');
    await T(p, 171000);
    check(await p.locator('#start').count() === 1 && (await stored(p)).length === 2, 'family 3 walked away at the ballot box: game reset, nothing saved');
    await playFamily(p, F4);
    check((await txt(p, '#app .phead')) === 'Nothing was saved.' && /chose not to/.test(await txt(p, '#app .lede')), 'family 4 pressed No: told nothing was saved');
    check((await stored(p)).length === 2, 'family 4: still 2 records');
    await ctx.close();
  }
  {
    const ctx = await chromium.launchPersistentContext(prof, { viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce', acceptDownloads: true });
    const p = ctx.pages()[0] || await ctx.newPage(); watch(p, 'reopen');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    check((await stored(p)).length === 2, 'browser closed and reopened: both records still there');
    await openFac(p);
    check(/^2 passports in the ballot box$/.test(await txt(p, '#app .phead')), 'facilitator after reopening: 2 passports');
    const { head, rows } = await facCsv(p);
    check(head.length === 63 && rows.length === 2, `CSV: 63 columns, 2 rows (${head.length}, ${rows.length})`);
    expectRow('family 1', rows[0], fam1, F1);
    check(rows[0].reflection === 'Mum said "no", Dad said: yes, £W100 & 🙂 then we agreed', 'family 1: reflection with quotes, commas, £ and an emoji kept exactly (line break becomes a space)');
    expectRow('family 2', rows[1], fam2, F2);
    check(rows[1].reflection === "'=HYPERLINK(\"http://example.com\",\"click me\")", 'family 2: reflection that looks like a spreadsheet formula is made safe for Excel');
    await T(p, 350);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#saveCsv')]);
    savedPath = path.join(OUT, dl.suggestedFilename()); await dl.saveAs(savedPath);
    const body = fs.readFileSync(savedPath, 'utf8');
    check(/^wonderland-results-\d{4}-\d{2}-\d{2}-\d{4}\.csv$/.test(dl.suggestedFilename()) && body.charCodeAt(0) === 0xFEFF && body.slice(1) === await p.locator('#csvBox').textContent(),
      'Save results file: correct name, Excel marker, same table as on screen (' + dl.suggestedFilename() + ')');
    await T(p, 350); await p.click('#wipe'); await T(p, 300);
    check(/^2 passports/.test(await txt(p, '#app .phead')) && (await stored(p)).length === 2, 'Clear log: one press does not delete anything');
    await T(p, 350); await p.click('#wipe'); await T(p, 300);
    check(/No passports on this machine yet/.test(await p.locator('#app').textContent()) && (await stored(p)).length === 0, 'Clear log: the second press deletes every record');
    await ctx.close();
  }

  /* B. twelve players */
  {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); watch(p, 'twelve');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    const ids = ['P1', 'P2', 'P3', 'P4', 'T1', 'T2', 'T3', 'T4', 'G1', 'G2', 'G3', 'G4'];
    const same = k => ({ votes: ids.map(() => k) });
    const F = { counts: { parent: 4, teen: 4, grandparent: 4 }, entry: Object.fromEntries(ids.map((id, i) => [id, i * 8])), exit: Object.fromEntries(ids.map((id, i) => [id, i * 8 + 4])),
      plan: [{ votes: ids.map(id => ({ P: 'A', T: 'B', G: 'C' })[id[0]]), commit: 'B' }, same('B'), same('C'), same('A'), same('C'),
        { votes: ids.map((id, i) => (i < 6 ? 'A' : 'C')), commit: 'C' }, same('A'), same('B'), same('A'), same('C')], reflection: '', ballot: 'yes' };
    const fam = await playFamily(p, F);
    await openFac(p);
    const { rows } = await facCsv(p);
    check(rows.length === 1, '12 players: one record');
    expectRow('12 players', rows[0], fam, F);
    await ctx.close();
  }

  /* C. a split vote that runs out of time */
  {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); watch(p, 'ranout');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    const F = { counts: { parent: 1, grandparent: 1 }, entry: { P1: 40, G1: 60 }, exit: { P1: 45, G1: 55 },
      plan: [{ votes: ['A', 'A'] }, { votes: ['B', 'B'] }, { votes: ['A', 'C'], commit: 'C' }, ...'BBBBBBB'.split('').map(k => ({ votes: [k, k] }))], timeoutAt: [2], ballot: 'yes' };
    const fam = await playFamily(p, F);
    await openFac(p);
    const { rows } = await facCsv(p);
    check(rows[0].ran_out === '0010000000' && rows[0].split3 === '1', 'split at station 3 left to run out: ran_out ' + rows[0].ran_out + ', split3 ' + rows[0].split3);
    expectRow('ran out', rows[0], fam, F);
    await ctx.close();
  }

  /* D. a browser that blocks storage completely */
  {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Access is denied for this document.', 'SecurityError'); } }); });
    const p = await ctx.newPage(); const before = errs.length; watch(p, 'blocked');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    await playFamily(p, { counts: { parent: 1 }, entry: { P1: 50 }, exit: { P1: 50 }, plan: 'BBBBBBBBBB'.split(''), ballot: 'yes' });
    check((await txt(p, '#app .phead')) === 'Nothing was saved.' && /couldn't save your answers/.test(await txt(p, '#app .lede')), 'storage blocked: the game still runs to the end and says honestly it could not save');
    await key(p, 'r'); await openFac(p);
    check(/No passports on this machine yet/.test(await p.locator('#app').textContent()) && errs.length === before, 'storage blocked: facilitator panel opens and nothing crashes');
    await ctx.close();
  }

  /* E. web link and offline file on the same laptop */
  if (WEB_URL) {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce', acceptDownloads: true });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(WEB_URL).origin });
    const p = await ctx.newPage(); watch(p, 'web');
    await startClock(p); await p.goto(WEB_URL); await T(p, 600);
    await playFamily(p, { counts: { teen: 1 }, entry: { T1: 20 }, exit: { T1: 25 }, plan: 'ABCABCABCA'.split(''), reflection: 'Played from a web link', ballot: 'yes' });
    await openFac(p);
    check(/^1 passport/.test(await txt(p, '#app .phead')), 'web link: the game saves results when played from a web address');
    await T(p, 350);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#saveCsv')]);
    const body = fs.readFileSync(await dl.path(), 'utf8');
    check(body.charCodeAt(0) === 0xFEFF && body.includes('Played from a web link'), 'web link: Save results file works');
    await T(p, 350); await p.click('#copyCsv'); await T(p, 300);
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    check((await txt(p, '#copyCsv')) === 'Copied' && clip === await p.locator('#csvBox').textContent(), 'web link: Copy CSV copies the whole table');
    const p2 = await ctx.newPage(); watch(p2, 'file');
    await startClock(p2); await p2.goto(FILE_URL); await T(p2, 600); await openFac(p2);
    check(/No passports on this machine yet/.test(await p2.locator('#app').textContent()), 'the offline file keeps its own results: it does not see the web link\'s record (use one or the other at the stand)');
    await ctx.close();
  }

  /* F. the 500-record limit */
  {
    const ctx = await b.newContext({ viewport: { width: 1100, height: 1300 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); watch(p, 'cap');
    await startClock(p); await p.goto(FILE_URL); await T(p, 600);
    await p.evaluate(() => localStorage.setItem('wonderland.plays.v3', JSON.stringify(Array.from({ length: 500 }, (_, i) => ({ id: 'seed-' + String(i).padStart(3, '0'), s1: 'A' })))));
    const fam = await playFamily(p, { counts: { parent: 1 }, entry: { P1: 10 }, exit: { P1: 10 }, plan: 'AAAAAAAAAA'.split(''), ballot: 'yes' });
    const all = await stored(p);
    check(all.length === 500 && all[0].id === 'seed-001' && all[499].id === fam.started, '500 records already stored: the new family is kept and the oldest one drops off');
    await ctx.close();
  }

  await b.close();
  fs.rmSync(prof, { recursive: true, force: true });
  if (savedPath) console.log('saved file: ' + path.basename(savedPath));
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + ' of ' + results.length + ' pass; page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
})();
