const { STATIONS, ARCHETYPES, TAG_MAX, tagCounts } = require("./stations.js");
function arch(picks, thr){
  const counts = tagCounts(picks);
  const scored = ARCHETYPES.filter(a=>a.tags.length).map(a=>({a,score:a.tags.reduce((s,t)=>s+(counts[t]||0)/(TAG_MAX[t]||1),0)/a.tags.length})).sort((x,y)=>y.score-x.score);
  return (scored[0].score-scored[1].score < thr) ? "alice" : scored[0].a.k;
}
const plays=[]; for(let i=0;i<40000;i++) plays.push(STATIONS.map(s=>s.choices[Math.floor(Math.random()*3)].k));
[0.02,0.04,0.06,0.08,0.10,0.12].forEach(thr=>{
  const t={}; ARCHETYPES.forEach(a=>t[a.k]=0);
  plays.forEach(p=>t[arch(p,thr)]++);
  console.log(`thr ${thr.toFixed(2)}  ` + Object.entries(t).map(([k,v])=>`${k.slice(0,5)} ${(v/400).toFixed(1)}%`).join("  "));
});
// deliberate targeting with tie-break on off-target tags
console.log("\ndeliberate targeting (tie-break: fewest off-target tags), thr 0.06");
ARCHETYPES.filter(a=>a.tags.length).forEach(target=>{
  const picks = STATIONS.map(s=>{
    let best=null,bs=-99;
    s.choices.forEach(c=>{
      const on=c.tags.filter(t=>target.tags.includes(t)).length;
      const off=c.tags.filter(t=>!target.tags.includes(t)).length;
      const sc=on*2-off*0.5;
      if(sc>bs){bs=sc;best=c;}
    });
    return best.k;
  });
  console.log(`  ${target.k.padEnd(12)} -> ${arch(picks,0.06)}  (${picks.join("")})`);
});

console.log("\n--- with a minimum-evidence rule: top archetype needs >=2 tagged picks ---");
function arch2(picks, thr, minc){
  const counts = tagCounts(picks);
  const scored = ARCHETYPES.filter(a=>a.tags.length).map(a=>{
    const n = a.tags.reduce((s,t)=>s+(counts[t]||0),0);
    return {a,n,score:a.tags.reduce((s,t)=>s+(counts[t]||0)/(TAG_MAX[t]||1),0)/a.tags.length};
  }).sort((x,y)=>y.score-x.score);
  const top=scored[0], sec=scored[1];
  if (top.n < minc) return "alice";
  if (top.score - sec.score < thr) return "alice";
  return top.a.k;
}
[[0.04,2],[0.05,2],[0.05,3],[0.06,3]].forEach(([thr,minc])=>{
  const t={}; ARCHETYPES.forEach(a=>t[a.k]=0);
  plays.forEach(p=>t[arch2(p,thr,minc)]++);
  console.log(`thr ${thr} min ${minc}  ` + Object.entries(t).map(([k,v])=>`${k.slice(0,5)} ${(v/400).toFixed(1)}%`).join("  "));
});
console.log("\ndeliberate targeting under thr 0.05 / min 2");
ARCHETYPES.filter(a=>a.tags.length).forEach(target=>{
  const picks = STATIONS.map(s=>{let best=null,bs=-99;s.choices.forEach(c=>{const on=c.tags.filter(t=>target.tags.includes(t)).length;const off=c.tags.filter(t=>!target.tags.includes(t)).length;const sc=on*2-off*0.5;if(sc>bs){bs=sc;best=c;}});return best.k;});
  console.log(`  ${target.k.padEnd(12)} -> ${arch2(picks,0.05,2)}  (${picks.join("")})`);
});
