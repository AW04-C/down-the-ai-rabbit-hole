const fs = require("fs");
const { CURRENCIES, STATIONS, ARCHETYPES, TAG_MAX } = require("../stations.js");
const MD = fs.readFileSync(process.argv[2] || require("path").join(__dirname, "..", "Financial_Wonderland_Station_Pack.md"), "utf8");
const COLS = ["money", "time", "privacy", "trust", "fair"];
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log("  FAIL  " + msg); } else if (process.env.VERBOSE) console.log("  PASS  " + msg); };

function baseOf(cell) {
  const c = cell.trim().replace(/−/g, "-").replace(/\*/g, "");
  if (c.startsWith("🎴") || c.startsWith("(see card)")) return 0;
  const m = c.match(/^([+-]?\d+)/);
  return m ? parseInt(m[1], 10) : NaN;
}

console.log("1. Currency deltas and tags, read straight from the md tables");
const sections = MD.split(/^### Station /m).slice(1);
ok(sections.length === 10, `md has 10 stations (found ${sections.length})`);
sections.forEach((sec, si) => {
  const n = parseInt(sec, 10);
  const st = STATIONS[si];
  ok(st && st.n === n, `station ${n} present in game`);
  const rows = sec.split("\n").filter(l => /^\|\s*\*\*[ABC]\./.test(l));
  ok(rows.length === 3, `station ${n}: md table has 3 choices`);
  rows.forEach((row, ci) => {
    const cells = row.split("|").slice(1, -1);
    const k = cells[0].match(/\*\*([ABC])\./)[1];
    const ch = st.choices.find(c => c.k === k);
    COLS.forEach((col, j) => {
      const want = baseOf(cells[j + 1]);
      ok(ch.d[col] === want, `S${n}${k} ${col}: md ${want}, game ${ch.d[col]}  [md cell: ${cells[j + 1].trim().slice(0, 50)}]`);
    });
    const mdTags = cells[6].split(",").map(t => t.trim());
    ok(JSON.stringify(mdTags) === JSON.stringify(ch.tags), `S${n}${k} tags: md ${mdTags}, game ${ch.tags}`);
  });
});

console.log("2. Chance cards (odds and outcomes as written in the md)");
const expect = [
  ["S2A", "draw: 1 in 3 chance of a missed payment, −1 extra", [[1 / 3, { money: -1 }], [2 / 3, {}]]],
  ["S3A", "50% the vanished paragraph was the important caveat → −3; 50% fine → 0", [[1 / 2, { money: -3 }], [1 / 2, {}]]],
  ["S5A", "1 in 4 cards say it was actually fraud → −3; otherwise 0", [[1 / 4, { money: -3 }], [3 / 4, {}]]],
  ["S6A", "50% clone → −3; 50% real → +1 Trust", [[1 / 2, { money: -3 }], [1 / 2, { trust: 1 }]]],
  ["S7B", "50% overturned → +1 Money, +2 Fairness; 50% upheld → 0", [[1 / 2, { money: 1, fair: 2 }], [1 / 2, {}]]],
  ["S7C", "50% approved → +1", [[1 / 2, { money: 1 }], [1 / 2, {}]]],
  ["S10A", "market card: −2 / 0 / +2 in equal thirds", [[1 / 3, { money: -2 }], [1 / 3, {}], [1 / 3, { money: 2 }]]],
  ["S10B", "market card: −1 / 0 / +2", [[1 / 3, { money: -1 }], [1 / 3, {}], [1 / 3, { money: 2 }]]]
];
expect.forEach(([id, quote, outs]) => {
  const n = parseInt(id.slice(1), 10), k = id.slice(-1);
  const ch = STATIONS[n - 1].choices.find(c => c.k === k);
  ok(!!ch.chance, `${id} has a chance card ("${quote}")`);
  if (!ch.chance) return;
  const size = ch.chance.cards.reduce((s, c) => s + c.n, 0);
  outs.forEach(([p, d]) => {
    const hit = ch.chance.cards.find(c => JSON.stringify(c.d) === JSON.stringify(d));
    ok(hit && Math.abs(hit.n / size - p) < 1e-9, `${id} outcome ${JSON.stringify(d)} at ${p.toFixed(3)} (deck ${hit ? hit.n : 0} of ${size})`);
  });
  ok(ch.chance.cards.length === outs.length, `${id} has exactly ${outs.length} outcomes`);
});
const allChance = STATIONS.flatMap(s => s.choices.filter(c => c.chance).map(c => "S" + s.n + c.k));
ok(allChance.length === expect.length, `no extra chance cards beyond the md (${allChance.join(" ")})`);

console.log("3. Every choice costs at least one currency (md §1 design rule)");
STATIONS.forEach(s => s.choices.forEach(c => {
  const worst = Math.min(...COLS.map(k => c.d[k]), ...(c.chance ? c.chance.cards.flatMap(x => COLS.map(k => (c.d[k] || 0) + (x.d[k] || 0))) : []));
  ok(worst < 0, `S${s.n}${c.k} can cost something`);
}));

console.log("4. Lead roles (md 'Lead role' lines)");
const leadMd = sections.map(sec => (sec.match(/\*\*Lead role:\*\*([^\n]*)/) || [, ""])[1].toLowerCase().split(/[(;]/)[0]);
STATIONS.forEach((s, i) => {
  const md = leadMd[i];
  const want = md.includes("whole family") ? [] :
    ["teenager", "grandparent", "parent"].filter(r => new RegExp("\\b" + r + "\\b").test(md))
      .map(r => r === "teenager" ? "teen" : r);
  ok(JSON.stringify([...want].sort()) === JSON.stringify([...s.lead].sort()), `S${s.n} lead: md "${md.trim().slice(0, 60)}" -> game ${JSON.stringify(s.lead)}`);
});

console.log("5. Station facts named in the md");
const facts = [
  [1, ["47", "trusted partners", "No queues! No forms! I know you already!"]],
  [2, ["60-second", "£W80", "Only 2 left!", "4 easy payments of £W20", "late-fee schedule", "FOMO card"]],
  [3, ["Can we get help with university costs for our teenager?", "heat-fading ink", "what's your source?", "one hourglass and saves three gold chips"]],
  [4, ["same train ticket", "£W12", "£W18", "£W24", "It's always tea-time, and it's always a different price!"]],
  [5, ["genuine", "92%", "tomorrow morning", "de-banked by friction"]],
  [6, ["£W100", "voice clone", "Contrariwise!", "family safe-word", "calibrated</em> trust"]],
  [7, ["No reason is given", "Sentence first, verdict afterwards!", "human review", "Article 22", "postcode", "proxy discrimination"]],
  [8, ["autopilot", "charity direct debit", "no engagement detected", "on holiday", "10-minute approval ritual", "human-in-the-loop"]],
  [9, ["30% off", "Garden Petal", "thorny", "7 years", "actuarial fairness versus solidarity"]],
  [10, ["robo-adviser", "mirror-reversed", "Projections are not guarantees. Capital at risk.", "inflation card", "20-year horizons"]]
];
facts.forEach(([n, list]) => {
  const blob = JSON.stringify(STATIONS[n - 1]).replace(/&ldquo;|&rdquo;/g, "").replace(/\\"/g, '"');
  list.forEach(f => ok(blob.toLowerCase().includes(f.toLowerCase().replace(/[“”]/g, "")), `S${n} mentions "${f}"`));
});

console.log("6. Currencies, archetypes and timings");
ok(JSON.stringify(CURRENCIES.map(c => c.name)) === JSON.stringify(["Money", "Time", "Privacy", "Trust", "Fairness"]), "currencies in md order");
ok(JSON.stringify(CURRENCIES.map(c => c.token)) === JSON.stringify(["Gold chip", "Sand chip", "Silver key", "Blue chip", "Green chip"]), "tokens as in md");
ok(STATIONS[1].timer === 60, "S2 sand timer is 60 seconds");
ok(STATIONS[4].choices[1].hold === 40, "S5 helpline hold music is 40 seconds");
ok(ARCHETYPES.length === 6, "six household archetypes");
const mdArch = ["White Rabbit", "Caterpillar", "Queen of Hearts", "Cheshire Cat", "Gryphon", "Alice"];
mdArch.forEach(a => ok(ARCHETYPES.some(x => x.name.includes(a)), `archetype ${a}`));
ok(JSON.stringify(ARCHETYPES.find(a => a.k === "rabbit").tags) === JSON.stringify(["AI-E", "D-S"]), "White Rabbit = AI-E + D-S");
ok(JSON.stringify(ARCHETYPES.find(a => a.k === "caterpillar").tags) === JSON.stringify(["D-D", "AI-C"]), "Caterpillar = D-D + AI-C");
ok(JSON.stringify(ARCHETYPES.find(a => a.k === "queen").tags) === JSON.stringify(["AI-V", "R-A"]), "Queen = AI-V + R-A");
ok(JSON.stringify(ARCHETYPES.find(a => a.k === "cheshire").tags) === JSON.stringify(["O-I", "R-R", "P-G"]), "Cheshire = O-I + R-R + P-G");
ok(JSON.stringify(ARCHETYPES.find(a => a.k === "gryphon").tags) === JSON.stringify(["O-F"]), "Gryphon = O-F");
const order = STATIONS.map(s => s.n).join(",");
ok(order === "1,2,3,4,5,6,7,8,9,10" && [4, 5, 6].every(n => n > 1 && n < 10), "stations 4 to 6 sit mid-journey (md §7)");

console.log(`\n${checks - fails} of ${checks} checks pass${fails ? `, ${fails} FAIL` : ""}`);
process.exit(fails ? 1 : 0);
