const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, TableLayoutType
} = require('docx');
const { CURRENCIES, STATIONS, ARCHETYPES, TAG_MAX, tagCounts, archetypeFor } = require(path.join(__dirname, '..', 'stations.js'));

const OUT = process.argv[2] || path.join(__dirname, 'THE WORKING OUT.docx');
const NAVY = '1D0C45', ORANGE = 'E08700', INK = '222222', GREY = '5F5A6B', LINE = 'CFCADB', TINT = 'F3F0FA', WARM = 'FFF4E2';
const W = 9638, FONT = 'Arial';
let listInstance = 0;

const run = (text, o = {}) => new TextRun({ text, font: o.mono ? 'Consolas' : FONT, size: o.size || 21, bold: o.bold, italics: o.italics, color: o.color || INK });
const runs = parts => parts.map(p => typeof p === 'string' ? run(p) : run(p.t, p));
const P = (parts, o = {}) => new Paragraph({ children: runs([].concat(parts)), spacing: { after: o.after == null ? 120 : o.after, line: 300 }, alignment: o.align, keepNext: o.keepNext, indent: o.indent ? { left: o.indent } : undefined });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: FONT, size: 34, bold: true, color: NAVY })], spacing: { before: 120, after: 160 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 6 } }, keepNext: true });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT, size: 25, bold: true, color: NAVY })], spacing: { before: 240, after: 100 }, keepNext: true });
const steps = items => { const inst = ++listInstance; return items.map(it => new Paragraph({ numbering: { reference: 'steps', level: 0, instance: inst }, children: runs([].concat(it)), spacing: { after: 80, line: 290 } })); };
const bullets = items => items.map(it => new Paragraph({ numbering: { reference: 'dots', level: 0 }, children: runs([].concat(it)), spacing: { after: 60, line: 290 } }));
const brk = () => new Paragraph({ children: [new PageBreak()] });
const gap = (n = 120) => new Paragraph({ children: [], spacing: { after: n } });
const formula = t => new Paragraph({ children: [run(t, { mono: true, size: 20, color: NAVY })], spacing: { before: 60, after: 120 }, indent: { left: 460 }, shading: { type: ShadingType.CLEAR, color: 'auto', fill: TINT } });

const cell = (content, width, o = {}) => new TableCell({
  width: { size: width, type: WidthType.DXA },
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  margins: { top: 60, bottom: 60, left: o.tight ? 70 : 110, right: o.tight ? 70 : 110 },
  children: [].concat(content).map(c => c instanceof Paragraph ? c : new Paragraph({ children: runs([].concat(c).map(x => typeof x === 'string' ? { t: x, size: o.size || 19, bold: o.bold, color: o.color } : Object.assign({ size: o.size || 19 }, x))), spacing: { after: 0, line: 270 }, alignment: o.align }))
});
const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const table = (head, rows, widths, o = {}) => new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
  borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
  rows: [
    ...(head ? [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { fill: NAVY, color: 'FFFFFF', bold: true, size: o.headSize, tight: o.tight, align: o.align && o.align[i] })) })] : []),
    ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { fill: o.zebra && ri % 2 ? TINT : (o.hiRow && o.hiRow(ri) ? WARM : undefined), tight: o.tight, size: o.size, align: o.align && o.align[i] })) }))
  ]
});
const callout = (title, lines) => new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [W], layout: TableLayoutType.FIXED,
  borders: { top: { style: BorderStyle.SINGLE, size: 12, color: ORANGE }, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
  rows: [new TableRow({ children: [new TableCell({ width: { size: W, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, color: 'auto', fill: WARM }, margins: { top: 140, bottom: 140, left: 200, right: 200 },
    children: [new Paragraph({ children: [run(title, { bold: true, color: NAVY, size: 22 })], spacing: { after: 80 } }), ...lines.map(l => new Paragraph({ children: runs([].concat(l)), spacing: { after: 60, line: 280 } }))] })] })]
});
const fmt = (v, dp = 0) => { const r = dp ? Number(v.toFixed(dp)) : v; return r > 0 ? '+' + (dp ? r.toFixed(dp) : r) : (r < 0 ? '−' + (dp ? Math.abs(r).toFixed(dp) : Math.abs(r)) : (dp ? (0).toFixed(dp) : '0')); };
const KEYS = CURRENCIES.map(c => c.k);
const C = AlignmentType.CENTER;

// numbers
function ev(choice) {
  const t = {}; KEYS.forEach(k => t[k] = choice.d[k] || 0);
  if (choice.chance) { const n = choice.chance.cards.reduce((a, c) => a + c.n, 0); choice.chance.cards.forEach(o => KEYS.forEach(k => t[k] += (o.d[k] || 0) * o.n / n)); }
  return t;
}
const evRows = [], nets = [];
STATIONS.forEach(s => s.choices.forEach(c => { const e = ev(c), net = KEYS.reduce((a, k) => a + e[k], 0); nets.push(net); evRows.push({ s, c, e, net }); }));
const meanNet = nets.reduce((a, b) => a + b, 0) / nets.length;
const spreads = STATIONS.map(s => { const n = s.choices.map(c => KEYS.reduce((a, k) => a + ev(c)[k], 0)); return Math.max(...n) - Math.min(...n); });
let seed = 2026; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tally = {}; ARCHETYPES.forEach(a => tally[a.k] = 0);
for (let i = 0; i < 20000; i++) tally[archetypeFor(STATIONS.map(st => st.choices[Math.floor(rnd() * 3)].k)).a.k]++;
const examplePicks = 'BAACBABBCA'.split('');
const exCounts = tagCounts(examplePicks), exResult = archetypeFor(examplePicks);
const lines = f => fs.readFileSync(f, 'utf8').split('\n').length;
const LOC = { shell: lines(path.join(__dirname, '..', 'shell.html')), data: lines(path.join(__dirname, '..', 'stations.js')) };

const children = [];
children.push(
  new Paragraph({ children: [], spacing: { after: 1200 } }),
  new Paragraph({ children: [new TextRun({ text: 'Down the AI Rabbit Hole', font: FONT, size: 60, bold: true, color: NAVY })], spacing: { after: 160 } }),
  new Paragraph({ children: [new TextRun({ text: 'The working out: brief, design, maths, build and testing', font: FONT, size: 30, color: ORANGE })], spacing: { after: 600 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 12 } } }),
  P([{ t: 'Alex Whelan', bold: true, size: 24 }], { after: 80 }),
  P([{ t: 'ESRC Festival of Social Science 2026', size: 22, color: GREY }], { after: 40 }),
  P([{ t: 'School of Mathematics, University of Birmingham', size: 22, color: GREY }], { after: 800 }),
  callout('In one paragraph', [
    `Down the AI Rabbit Hole turns the Financial Wonderland Station Pack into a ten-station arcade game for families, modelled on the AGENCY Smart Homes KR Privacy Quest. It is about ${(Math.round((LOC.shell + LOC.data) / 100) * 100).toLocaleString('en-GB')} lines of game code (HTML, CSS and JavaScript) and about 800 lines of automated tests, with a short Python build script. This document records how it got there: the brief and each change to it, the design, the maths behind the scoring and balance, the engineering for a festival stand, every bug found and fixed, and the testing.`
  ]),
  brk()
);

children.push(
  H1('1. Credits and tools'),
  table(null, [
    [[{ t: 'Alex Whelan', bold: true }], 'Chose the reference game and the Station Pack as the premise. Set the requirements: the same system and look as the reference, follow the pack exactly, plain punctuation, the credit line. Made the design calls at each review: the cleaner look, the Russo One typeface, the blank start button, a single credit line, fixing the clashing colours, bringing back the arcade character, offline use and saving results. Reviewed every version.'],
    [[{ t: 'Tools', bold: true }], 'HTML, CSS and JavaScript for the game. Python for the build script. Node.js and Playwright (a browser-automation tool) for the tests. The docx library for Node.js for the Word documents, and LibreOffice for the PDFs.']
  ], [2200, 7438], { zebra: true }),
  gap(200),
  H1('2. The brief, and how it changed'),
  P('Each change to the brief, in order, and what changed in the game as a result.'),
  table(['#', 'Change to the brief', 'What changed'], [
    ['1', 'A game like the AGENCY Smart Homes KR Privacy Quest, with the Station Pack as the premise.', 'First playable version: ten stations, five currencies, chance cards, an end-of-game profile and anonymous research capture.'],
    ['2', 'No em dashes; credit "Made by Alex Whelan".', 'All text cleaned; credit added.'],
    ['3', 'The same system as the reference game, following the md file.', 'Flow rebuilt around the reference (Press Button to Start, blue Yes and red No arcade buttons, the rules screen, Time Remaining). Every number checked against the md.'],
    ['4', 'Full bug testing, the whole md covered, the reference aesthetic.', 'Synthwave arcade look; full test runs; md conformance checks.'],
    ['5', 'Cleaner and smoother, keeping the sans typeface.', 'A cleaner visual system built on Russo One; smoother motion.'],
    ['6', 'No "Yes" on the start button.', 'Blank round start button, still labelled "Start" for screen readers.'],
    ['7', 'Full playtest and debug.', 'Layout audit at six screen sizes and tests inside locked-down web frames; the bugs in section 9 fixed.'],
    ['8', 'The credit appeared twice; the footer should just say "Made by".', 'One credit line, in the footer.'],
    ['9', 'Tidy the messy places, especially the intro, and the clashing colours.', 'Intro rebuilt around the backdrop; calmer palette.'],
    ['10', 'Bring back the character the tidy pass lost.', 'Warm arcade colours and props restored; layout fixes kept; bigger sun; blinking start line.'],
    ['11', 'Run it as a standalone file; see the results; see the work behind it.', 'Offline folder, Save results file button, guide and source.'],
    ['12', 'A record of the working out.', 'This document.']
  ], [500, 4300, 4838], { zebra: true }),
  gap(200)
);

children.push(
  H1('3. Learning from the reference game'),
  table(['In the reference', 'In this game'], [
    ['"Press Button to Start" over a striped synthwave sun', 'The same line, placed inside the sun on the intro screen'],
    ['Round blue Yes and red No arcade buttons', 'Used for every yes, no and main action'],
    ['Rules screen: "What is the game about?", "How to play?", "Now, press YES to continue!"', 'The same three headings'],
    ['A faint "Time Remaining" counter', 'The same counter; when it runs out the stand resets for the next family'],
    ['Orange text on a navy sky over a cyan neon grid', 'The same palette, with a pixel-font title'],
    ['One question at a time, answered by pressing a button', 'One station at a time, answered with A, B or C buttons (or keys)']
  ], [4500, 5138], { zebra: true }),
  H1('4. From Station Pack to game'),
  H2('The data model'),
  P('Each station in the pack became one record in stations.js with these fields:'),
  table(['Field', 'Holds'], [
    ['n, title, theme', 'Station number, name and topic'],
    ['lead, leadLabel', 'Who decides if the family cannot agree, and how that is worded'],
    ['scene', 'The paragraphs that set the scene'],
    ['prop', 'The on-screen object: an offer with a sand timer, a price table, a fraud alert, two voicemails, mirror-written small print and so on'],
    ['roleCards', 'Private information shown to one role during the private vote'],
    ['choices', 'Three choices, each with a label, a blurb, the change to each currency (d), the codes (tags), and optionally a chance deck, a read-aloud card, a sand-timer flag or hold music'],
    ['cards, reveal, debrief', 'Read-aloud cards, a reveal after the choice, and the station\'s learning point']
  ], [2400, 7238], { zebra: true }),
  H2('Physical pack to screen'),
  table(['In the pack', 'In the game'], [
    ['Coloured chips', 'Five currency counters in the carpet bag, starting at 10'],
    ['Sand timer', 'A 60-second bar; option A sells out when it empties'],
    ['Chance cards', 'Small decks with printed odds that flip when picked'],
    ['Cards held face down', 'Private role cards during the private vote'],
    ['Passport stamps', 'The Wonderland Passport strip; a red punch where votes split'],
    ['Sticky-dot line', 'A slider at the entrance and on the way out'],
    ['Ballot box', 'Yes or No at the end; Yes saves the anonymous answers'],
    ['Section 7: tune popular choices', 'The facilitator panel flags any choice over 70%']
  ], [3200, 6438], { zebra: true }),
  H1('5. The game flow'),
  P('The game is a state machine. The screens run in this order:'),
  ...steps(['Intro (Press Button to Start)', 'Rules', 'Research consent', 'Who is playing (up to 4 adults, 4 teenagers, 4 grandparents)', 'The line at the entrance', 'Ten stations', 'The Looking-Glass Hall', 'The line on the way out, and the reflection card', 'The ballot box', 'Thank you, then back to the intro']),
  P('Inside a station the phases are:'),
  table(['Phase', 'What happens', 'Next'], [
    ['vote', 'Each person votes in private; the screen hides between voters', 'tally when everyone has voted'],
    ['tally', 'Votes shown together. Agree: stamp it. Split: 90 seconds to agree, then the lead decides', 'hold, deck or outcome'],
    ['choose', 'Single player picks directly (no private vote)', 'hold, deck or outcome'],
    ['hold', 'Station 5 option B: 40 seconds of hold music', 'deck or outcome'],
    ['deck', 'Pick a chance card; it flips and its effect is added', 'outcome'],
    ['outcome', 'What it cost, any read-aloud card, the debrief', 'next station, or the hall after station 10']
  ], [1300, 5838, 2500], { zebra: true }),
  brk()
);

children.push(
  H1('6. The maths'),
  H2('6.1 Currencies'),
  P('Every family starts with 10 of each currency. Committing to a choice adds its changes:'),
  formula('wallet[k]  =  wallet[k]  +  d[k]      (k = each of the five currencies)'),
  H2('6.2 Chance cards: expected value'),
  P('A chance deck holds N cards; card i appears n_i times and changes the currencies by Δ_i. The expected change of a choice is its fixed change plus the deck\'s average:'),
  formula('E[Δ]  =  d  +  Σ (n_i / N) × Δ_i'),
  P([{ t: 'Worked example, station 2 option A (Pay in 4): ', bold: true }, 'Money changes by −2, and 1 card in 3 says a payment is missed (Money −1):']),
  formula('E[Money]  =  −2  +  (1/3)(−1)  +  (2/3)(0)  =  −2.33'),
  H2('6.3 Balance across all 30 choices'),
  P('Expected change in each currency, and the net (the sum across currencies). These come straight from the Station Pack\'s numbers.'),
  table(['Choice', 'Money', 'Time', 'Privacy', 'Trust', 'Fair', 'Net'],
    evRows.map(r => [[[{ t: `S${r.s.n}${r.c.k} `, bold: true }, r.c.label.replace(/<[^>]+>/g, '').replace(/&ldquo;|&rdquo;/g, '"')]], ...KEYS.map(k => fmt(r.e[k], 2)), [{ t: fmt(r.net, 2), bold: true }]]),
    [3958, 940, 940, 940, 940, 940, 980], { zebra: true, tight: true, size: 17, headSize: 16, align: [undefined, C, C, C, C, C, C] }),
  gap(80),
  ...bullets([
    `Mean net change across the 30 choices: ${fmt(meanNet, 3)} chips. Slightly negative fits the pack's rule that every choice costs something.`,
    `Per-station spread (best net minus worst net): ${spreads.map((v, i) => `S${i + 1} ${v.toFixed(2)}`).join(', ')}. Where the spread is 3 or more, one option is clearly better or worse on paper; the 70% tuning flag (6.9) shows whether families actually converge on it.`
  ]),
  H2('6.4 Household types'),
  P('Each choice carries codes (for example AI-C for calibrated). Let c_t be how many of the ten stamped choices carry code t, and m_t how many stations offer a choice with code t. A household type T is built from a set of codes, and scores:'),
  formula('score(T)  =  (1 / |T|) × Σ_{t in T}  c_t / m_t'),
  P('The highest score wins, unless the winner matches fewer than two choices or beats the runner-up by less than 0.04. Then the family is the Alice Household (balanced). Dividing by m_t stops common codes from swamping rare ones.'),
  table(['Code', ...Object.keys(TAG_MAX).sort()], [['m_t (stations offering it)', ...Object.keys(TAG_MAX).sort().map(t => String(TAG_MAX[t]))]], [2338, ...Object.keys(TAG_MAX).sort().map(() => Math.floor(7300 / Object.keys(TAG_MAX).length))].map((w, i, a) => i === a.length - 1 ? 9638 - a.slice(0, -1).reduce((x, y) => x + y, 0) : w), { tight: true, size: 17, headSize: 16, align: Object.keys(TAG_MAX).map(() => C).concat([C]) }),
  gap(80),
  P([{ t: 'Worked example: ', bold: true }, 'a family stamps B, A, A, C, B, A, B, B, C, A at stations 1 to 10. Their code counts are: ' + Object.entries(exCounts).map(([t, n]) => `${t} ${n}`).join(', ') + '.']),
  table(['Type', 'Codes', 'Working', 'Score'], exResult.scored.map(x => [x.a.name.replace('The ', '').replace(' Household', ''), x.a.tags.join(' + '), x.a.tags.map(t => `${exCounts[t] || 0}/${TAG_MAX[t]}`).join(' + ') + (x.a.tags.length > 1 ? `, then ÷ ${x.a.tags.length}` : ''), [{ t: x.score.toFixed(3), bold: true }]]),
    [2400, 2400, 3438, 1400], { zebra: true, align: [undefined, undefined, undefined, C] }),
  gap(80),
  P(`The Gryphon scores ${exResult.scored[0].score.toFixed(3)}, matches ${exResult.scored[0].n} choices (at least 2) and leads by ${(exResult.scored[0].score - exResult.scored[1].score).toFixed(3)} (more than 0.04), so this family is ${exResult.a.name}.`),
  H2('6.5 How the rule was chosen'),
  P('The margin and the two-choice minimum were tuned by simulating 40,000 families choosing at random and counting how often each type came up (development scripts/tune.js, one run). The aim: every type reachable, none dominating, and Alice common but not the default.'),
  table(['Rule', 'Rabbit', 'Caterpillar', 'Queen', 'Cheshire', 'Gryphon', 'Alice'], [
    ['Margin 0.02', '10.2%', '14.4%', '12.7%', '25.8%', '28.6%', '8.3%'],
    ['Margin 0.04', '8.2%', '10.3%', '9.1%', '20.5%', '21.7%', '30.2%'],
    ['Margin 0.06', '7.4%', '9.4%', '8.2%', '18.9%', '21.6%', '34.4%'],
    ['Margin 0.08', '5.5%', '9.1%', '7.7%', '16.7%', '18.6%', '42.4%'],
    ['Margin 0.10', '4.6%', '6.7%', '5.6%', '12.9%', '14.3%', '55.9%'],
    ['Margin 0.12', '3.8%', '5.8%', '4.6%', '11.8%', '13.4%', '60.6%'],
    ['Margin 0.04, at least 2 choices (chosen)', '8.2%', '10.3%', '9.1%', '20.5%', '11.3%', '40.6%'],
    ['Margin 0.05, at least 3 choices', '7.7%', '10.0%', '8.9%', '20.3%', '0.0%', '53.1%']
  ], [3138, 1050, 1250, 1000, 1100, 1050, 1050], { zebra: true, tight: true, size: 17, headSize: 16, align: [undefined, C, C, C, C, C, C] }),
  gap(80),
  P('Without a minimum, the Gryphon came up for over a fifth of random families, because its only code (O-F) is offered at just two stations, so two picks give it a perfect score. Requiring three matching choices made the Gryphon impossible. Two choices with a 0.04 margin kept every type reachable and the Gryphon near 11%. Wider margins pushed Alice above half of all families.'),
  H2('6.6 The calibrated dial'),
  P('The dial in the Looking-Glass Hall shows the share of the 7 stations offering a calibrated choice (AI-C: use the machine, but add a check or a human) where the family took it:'),
  formula('dial  =  c_AI-C / 7          worked example: 4 / 7  =  57%'),
  H2('6.7 The profile bars'),
  P('AI orientation shows the three counts AI-E, AI-C and AI-V side by side. The other four readings are two-sided: with c_L and c_R the counts of the left and right codes, the bar grows from the centre towards the larger side:'),
  formula('net  =  c_R − c_L        width  =  min(1, |net| / max(m_L, m_R)) × 50% of the track'),
  H2('6.8 How often each household type comes up'),
  P('A simulation of 20,000 families choosing at random (fixed random seed 2026, so it can be repeated):'),
  table(['Household', 'Share of random families'], Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([k, v]) => [ARCHETYPES.find(a => a.k === k).name, (v / 200).toFixed(1) + '%']), [5000, 4638], { zebra: true }),
  gap(80),
  P(['Every type can come up. Always choosing A gives the White Rabbit, always B the Caterpillar and always C the Queen of Hearts.']),
  H2('6.9 The tuning flag'),
  P('Section 7 of the Station Pack says to tune any choice picked by more than 70% of households. The facilitator panel flags choice k at a station when:'),
  formula('n ≥ 3   and   count_k / n  >  0.7          (n = families who have played)'),
  H2('6.10 The line'),
  P('Each person places a dot from 0 ("AI will help my family\'s finances") to 100 ("AI worries me") at the entrance and again on the way out. The results keep every dot and the mean for each generation, rounded to one decimal place; the shift for a person is exit minus entrance.'),
  brk()
);

children.push(
  H1('7. Engineering for a festival stand'),
  H2('7.1 Timers'),
  P('Every timer is a deadline on the clock, checked ten times a second, so it stays accurate even if the screen is busy.'),
  table(['Timer', 'Seconds', 'What it does'], [
    ['Sand timer (station 2)', '60', 'When it empties, option A sells out'],
    ['Talk time', '90', 'Time to agree after a split vote; then the lead decides'],
    ['Hold music (station 5, B)', '40', 'The family waits on hold; the idle timer pauses'],
    ['Idle warning (during play)', '150', '"Still in Wonderland?" appears'],
    ['Idle grace', '20', 'Then the stand resets for the next family'],
    ['Setup screens idle', '90', 'Rules, consent, household and entrance reset'],
    ['Thank-you screen', '25', 'Returns to the intro'],
    ['Facilitator panel idle', '90', 'Returns to the intro so visitors cannot read it'],
    ['PIN box idle', '60', 'Closes by itself']
  ], [3600, 1200, 4838], { zebra: true, align: [undefined, C] }),
  H2('7.2 Saving and privacy'),
  ...bullets([
    'Nothing is saved until a family presses Yes at the ballot box. Each record goes into the browser\'s local storage on that laptop (the newest 500 are kept). Nothing is sent over the internet.',
    'People are stored as P1, T1, G1 and so on, never by name.',
    'Save results file writes the 63-column table as a CSV file with a byte-order mark, so Excel reads £ signs and quotes correctly. Inside a locked-down web frame, where downloads are blocked, only Copy CSV is shown.',
    'The facilitator panel is behind a PIN, and the rest of the page is locked while the PIN box is open.'
  ]),
  H2('7.3 Working offline'),
  ...bullets([
    'Both typefaces (Russo One and Press Start 2P, free under the SIL Open Font License) are embedded in the file, so nothing is loaded from the internet.',
    'The hold music is synthesised in the browser (Web Audio, a 16-note tune); voicemails and read-aloud cards use the browser\'s built-in speech. Sound starts only after the first tap, as browsers require.'
  ]),
  H2('7.4 The synthwave backdrop'),
  P('The sky, sun and grid are drawn on a canvas. The still parts are drawn once and cached; the stars twinkle and the grid scrolls at 60 frames a second, or stay still for people who turn off motion. For a window W wide and H high:'),
  formula('horizon hz  =  round(0.62 H)'),
  formula('sun radius R  =  min( 0.36 H,  max(0.30 W, 150),  0.45 W )'),
  formula('sun top  =  hz − 0.88 R          (the centre sits 0.12 R below the horizon)'),
  P('The intro screen is laid out from the same numbers: the title in the sky above the sun, the start line on the plain upper band of the sun at hz − 0.52 R, and the start button on the grid at hz + 0.34 (H − hz).'),
  P([{ t: 'Worked example, a 1920 × 1080 kiosk: ', bold: true }, 'hz = 670; R = min(388.8, 576, 864) = 388.8; sun top = 670 − 342.1 = 327.9; start line at 670 − 202.2 = 467.8; button at 670 + 0.34 × 410 = 809.4.']),
  H2('7.5 Guards against mistakes'),
  ...bullets([
    'Taps within 0.3 seconds of a screen change are ignored, so a double tap cannot carry through to the next screen.',
    'A choice can only be committed once per station, and "Next" only moves one station.',
    'Typing in the reflection card never presses a game button.',
    'Pressing R, or any reset, never saves anything.'
  ]),
  brk()
);

children.push(
  H1('8. Testing'),
  table(['Test file', 'What it checks', 'Result'], [
    ['suite.js', 'Full games for 1, 4 and 12 players; keyboard-only play; every timer on a simulated clock; double taps; the ballot box; saving the results file; the PIN box and pop-ups', '106 of 106'],
    ['sweep.js', 'All 40 paths through the stations and chance cards; household types; wording of leads and results', '374 of 374'],
    ['conform.js', 'Reads the Station Pack md directly and checks every cost, code, odds, lead role and timing', '342 of 342'],
    ['audit.js', '25 screens at 6 sizes (360 × 740 and 390 × 844 phones, 640 × 900, 820 × 1180 tablet, 1280 × 800 laptop, 1920 × 1080 kiosk): nothing cut off, overlapping or scrolling sideways', '150 of 150'],
    ['Frame tests', 'The game inside locked-down web frames, with saving blocked and allowed', '30 of 30'],
    ['data.js', 'Saving results in different situations: several families in a row, closing and reopening the browser, 1, 2, 3 and 12 players, a split that runs out of time, a double tap on Yes, a family walking away, No at the ballot box, awkward reflection text, blocked storage, a web link versus the offline file, the 500-family limit, Save results file and Copy CSV', '69 of 69'],
    ['check.js', 'The balance numbers in section 6', 'Report']
  ], [1700, 6138, 1800], { zebra: true }),
  gap(80),
  P('The tests drive a real browser (Chromium) automatically: they press the buttons, read the screen and compare it with what should be there. They are in "3 The work behind it/tests", with the full output of the final run in "3 The work behind it/test results". The guide explains how to run them.'),
  H1('9. Bugs found and fixed'),
  table(['Problem', 'Cause', 'Fix'], [
    ['The dashed entrance ring vanished', 'Two styles shared the class name "ghost"', 'Renamed the ring\'s class'],
    ['Chance cards lost their 3D flip when dimmed', 'Fading a 3D element flattens it', 'Dim the button around the card instead'],
    ['The synthwave backdrop did not show', 'The canvas sat behind the page background', 'Canvas on layer 0, content on layer 1'],
    ['The dial pointer was invisible', 'A black pointer on a black dial', 'Cream pointer with a dark outline, animated'],
    ['The sun\'s stripes cut through the whole backdrop', 'Stripes were erased from the shared drawing layer', 'The sun is drawn on its own layer'],
    ['Timer tests hung on a simulated clock', 'Animation frames never advanced', 'Those tests run with motion turned off'],
    ['The facilitator PIN could fail inside a locked-down frame', 'Such frames silently block form submission', 'Button and Enter-key handlers instead of a form'],
    ['Copy CSV failed inside frames', 'Clipboard permission refused', 'A second copy method as a fallback'],
    ['The household screen spilled sideways on phones', 'A three-part row was too wide', 'Controls sit under each name on phones'],
    ['Chance-card text was 10 px on phones; the 4-card deck wrapped', 'Fixed card widths', 'A fluid grid and 11 to 12.5 px text'],
    ['Profile bar labels were cut off', 'Labels wider than thin bar segments', 'Labels shrink to the number when they do not fit'],
    ['Buttons behind pop-ups could be reached by keyboard', 'No focus containment', 'The page behind is locked; Escape and tapping outside close the PIN box'],
    ['"Time Remaining" covered the footer buttons', 'Fixed position over content', 'Footer spacing; on smaller screens it shows only in the last 30 seconds'],
    ['Tests ran the page in the browser\'s old "quirks" mode', 'The test copy had no doctype', 'Everything re-run in standards mode'],
    ['Intro text sat on the sun\'s stripes; orange on pink', 'The layout ignored the backdrop', 'The intro is laid out from the backdrop geometry (7.4)'],
    ['No way to keep results as a file', 'Only Copy CSV existed', 'Save results file, hidden where downloads are blocked'],
    ['Timer tests failed now and then', 'The tests\' simulated clock could jump backwards, so the game\'s double-tap guard ignored the test\'s taps', 'The tests pause the simulated clock; 5 repeat runs all pass']
  ], [3300, 3000, 3338], { zebra: true, size: 18 }),
  brk()
);

children.push(
  H1('10. Design iterations'),
  ...steps([
    [{ t: 'Card table. ', bold: true }, 'The first version looked like a tabletop game.'],
    [{ t: 'Synthwave arcade. ', bold: true }, 'Re-skinned to match the reference: navy sky, striped sun, neon grid, orange text, arcade buttons.'],
    [{ t: 'Clean version. ', bold: true }, 'A tighter visual system on the Russo One typeface, with smoother motion.'],
    [{ t: 'Tidy pass. ', bold: true }, 'The intro was rebuilt so no text sits on the sun, and the colours were calmed to cool greys.'],
    [{ t: 'Character restored. ', bold: true }, 'The warm arcade colours, white tokens and paper cards came back; the layout fixes stayed; the sun got bigger and the start line blinks like a cabinet.']
  ]),
  P([{ t: 'What this showed: ', bold: true }, 'the messy feel came from layout (text over the sun, mismatched headings, things overlapping), not from colour. Taking the colour out made it generic, so the colour went back in and the layout fixes stayed.']),
  P('Playable copies of the first four versions are in "3 The work behind it/earlier versions". The final version is "1 PLAY THE GAME".'),
  H1('11. Timeline'),
  table(['When', 'What'], [
    ['13 September 2026', 'Project started: the first build, a first automated smoke test and a first household-type tuning script'],
    ['13 to 28 September 2026', 'Rebuilt around the reference game; Station Pack checks; balance checks; arcade re-skin; clean version on Russo One; blank start button'],
    ['28 September 2026', 'Full playtest and debug; layout audit; frame tests; credit tidied'],
    ['29 September 2026', 'Tidy pass, then the arcade character restored'],
    ['10 October 2026', 'Offline folder, Save results file, guide, source and this record'],
    ['13 October 2026', 'Data-recording tests in different situations; timer tests made fully repeatable']
  ], [2800, 6838], { zebra: true }),
  H1('12. Where the evidence is'),
  P('Everything behind the game is in the folder "3 The work behind it":'),
  table(['Folder or file', 'What it holds'], [
    ['stations.js, shell.html, fonts.css.html, build.py', 'The source of the game, and the script that builds "1 PLAY THE GAME"'],
    ['Financial_Wonderland_Station_Pack.md', 'The Station Pack the game follows'],
    ['tests', 'The automated tests from section 8'],
    ['test results', 'The full output of the final test run: every check, listed'],
    ['earlier versions', 'Playable copies of the card-table, first arcade, clean and tidy versions'],
    ['development scripts', 'The smaller scripts used along the way: the first smoke test and tuning script, screen measurements, debugging and screenshot scripts'],
    ['document scripts', 'The scripts that produced the guide and this record from the game data'],
    ['fonts', 'The licences for the two typefaces']
  ], [3600, 6038], { zebra: true })
);

const doc = new Document({
  creator: 'Alex Whelan', title: 'Down the AI Rabbit Hole: the working out',
  styles: { default: { document: { run: { font: FONT, size: 21, color: INK } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: NAVY }, paragraph: { outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 25, bold: true, color: NAVY }, paragraph: { outlineLevel: 1 } }
    ] },
  numbering: { config: [
    { reference: 'steps', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 340 } }, run: { bold: true, color: ORANGE } } }] },
    { reference: 'dots', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 300 } }, run: { color: ORANGE } } }] }
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Down the AI Rabbit Hole  ·  The working out  ·  page ', font: FONT, size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GREY })] })] }) },
    children: children.filter(Boolean)
  }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('wrote', OUT, b.length); });
