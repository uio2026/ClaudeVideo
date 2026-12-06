// node tools/mapcheck.cjs  (run in galois-video, after tools/tts.py)
// Every proof-map node must light (its owning line ends) before the conclusion starts, except 'theorem',
// which must light inside the conclusion; and each node must light after the nodes it depends on.
const fs = require('fs');
const t = require(process.cwd() + '/build/timeline.json');
const src = fs.readFileSync('web/math.js', 'utf8');
const rows = [...src.matchAll(/\['(\w+)', [\d.]+, [\d.]+, (?:'[^']*'|"[^"]*"), '[^']*', '(\w+)', (?:'([^']*)'|"([^"]*)")\]/g)];
const E = [...src.slice(src.indexOf('const E = ['), src.indexOf('];', src.indexOf('const E = ['))).matchAll(/\['(\w+)', '(\w+)'\]/g)].map(m => [m[1], m[2]]);
const lit = {}; let bad = 0;
for (const m of rows) {
  const [id, scene, phrase] = [m[1], m[2], m[3] || m[4]];
  const sc = t.scenes.find(s => s.id === scene); const ln = sc && sc.lines.find(l => l.en.includes(phrase));
  if (!ln) { console.log('NO LINE', id, phrase); bad++; continue; }
  lit[id] = ln.end;
}
const conc = t.scenes.find(s => s.id === 'conclusion');
for (const [id, tt] of Object.entries(lit)) {
  const ok = id === 'theorem' ? tt > conc.start && tt < conc.end : tt < conc.start;
  if (!ok) { console.log('BAD TIME', id, tt.toFixed(1)); bad++; }
}
for (const [a, b] of E) if (!(lit[a] <= lit[b])) { console.log('ORDER', a, '->', b, lit[a], lit[b]); bad++; }
console.log(Object.keys(lit).length, 'nodes,', E.length, 'edges,', bad ? bad + ' problems' : 'all lit in order');
process.exit(bad ? 1 : 0);
