const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, TableLayoutType
} = require('docx');

const SP = __dirname;
const G = JSON.parse(fs.readFileSync(path.join(SP, 'gamedata.json'), 'utf8'));
const OUT = process.argv[2] || path.join(SP, 'guide.docx');

const NAVY = '1D0C45', ORANGE = 'E08700', INK = '222222', GREY = '5F5A6B', LINE = 'CFCADB', TINT = 'F3F0FA', WARM = 'FFF4E2';
const W = 9638;
const FONT = 'Arial';

let listInstance = 0;
const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 21, bold: o.bold, italics: o.italics, color: o.color || INK });
const runs = parts => parts.map(p => typeof p === 'string' ? run(p) : run(p.t, p));
const P = (parts, o = {}) => new Paragraph({ children: runs([].concat(parts)), spacing: { after: o.after == null ? 120 : o.after, line: 300 }, alignment: o.align, keepNext: o.keepNext });
const H1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: t, font: FONT, size: 34, bold: true, color: NAVY })], spacing: { before: 120, after: 160 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 6 } }, keepNext: true });
const H2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: FONT, size: 25, bold: true, color: NAVY })], spacing: { before: 240, after: 100 }, keepNext: true });
const steps = items => { const inst = ++listInstance; return items.map(it => new Paragraph({ numbering: { reference: 'steps', level: 0, instance: inst }, children: runs([].concat(it)), spacing: { after: 80, line: 290 } })); };
const bullets = items => items.map(it => new Paragraph({ numbering: { reference: 'dots', level: 0 }, children: runs([].concat(it)), spacing: { after: 60, line: 290 } }));
const brk = () => new Paragraph({ children: [new PageBreak()] });

const cell = (content, width, o = {}) => new TableCell({
  width: { size: width, type: WidthType.DXA },
  shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
  margins: { top: 70, bottom: 70, left: o.tight ? 70 : 110, right: o.tight ? 70 : 110 },
  children: [].concat(content).map(c => c instanceof Paragraph ? c : new Paragraph({ children: runs([].concat(c).map(x => typeof x === 'string' ? { t: x, size: o.size || 19, bold: o.bold, color: o.color } : Object.assign({ size: o.size || 19 }, x))), spacing: { after: 0, line: 270 }, alignment: o.align }))
});
const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const table = (head, rows, widths, o = {}) => new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
  borders: { top: border, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
  rows: [
    ...(head ? [new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, widths[i], { fill: NAVY, color: 'FFFFFF', bold: true, size: o.headSize, tight: o.tight, align: o.alignHead && o.alignHead[i] })) })] : []),
    ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, widths[i], { fill: o.zebra && ri % 2 ? TINT : undefined, tight: o.tight, align: o.align && o.align[i] })) }))
  ]
});
const callout = (title, lines, fill = WARM) => new Table({
  width: { size: W, type: WidthType.DXA }, columnWidths: [W], layout: TableLayoutType.FIXED,
  borders: { top: { style: BorderStyle.SINGLE, size: 12, color: ORANGE }, bottom: border, left: border, right: border, insideHorizontal: border, insideVertical: border },
  rows: [new TableRow({ children: [new TableCell({ width: { size: W, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, color: 'auto', fill }, margins: { top: 140, bottom: 140, left: 200, right: 200 },
    children: [new Paragraph({ children: [run(title, { bold: true, color: NAVY, size: 22 })], spacing: { after: 80 } }), ...lines.map(l => new Paragraph({ children: runs([].concat(l)), spacing: { after: 60, line: 280 } }))] })] })]
});
const gap = (n = 120) => new Paragraph({ children: [], spacing: { after: n } });
const fmt = v => v > 0 ? '+' + v : (v < 0 ? '−' + Math.abs(v) : '');
const CUR = ['money', 'time', 'privacy', 'trust', 'fair'];

const children = [];

// cover
children.push(
  new Paragraph({ children: [], spacing: { after: 1400 } }),
  new Paragraph({ children: [new TextRun({ text: 'Down the AI Rabbit Hole', font: FONT, size: 60, bold: true, color: NAVY })], spacing: { after: 160 } }),
  new Paragraph({ children: [new TextRun({ text: 'How to run it, how to see the results, and how it works', font: FONT, size: 30, color: ORANGE })], spacing: { after: 600 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 12 } } }),
  P([{ t: 'Made by Alex Whelan', bold: true, size: 24 }], { after: 80 }),
  P([{ t: 'ESRC Festival of Social Science 2026', size: 22, color: GREY }], { after: 40 }),
  P([{ t: 'School of Mathematics, University of Birmingham', size: 22, color: GREY }], { after: 900 }),
  callout('The three things you need', [
    [{ t: '1. Play: ', bold: true }, 'double-click ', { t: '1 PLAY THE GAME.html', bold: true }, '. It opens in your web browser. No internet or account needed.'],
    [{ t: '2. See the results: ', bold: true }, 'in the game, click ', { t: 'Facilitator', bold: true }, ' at the bottom and type the PIN ', { t: '1865', bold: true }, '.'],
    [{ t: '3. Keep the results: ', bold: true }, 'in that panel, click ', { t: 'Save results file', bold: true }, '. A spreadsheet file appears in your Downloads folder. Double-click it to open it in Excel.']
  ]),
  brk()
);

// 1 folder
children.push(
  H1('1. What is in this folder'),
  table(['Item', 'What it is', 'What to do with it'], [
    [[{ t: '1 PLAY THE GAME.html', bold: true }], 'The whole game in one file: screens, sounds, fonts and saving. Works offline.', 'Double-click it to play.'],
    [[{ t: '2 HOW IT WORKS (guide)', bold: true }], 'This guide, as a Word file and as a PDF.', 'Read it, print it, or share it.'],
    [[{ t: '3 The work behind it', bold: true }], 'All the background work: the source, the build script, the tests and their full results, earlier versions, development scripts and the Station Pack.', 'Open the files in Notepad or VS Code to read or change them (section 10).'],
    [[{ t: '4 THE WORKING OUT', bold: true }], 'How the game was made: the brief and each change, the design, the maths, the bugs and the testing.', 'Show it to anyone who asks how it was built.'],
    [[{ t: 'Results', bold: true }], 'An empty folder for your saved results files.', 'Move each saved results file in here.']
  ], [2600, 4038, 3000], { zebra: true }),
  gap(200)
);

// 2 play
children.push(
  H1('2. Play the game'),
  ...steps([
    ['Double-click ', { t: '1 PLAY THE GAME.html', bold: true }, '. It opens in your web browser.'],
    ['Use ', { t: 'Google Chrome or Microsoft Edge', bold: true }, '. If the file opens in another program, right-click it, choose ', { t: 'Open with', bold: true }, ', then pick Chrome or Edge.'],
    ['Press ', { t: 'F', bold: true }, ' (or the ', { t: 'Full screen', bold: true }, ' button at the bottom) to fill the screen. Press ', { t: 'Esc', bold: true }, ' to leave full screen.'],
    ['Press the round blue button to start. The game explains itself from there.']
  ]),
  H2('Keyboard shortcuts'),
  table(['Key', 'What it does'], [
    ['A, B, C (or 1, 2, 3)', 'Pick a choice at a station'],
    ['1 to 4', 'Pick a chance card'],
    ['Y / N', 'Press the blue Yes or the red No button'],
    ['Enter', 'Press the main button on the screen'],
    ['M', 'Sound on or off'],
    ['F', 'Full screen on or off'],
    ['R', 'Start again from the intro (nothing is saved)']
  ], [3000, 6638], { zebra: true }),
  gap(200)
);

// 3 stand
children.push(
  H1('3. Running the stand'),
  H2('Before visitors arrive'),
  ...steps([
    'Open the game on the stand laptop and press F for full screen.',
    'Press the start button once and check the sound. Browsers only allow sound after the first tap, so it starts when a family presses start.',
    'Press R to go back to the intro, ready for the first family.'
  ]),
  H2('What a family goes through'),
  ...steps([
    [{ t: 'What is the game about? ', bold: true }, 'The rules, the five currencies and how voting works.'],
    [{ t: 'This game is also research. ', bold: true }, 'What is kept, what is never kept, and that taking part is optional.'],
    [{ t: "Who's playing today? ", bold: true }, 'Up to 4 parents or other adults, 4 teenagers and 4 grandparents.'],
    [{ t: 'At the entrance. ', bold: true }, 'Everyone puts a dot on a line from "AI will help my family\'s finances" to "AI worries me".'],
    [{ t: 'Ten stations. ', bold: true }, 'At each one the family votes in private, reveals the votes, talks if they split, and commits to one choice.'],
    [{ t: 'The Looking-Glass Hall. ', bold: true }, 'The family\'s results: the calibrated-path dial, their household type, where they split, what the choices cost, and their profile.'],
    [{ t: 'On your way out. ', bold: true }, 'Everyone puts their dot on the line again, and the family can write a reflection card.'],
    [{ t: 'The ballot box. ', bold: true }, 'Yes keeps their anonymous answers for the research. No keeps nothing.']
  ]),
  H2('If a family walks away'),
  ...bullets([
    'During play, after 2.5 minutes without a touch the game asks "Still in Wonderland?" and starts again 20 seconds later.',
    'On the rules, consent, household and entrance screens it starts again after 90 seconds without a touch.',
    'The thank-you screen goes back to the intro by itself after 25 seconds.',
    'A family that walks away has nothing saved. Only Yes at the ballot box saves anything.'
  ]),
  gap(160)
);

// 4 results
children.push(
  H1('4. See and save the results'),
  P('Results are saved inside the web browser on the laptop where people played. Nothing is sent over the internet. You open them from inside the game:'),
  ...steps([
    'On the stand laptop, open the game (1 PLAY THE GAME.html) in the same browser that families used.',
    ['Click ', { t: 'Facilitator', bold: true }, ' at the bottom of the screen.'],
    ['Type the PIN ', { t: '1865', bold: true }, ' and press Enter.'],
    ['Read the summary on screen (described below).'],
    ['Click ', { t: 'Save results file', bold: true }, '. A file named like ', { t: 'wonderland-results-2026-10-24-1730.csv', bold: true }, ' appears in your ', { t: 'Downloads', bold: true }, ' folder.'],
    ['Double-click that file. It opens in Excel, one row per family.'],
    ['Move the file into the ', { t: 'Results', bold: true }, ' folder so you keep every day\'s file together.']
  ]),
  H2('What the panel shows'),
  ...bullets([
    [{ t: 'Passports in the ballot box: ', bold: true }, 'how many families pressed Yes.'],
    [{ t: 'Choices at each station: ', bold: true }, 'a bar for each station showing how many families picked A, B or C, and how many split. A choice picked by more than 70% of families is flagged "tune" once three or more have played. That is the tuning rule in section 7 of the Station Pack.'],
    [{ t: 'The line, by generation: ', bold: true }, 'the average dot for parents, teenagers and grandparents, at the entrance and on the way out.'],
    [{ t: 'CSV: ', bold: true }, 'the full table. Save results file saves it as a file. Copy CSV copies it so you can paste it somewhere.']
  ]),
  H2('Good habits'),
  ...bullets([
    'Save the results file at the end of each day.',
    'Keep using the same browser on the same laptop. Another browser or laptop has its own, separate results.',
    'Do not use a private or incognito window. Nothing is kept there.',
    'Clear this device\'s log deletes every saved passport. It needs two presses. Only use it after saving.',
    'The panel goes back to the intro by itself after 90 seconds without a touch, so visitors cannot read it.'
  ]),
  brk()
);

// 5 columns
children.push(
  H1('5. What the results file contains'),
  P('Each row is one family that pressed Yes at the ballot box. People are labelled P1, P2 (parents or other adults), T1 (teenagers) and G1 (grandparents). Names are never stored.'),
  table(['Column', 'What it means'], [
    ['id, started, finished', 'When the family started and finished, in UTC (the same as UK time in winter, one hour behind in summer).'],
    ['n_parents, n_teens, n_grandparents', 'How many of each played.'],
    ['s1 to s10', 'The choice the family committed to at each station: A, B or C.'],
    ['split1 to split10', '1 if the private votes disagreed at that station, 0 if they agreed. Blank for a single player.'],
    ['votes1 to votes10', 'Who voted what, for example "P1:A P2:B T1:C G1:A".'],
    ['card1 to card10', 'The chance card drawn, if any: missed or paid (station 2), caveat or fine (3), fraud or genuine (5), clone or real (6), overturned, upheld, approved or declined (7), bad, flat or good (10).'],
    ['ran_out', 'One digit per station: 1 where a split family ran out of their 90 seconds to agree.'],
    ['archetype', 'The household type shown in the hall: rabbit, caterpillar, queen, cheshire, gryphon or alice.'],
    ['money, time, privacy, trust, fair', 'How many of each currency the family finished with. Everyone starts with 10.'],
    ['calibrated', 'How many calibrated choices (code AI-C) the family stamped, out of the 7 stations that offer one.'],
    ['entry, exit', 'Each person\'s dot on the line at the entrance and on the way out. 0 is "AI will help my family\'s finances", 100 is "AI worries me".'],
    ['entry_parent_mean to exit_grandparent_mean', 'The average dot for each generation, at the entrance and on the way out.'],
    ['reflection', 'What the family wrote on the reflection card, if anything (up to 300 characters).']
  ], [3300, 6338], { zebra: true }),
  gap(200)
);

// 6 how it works
children.push(
  H1('6. How the game works'),
  H2('At each station'),
  ...steps([
    [{ t: 'Private vote. ', bold: true }, 'The screen is passed round. Each person picks A, B or C in secret. At some stations one person also sees a private card, for example the late-fee schedule at station 2.'],
    [{ t: 'Reveal and negotiate. ', bold: true }, 'The votes are shown together. If they differ, the family has 90 seconds to agree. If time runs out, the station\'s lead decides (or the majority, if the lead is not playing).'],
    [{ t: 'Commit. ', bold: true }, 'The agreed choice is stamped in the Wonderland Passport. A red punch marks a station where the votes split.']
  ]),
  H2('The five currencies'),
  P('Every family starts with 10 of each. Every choice at every station costs at least one currency, so there is no free lunch in Wonderland.'),
  table(['Currency', 'Token', 'What it stands for'], G.currencies.map(c => [[{ t: c.name, bold: true }], c.token, c.note]), [1800, 1900, 5938], { zebra: true }),
  H2('Chance cards'),
  P('Some choices draw a card from a small deck, with the odds printed as plain fractions such as "1 in 4 of these cards say...". The family picks a card and it turns over. Chance cards sit on station 2 (A), 3 (A), 5 (A), 6 (A), 7 (B and C) and 10 (A and B).'),
  H2('Special moments'),
  ...bullets([
    'Station 2: a 60-second sand timer. When the sand runs out, option A sells out.',
    'Station 3: one paragraph of the chatbot\'s answer is printed in fading ink and disappears.',
    'Station 5: option B puts the family on hold with music for 40 seconds.',
    'Station 6: two voicemails that can be played aloud. One of them is a voice clone.',
    'Station 10: the robo-adviser\'s small print is mirror-reversed until the family holds it up to the glass.',
    'Read-aloud cards: the fee card and the FOMO card (station 2) and the inflation card (station 10).'
  ]),
  H2('The Looking-Glass Hall'),
  ...bullets([
    [{ t: 'The dial: ', bold: true }, 'the share of the 7 stations that offered a calibrated option (use the machine, but add a check or a human) where the family took it.'],
    [{ t: 'Household type: ', bold: true }, 'one of six, worked out from the codes printed next to each choice (table below).'],
    [{ t: 'Where your family split: ', bold: true }, 'how many stations split, and which generations disagreed most.'],
    [{ t: 'What ten decisions cost you: ', bold: true }, 'each currency against the starting 10.'],
    [{ t: 'Your household\'s profile: ', bold: true }, 'five readings (AI orientation, risk appetite, privacy stance, decision style, orientation) from the same codes.']
  ]),
  H2('Household types'),
  table(['Household', 'Built from these codes'], [
    ['The White Rabbit Household', 'AI-E (embracing AI) and D-S (speed)'],
    ['The Caterpillar Household', 'D-D (deliberation) and AI-C (calibrated)'],
    ['The Queen of Hearts Household', 'AI-V (AI-averse) and R-A (risk-averse)'],
    ['The Cheshire Cat Household', 'O-I (self-optimising), R-R (risk-taking) and P-G (data-guarding)'],
    ['The Gryphon Household', 'O-F (fairness-minded)'],
    ['The Alice Household', 'No single type stands out: balanced']
  ], [3600, 6038], { zebra: true }),
  gap(80),
  P([{ t: 'The rule: ', bold: true }, 'the game counts the codes on the ten stamped choices. For each type it divides each of its codes by how many stations offer that code, and averages them. The highest average wins. If the winner matches fewer than two choices, or the top two are within 0.04 of each other, the family is the Alice Household.']),
  P([{ t: 'All the codes: ', bold: true }, 'AI-E Embracing, AI-C Calibrated, AI-V Averse; R-R Risk-taking, R-A Risk-averse; P-O Data-open, P-G Data-guarding; D-S Speed, D-D Deliberation; O-I Self-optimising, O-F Fairness-minded.']),
  gap(200)
);

// 7 station pack
children.push(
  H1('7. How it follows the Station Pack'),
  ...bullets([
    'Every cost in the Station Pack\'s tables (each choice, each currency) and every code is copied exactly. Appendix A lists them all.',
    'Chance-card odds, the lead role at each station, the 60-second sand timer, the 40-second hold music, the five currencies and tokens, the six household types and the 70% tuning rule all follow the pack.',
    'Stations run in the pack\'s order, with stations 4 to 6 in the middle of the journey.',
    'An automatic check reads the pack\'s tables directly and compares them with the game: 342 checks, all passing.'
  ]),
  H2('What changed to fit a screen'),
  ...bullets([
    'Private votes happen by passing the screen round, instead of secret cards.',
    'The line at the entrance and exit is a slider each person drags, instead of sticky dots.',
    'Chips, the passport, the sand timer and the chance decks are drawn on screen and counted for you.',
    'The ballot box is a Yes or No at the end, and the results are saved on the laptop.'
  ]),
  H1('8. Research and privacy'),
  ...bullets([
    'Before play, the consent screen lists what goes in the ballot box and what never does.',
    'Nothing is saved unless the family presses Yes at the very end. No, walking away, or pressing R saves nothing.',
    'No names or contact details are stored. People appear as Parent 1, Teenager and so on. The reflection card asks families not to write names.',
    'Results stay inside the browser on the laptop running the game. Nothing is sent over the internet.'
  ]),
  H1('9. How it was tested'),
  table(['Check', 'What it covers', 'Result'], [
    ['Playthroughs', 'Full games for 1, 4 and 12 players, keyboard-only play, every timer, double taps, the ballot box, saving the results file, the PIN box and the pop-ups.', '106 of 106 pass'],
    ['Every station', 'All 40 paths through the stations and chance cards, household types and wording.', '374 of 374 pass'],
    ['Station Pack', 'Costs, codes, odds, leads and timings read straight from the md file.', '342 of 342 pass'],
    ['Layout', '25 screens at six sizes, from a small phone to a 1920 by 1080 kiosk: nothing cut off, overlapping or scrolling sideways.', '150 of 150 pass'],
    ['Locked-down hosting', 'Runs inside restricted web frames, with saving blocked and allowed.', '30 of 30 pass'],
    ['Saving results', 'Several families in a row, closing and reopening the browser, 1 to 12 players, running out of time, double taps, walking away, No, awkward reflection text, blocked storage, web link versus offline file, the 500-family limit.', '69 of 69 pass']
  ], [2000, 5838, 1800], { zebra: true }),
  gap(80),
  P([{ t: 'Balance: ', bold: true }, 'across all 30 choices the average expected change is about half a chip lost, which fits the pack\'s rule that every choice costs something. With random choices, all six household types come up (Alice about 41%, Cheshire Cat 20%, Gryphon 11%, Caterpillar 10%, Queen of Hearts 9%, White Rabbit 8%).']),
  P([{ t: 'Not tested: ', bold: true }, 'Safari and Firefox, the stand\'s real touchscreen and speakers. Do one full practice run on the festival laptop before the day.']),
  brk()
);

// 10 files
children.push(
  H1('10. The work behind it'),
  P('Everything the game is made from is in the folder "3 The work behind it". The game file is built by joining three of these files together.'),
  table(['File', 'What it holds'], [
    [[{ t: 'stations.js', bold: true }], 'All ten stations: scenes, choices, costs, codes, chance cards and debriefs. Also the currencies, the household types and the rule that picks the type.'],
    [[{ t: 'shell.html', bold: true }], 'The game itself: every screen, the look (colours, fonts, layout), the synthwave backdrop, sounds, timers, keyboard controls, saving and the results panel.'],
    [[{ t: 'fonts.css.html', bold: true }], 'The two typefaces, Russo One and Press Start 2P, built in so the game works offline. Both are free under the SIL Open Font License.'],
    [[{ t: 'build.py', bold: true }], 'Joins the three files above into "1 PLAY THE GAME.html".'],
    [[{ t: 'Financial_Wonderland_Station_Pack.md', bold: true }], 'The Station Pack the game follows.'],
    [[{ t: 'tests', bold: true }], 'The automatic checks from section 9. Optional: they need Node.js and Playwright.'],
    [[{ t: 'test results', bold: true }], 'The full output of the final test run, every check listed.'],
    [[{ t: 'earlier versions', bold: true }], 'Playable copies of the four earlier designs. They save nothing to the real results.'],
    [[{ t: 'development scripts', bold: true }], 'The smaller scripts used along the way, listed in its README.'],
    [[{ t: 'document scripts', bold: true }], 'The scripts that produced this guide and the working out.'],
    [[{ t: 'fonts', bold: true }], 'The licences for the two typefaces.']
  ], [3300, 6338], { zebra: true }),
  H2('Changing common things'),
  P('Open the file in Notepad or VS Code, use Find (Ctrl + F) to locate the text, change it, save, then rebuild (below).'),
  table(['To change', 'Where'], [
    ['The facilitator PIN', 'shell.html: find  const FAC_PIN="1865";  and change the number inside the quote marks.'],
    ['Wording at a station', 'stations.js: find the sentence and edit it. Keep the quote marks around it.'],
    ['A cost or a code', 'stations.js: each choice has a line like  d: { money: -2, time: 2, privacy: -1, trust: 0, fair: 0 }  and a  tags  list.'],
    ['Timings (in seconds)', 'shell.html: the line starting  const TALK=90, IDLE_WARN=150  (talk time, idle warning, resets).']
  ], [2600, 7038], { zebra: true }),
  H2('Rebuilding the game file'),
  ...steps([
    ['Open ', { t: 'Anaconda Prompt', bold: true }, ' from the Start menu (Python comes with Anaconda).'],
    ['Type  cd /d "  then the full path of the folder "3 The work behind it", then  "  and press Enter. Tip: drag the folder into the window to paste its path.'],
    ['Type  python build.py  and press Enter. It rewrites "1 PLAY THE GAME.html" with your changes.'],
    'Open the game and check your change.'
  ]),
  H2('Running the tests (optional)'),
  ...steps([
    'Install Node.js from nodejs.org.',
    'Open a terminal in the "tests" folder and run  npm install playwright  then  npx playwright install chromium .',
    'Run  node conform.js  (Station Pack check),  node check.js  (balance),  node sweep.js  (every station),  node suite.js  (playthroughs) and  node audit.js  (layouts).'
  ]),
  H2('Putting it online (optional)'),
  P('To give people a link that works without any account, rename "1 PLAY THE GAME.html" to "index.html" and upload it to any web host, such as GitHub Pages or your university web space. Each visitor\'s results stay on their own device, so collect research data on your stand laptop.'),
  H2('If something goes wrong'),
  table(['Problem', 'Fix'], [
    ['The file opens in Notepad or another program', 'Right-click it, choose Open with, then Chrome or Edge.'],
    ['No sound', 'Press start first, check the Sound button says "Sound on", and check the laptop volume.'],
    ['The results panel says 0 passports', 'You are in a different browser or on a different laptop from the one families used, in a private window, or the browser data was cleared.'],
    ['No Full screen button', 'That browser does not allow it there. Press F11 instead.'],
    ['Forgot the PIN', 'It is 1865, unless you changed it in shell.html.']
  ], [3300, 6338], { zebra: true }),
  brk()
);

// appendix
children.push(H1('Appendix A. The ten stations'));
children.push(P('Costs are the change to each currency when the family commits to that choice. Blank means no change. Codes are printed next to each choice in the game.'));
G.stations.forEach((s, si) => {
  children.push(H2(`Station ${s.n}. ${s.title}`));
  children.push(P([{ t: 'Theme: ', bold: true }, s.theme], { after: 40 }));
  children.push(P([{ t: "Lead: ", bold: true }, s.leadLabel], { after: 100 }));
  children.push(table(['Choice', 'Money', 'Time', 'Privacy', 'Trust', 'Fairness', 'Codes'],
    s.choices.map(c => [[[{ t: c.k + '. ', bold: true }, c.label]], ...CUR.map(k => fmt(c.d[k] || 0)), c.tags.join(', ')]),
    [3238, 920, 920, 920, 920, 920, 1800], { zebra: true, headSize: 16, tight: true, align: [undefined, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER], alignHead: [undefined, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER] }));
  const notes = [];
  if (s.timer) notes.push(`A ${s.timer}-second sand timer runs. When it runs out, option A sells out.`);
  s.choices.forEach(c => {
    if (c.chance) notes.push(`${c.chance.kind} on ${c.k}: ${c.chance.cards.map(x => `${x.n} in ${c.chance.cards.reduce((a, y) => a + y.n, 0)} "${x.face}" (${Object.keys(x.d).length ? Object.entries(x.d).map(([k, v]) => ({ money: 'Money', time: 'Time', privacy: 'Privacy', trust: 'Trust', fair: 'Fairness' }[k] + ' ' + fmt(v))).join(', ') : 'no change'})`).join('; ')}.`);
    if (c.hold) notes.push(`${c.k} puts the family on hold with music for ${c.hold} seconds.`);
  });
  if (notes.length) children.push(...bullets(notes));
  children.push(P([{ t: 'Debrief: ', bold: true }, { t: s.debrief, italics: true }], { after: 160 }));
});

const doc = new Document({
  creator: 'Alex Whelan',
  title: 'Down the AI Rabbit Hole: how it works',
  description: 'Guide to running the game, reading the results and the work behind it',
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
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Down the AI Rabbit Hole  ·  Made by Alex Whelan  ·  page ', font: FONT, size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GREY })] })] }) },
    children
  }]
});

Packer.toBuffer(doc).then(b => { fs.writeFileSync(OUT, b); console.log('wrote', OUT, b.length); });
