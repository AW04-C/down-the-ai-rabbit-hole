const { chromium } = require('playwright');
const URL = process.env.GAME_URL || require('url').pathToFileURL(require('path').resolve(__dirname, '..', '..', '1 PLAY THE GAME.html')).href;
const OUTDIR = process.argv[2] || require('path').join(__dirname, 'output', 'audit'); require('fs').mkdirSync(OUTDIR, { recursive: true });
const SIZES = [['kiosk', 1920, 1080], ['laptop', 1280, 800], ['tablet', 820, 1180], ['panel', 640, 900], ['phone', 390, 844], ['small', 360, 740]];
const wait = ms => new Promise(r => setTimeout(r, ms));
const AUDIT = () => {
  const issues = [], vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) issues.push('page scrolls sideways by ' + (document.documentElement.scrollWidth - vw) + 'px');
  const vis = el => { const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const scope = [...document.querySelectorAll('#app *, .footnote *, .overlay:not([hidden]) *')].filter(vis).filter(el => !el.closest('.sr'));
  const ov = document.querySelector('.overlay:not([hidden])'), tb = document.querySelector('.table');
  if (ov && !tb.inert) issues.push('overlay open but the page behind it is still interactive');
  if (!ov && tb.inert) issues.push('page is inert with no overlay open');
  for (const el of scope) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const txt = (el.textContent || '').trim();
    if (txt && el.children.length === 0 && el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && !el.closest('.codebox')) issues.push('clipped text in .' + el.className + ': "' + txt.slice(0, 40) + '"');
    if (r.right > vw + 1 && !el.closest('.codebox') && !el.closest('.dinner')) issues.push('runs past the right edge: ' + el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' by ' + Math.round(r.right - vw) + 'px');
    if (r.left < -1 && !el.closest('.dinner')) issues.push('runs past the left edge: ' + el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0]);
  }
  for (const sel of ['.screen', '.counter', '.choice', '.ovcard', '.notice', '.hudwrap', '.lrow', '.deck', '.arcade']) {
    for (const box of [...document.querySelectorAll(sel)].filter(vis)) {
      const B = box.getBoundingClientRect();
      for (const el of [...box.querySelectorAll('*')].filter(vis)) {
        if (el.closest('.dinner') || el.closest('.sr') || el.closest('.codebox')) continue;
        const r = el.getBoundingClientRect();
        if (r.right > B.right + 1.5 || r.left < B.left - 1.5) { issues.push('spills out of ' + sel + ': ' + el.tagName.toLowerCase() + '.' + String(el.className).split(' ')[0] + ' by ' + Math.round(Math.max(r.right - B.right, B.left - r.left)) + 'px'); break; }
      }
    }
  }
  const tl = document.getElementById('timeLeft');
  if (tl && tl.textContent.trim()) {
    const y = window.scrollY; window.scrollTo(0, document.documentElement.scrollHeight);
    const T = tl.getBoundingClientRect();
    for (const f of document.querySelectorAll('.footnote button, .footnote span')) { const r = f.getBoundingClientRect(); if (r.width && T.left < r.right && r.left < T.right && T.top < r.bottom && r.top < T.bottom) { issues.push('time counter covers footer: ' + (f.id || f.className || f.textContent.slice(0, 20))); break; } }
    window.scrollTo(0, y);
  }
  const btns = [...document.querySelectorAll('button')].filter(b => vis(b) && b.offsetParent !== null && !b.closest('[inert]'));
  for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) {
    const a = btns[i].getBoundingClientRect(), c = btns[j].getBoundingClientRect();
    if (a.left < c.right - 2 && c.left < a.right - 2 && a.top < c.bottom - 2 && c.top < a.bottom - 2) issues.push('buttons overlap: ' + (btns[i].id || btns[i].className.split(' ')[0]) + ' / ' + (btns[j].id || btns[j].className.split(' ')[0]));
  }
  if (vw < 600) btns.forEach(b => { const r = b.getBoundingClientRect(); if ((r.width < 40 || r.height < 36) && !b.closest('.footnote') && !b.closest('.overlay')) issues.push('small tap target: ' + (b.id || b.className.split(' ')[0]) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
  const texts = [...document.querySelectorAll('#app p, #app span, #app li, #app h2, #app h3, #app label')].filter(vis).filter(e => e.children.length === 0 && (e.textContent || '').trim());
  for (const e of texts) { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) issues.push('tiny text (' + fs + 'px): "' + e.textContent.trim().slice(0, 30) + '"'); }
  return [...new Set(issues)];
};

const STATES = [
  ['title', async p => {}],
  ['rules', async p => p.evaluate(() => go('rules'))],
  ['consent', async p => p.evaluate(() => go('consent'))],
  ['household', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; go('household'); })],
  ['entry', async p => p.evaluate(() => { S.counts = { parent: 4, teen: 4, grandparent: 4 }; buildMembers(); S.members.forEach((m, i) => { if (i % 2) S.entry[m.id] = i * 8; }); go('entry'); })],
  ['s1-handoff', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.idx = 0; startStation(); S.voteTurn = 1; S.voteHidden = true; go('station'); })],
  ['s2-parent-card', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.idx = 1; startStation(); go('station'); })],
  ['s2-split', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.idx = 1; startStation(); S.votes[1] = { P1: 'A', P2: 'B', T1: 'C', G1: 'A' }; S.phase = 'tally'; go('station'); })],
  ['s2-fomo', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 1; startStation(); go('station'); commit('C'); })],
  ['s3-fading', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 2; startStation(); go('station'); })],
  ['s4-prices', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 3; startStation(); go('station'); })],
  ['s5-hold', async p => p.evaluate(() => { SOUND = false; S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 4; startStation(); go('station'); commit('B'); })],
  ['s5-deck', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 4; startStation(); go('station'); commit('A'); })],
  ['s6-teen-card', async p => p.evaluate(() => { S.counts = { parent: 0, teen: 1, grandparent: 1 }; buildMembers(); S.idx = 5; startStation(); go('station'); })],
  ['s7-verdict', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 6; startStation(); go('station'); })],
  ['s8-kitchen', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 7; startStation(); go('station'); })],
  ['s9-petal', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 1, grandparent: 0 }; buildMembers(); S.idx = 8; startStation(); go('station'); })],
  ['s10-deck-drawn', async p => { await p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 9; startStation(); go('station'); commit('A'); }); await wait(350); await p.evaluate(() => pickCard(0)); await wait(900); }],
  ['s10-inflation', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 9; startStation(); go('station'); commit('C'); })],
  ['hall', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.picks = 'BAACBABBCA'.split(''); S.splits = [0, 1, 1, 0, 1, 0, 1, 0, 1, 0].map(Boolean); S.votes = S.picks.map((x, i) => ({ P1: x, P2: S.splits[i] ? 'C' : x, T1: x, G1: x })); S.wallet = { money: -3, time: 21, privacy: 3, trust: 22, fair: 17 }; S.idx = 9; go('hall'); })],
  ['exit', async p => p.evaluate(() => { S.counts = { parent: 2, teen: 1, grandparent: 1 }; buildMembers(); S.entry = { P1: 20, P2: 45, T1: 15, G1: 80 }; S.exit = { P1: 35, P2: null, T1: 30, G1: 60 }; S.reflection = 'Set up a family safe-word.'; go('exit'); })],
  ['thanks', async p => p.evaluate(() => { S.saved = true; S.thanksEnd = Date.now() + 25000; go('thanks'); })],
  ['facilitator', async p => { await p.evaluate(() => { const mk = (id, s1) => { const r = { id, started: id, finished: id, n_parents: 2, n_teens: 1, n_grandparents: 1, entry_parent_mean: 32.5, exit_parent_mean: 40, entry_teen_mean: 15, exit_teen_mean: 30, entry_grandparent_mean: 80, exit_grandparent_mean: 60, reflection: 'safe-word' }; for (let i = 1; i <= 10; i++) { r['s' + i] = i === 1 ? s1 : 'ABC'[i % 3]; r['split' + i] = i % 2; r['votes' + i] = 'P1:A P2:B T1:C G1:A'; r['card' + i] = i === 2 ? 'missed' : ''; } return r; }; localStorage.setItem('wonderland.plays.v3', JSON.stringify(['a', 'b', 'c', 'd', 'e'].map((x, j) => mk(x, j < 4 ? 'A' : 'B')))); go('fac'); }); }],
  ['idle-overlay', async p => p.evaluate(() => { S.counts = { parent: 1, teen: 0, grandparent: 0 }; buildMembers(); S.idx = 0; startStation(); go('station'); idleShown = true; document.getElementById('idle').hidden = false; syncInert(); })],
  ['pin-overlay', async p => p.evaluate(() => { go('title'); openPin(); })]
];

(async () => {
  const b = await chromium.launch();
  const summary = []; const errs = [];
  for (const [label, w, h] of SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: label === 'phone' });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(label + ': ' + e.message));
    await p.goto(URL); await wait(300);
    for (const [name, setup] of STATES) {
      await p.evaluate(() => { stopHold(); speechStop(); closePin(); hideIdle(); S = fresh(); dealt = null; });
      await setup(p); await wait(450);
      const issues = await p.evaluate(AUDIT);
      summary.push([label, name, issues]);
      if (label === 'laptop' || label === 'phone' || label === 'panel') await p.screenshot({ path: `${OUTDIR}/${label}-${name}.png`, fullPage: label === 'phone' || !/overlay/.test(name) });
    }
    await ctx.close();
  }
  await b.close();
  const withIssues = summary.filter(s => s[2].length);
  console.log(`Audited ${summary.length} screen states (${STATES.length} states x ${SIZES.length} sizes).`);
  withIssues.forEach(([l, n, is]) => console.log(`  ${l.padEnd(6)} ${n.padEnd(15)} ${is.join(' ; ')}`));
  if (!withIssues.length) console.log('  no layout issues found');
  console.log('page errors: ' + (errs.length ? errs.join(' | ') : 'none'));
})();
