const { CURRENCIES, STATIONS, ARCHETYPES, TAG_MAX, archetypeFor } = require("../stations.js");
const KEYS = CURRENCIES.map(c => c.k);

function ev(choice) {
  const t = {}; KEYS.forEach(k => t[k] = choice.d[k] || 0);
  if (choice.chance) { const size = choice.chance.cards.reduce((a, c) => a + c.n, 0); choice.chance.cards.forEach(o => KEYS.forEach(k => t[k] += (o.d[k] || 0) * o.n / size)); }
  return t;
}

console.log("=== Expected value per choice (Money Time Privacy Trust Fair | net) ===");
let all = [];
STATIONS.forEach(s => {
  let line = [];
  s.choices.forEach(c => {
    const e = ev(c); const net = KEYS.reduce((a, k) => a + e[k], 0); all.push(net);
    line.push(`${c.k} [${KEYS.map(k => e[k].toFixed(2).padStart(6)).join(" ")}] net ${net.toFixed(2).padStart(6)}`);
  });
  console.log(`S${String(s.n).padStart(2)} ${s.title}`);
  line.forEach(l => console.log("      " + l));
});
const mean = all.reduce((a, b) => a + b, 0) / all.length;
console.log(`\nAcross all ${all.length} choices: mean net EV ${mean.toFixed(3)}  min ${Math.min(...all).toFixed(2)}  max ${Math.max(...all).toFixed(2)}`);

console.log("\n=== Per-station spread of net EV (a station where one option dominates is unbalanced) ===");
STATIONS.forEach(s => {
  const nets = s.choices.map(c => KEYS.reduce((a, k) => a + ev(c)[k], 0));
  const spread = Math.max(...nets) - Math.min(...nets);
  console.log(`S${String(s.n).padStart(2)}  ${nets.map(n => n.toFixed(2).padStart(6)).join("  ")}   spread ${spread.toFixed(2)}${spread >= 3 ? "   <-- one option clearly best/worst" : ""}`);
});

console.log("\n=== Tag availability (stations offering the tag) ===");
Object.entries(TAG_MAX).sort().forEach(([t, n]) => console.log(`  ${t.padEnd(5)} ${n}${n <= 2 ? "   <-- thin: cannot discriminate" : ""}`));

console.log("\n=== Per-currency total swing available ===");
KEYS.forEach(k => {
  let lo = 0, hi = 0;
  STATIONS.forEach(s => { const v = s.choices.map(c => ev(c)[k]); lo += Math.min(...v); hi += Math.max(...v); });
  console.log(`  ${k.padEnd(8)} worst ${(10 + lo).toFixed(1).padStart(6)}   best ${(10 + hi).toFixed(1).padStart(6)}   (start 10)`);
});

console.log("\n=== Archetype reachability ===");
const strategies = {
  "always A": () => "A", "always B": () => "B", "always C": () => "C",
  "random": s => s.choices[Math.floor(Math.random() * 3)].k
};
Object.entries(strategies).forEach(([name, f]) => {
  if (name !== "random") {
    const picks = STATIONS.map(f);
    console.log(`  ${name.padEnd(9)} -> ${archetypeFor(picks).a.name}`);
  }
});
const tally = {}; ARCHETYPES.forEach(a => tally[a.k] = 0);
for (let i = 0; i < 20000; i++) {
  const picks = STATIONS.map(s => s.choices[Math.floor(Math.random() * 3)].k);
  tally[archetypeFor(picks).a.k]++;
}
console.log("  random play (n=20000):");
Object.entries(tally).sort((a, b) => b[1] - a[1]).forEach(([k, v]) =>
  console.log(`    ${k.padEnd(12)} ${(v / 200).toFixed(1)}%${v === 0 ? "   <-- UNREACHABLE" : ""}`));

console.log("\n=== Targeted play: can a family deliberately land each archetype? ===");
ARCHETYPES.filter(a => a.tags.length).forEach(target => {
  const picks = STATIONS.map(s => {
    let best = s.choices[0], bestScore = -1;
    s.choices.forEach(c => {
      const sc = c.tags.filter(t => target.tags.includes(t)).length;
      if (sc > bestScore) { bestScore = sc; best = c; }
    });
    return best.k;
  });
  console.log(`  aiming for ${target.k.padEnd(12)} -> ${archetypeFor(picks).a.k}  (${picks.join("")})`);
});
