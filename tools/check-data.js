// Checks the data before you publish. Run: node tools/check-data.js
// It stops with an error if a link is broken, a label is too long, a record is double, or the atoms do not balance.
const D = require('./load.js')(), vm = require('vm'), fs = require('fs'), path = require('path');
const bad = [], say = (t, x) => bad.push(t + ': ' + x);
const src = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), get = (names, files) => { const c = vm.createContext({ console }); return vm.runInContext(files.map(src).join('\n') + `;({${names}})`, c); };
const { GROUPS, STATES, TISSUES, BLOCKS, LINKS, BRIDGES, JOURNEYS, VITAMINS, COFACTOR, SOURCES, LAYOUT, FAMILIES } = get('GROUPS,STATES,TISSUES,BLOCKS,LINKS,BRIDGES,JOURNEYS,VITAMINS,COFACTOR,SOURCES,LAYOUT,FAMILIES', ['data/core.js', 'data/body.js', 'data/blocks.js', 'data/routes.js', 'data/cofactors.js', 'data/sources.js', 'data/layout.js', 'data/look.js']);
const { cofactorsOf, sides } = get('cofactorsOf,sides', ['data/core.js', 'data/cofactors.js']), GEO = require('../src/geometry.js'); GEO.use(D.mols);
const rx = i => D.rxById[i], states = new Set(D.nodes.map(n => n.state)), mols = new Set(D.nodes.map(n => n.mol));

// 1. Records and links
const once = (L, t) => { const s = new Set(); for (const i of L) { if (s.has(i)) say('Two records with one id, ' + t, i); s.add(i); } };
once(D.rx.map(e => e.id), 'reaction'); once(D.nodes.map(n => n.id), 'molecule on the map');
for (const n of D.nodes) { if (!D.mols[n.mol]) say('No molecule record', n.id); if (!LAYOUT.nodes[n.id]) say('No position, run tools/build-layout.js', n.id); }
for (const m of Object.keys(D.mols)) if (!mols.has(m)) console.log('Note: this molecule is not on the map:', m);
const used = new Set();
for (const e of D.rx) {
  if (e.same && !rx(e.same)) say('Copy of an unknown reaction', e.id); if (!LAYOUT.rx[e.id]) say('No label position, run tools/build-layout.js', e.id);
  for (const k of [e.from, e.to, ...e.inn, ...e.out]) if (k) { used.add(k); if (!D.nodeById[k]) say('Unknown molecule in ' + e.id, k); }
  if (!e.same) { if (!e.one) say('No summary', e.id); if (!e.ne && !e.multi && !e.t && !e.g && !e.absent && !e.cx) say('No enzyme gene', e.id); }
  for (const t of GEO.lines(e)) if ([...t].length > 28) say('Label too long', e.id + ' ' + t); if ([...e.lab].length > 24) say('Label longer than 24', e.id);
  for (const c of cofactorsOf(e)) if (!COFACTOR[c]) say('Unknown cofactor in ' + e.id, c);
}
for (const n of D.nodes) { if (!used.has(n.id)) say('Molecule has no reaction', n.id); if ([...D.mols[n.mol].label].length > 24) say('Label longer than 24', n.mol); }
for (const z of D.zones) if (!FAMILIES[z.fam]) say('Unknown family', z.id);

// 2. The other data files point to real records
const mol = (k, t) => { const [m, c] = k.split('@'); if (c ? !states.has(k) : !mols.has(m)) say('Unknown molecule in ' + t, k); };
for (const g in GROUPS) for (const i of GROUPS[g].split(' ')) if (!rx(i)) say('Unknown reaction in group ' + g, i);
for (const t of TISSUES) { for (const g of t.has.split(' ')) if (!GROUPS[g]) say('Unknown group', t.id + ' ' + g); const has = new Set(t.has.split(' ')); for (const [s] of STATES) if (s) { if (!t[s] || !t[s][2]) { say('No text', t.id + ' ' + s); continue; } const [u, d] = t[s].slice(0, 2).map(x => x.split(' ').filter(Boolean)); for (const g of [...u, ...d]) if (!has.has(g.replace('-', ''))) say('The tissue does not have this group', [t.id, s, g]); for (const g of u) if (d.includes(g)) say('A group is faster and slower', [t.id, s, g]); } }
for (const b of BLOCKS) { b.rx.forEach(i => rx(i) || say('Unknown reaction in block ' + b.name, i)); [...b.up, ...b.down].forEach(k => mol(k, 'block ' + b.name)); if (!b.note) say('No text', b.name); }
for (const l of LINKS) for (const z of [l.a, l.b]) if (!D.zoneById[z] || !D.zoneById[z].nodes.some(n => n.mol === l.mol.split('@')[0])) say('Broken link', JSON.stringify(l));
for (const b of BRIDGES) { mol(b.a, 'bridge'); mol(b.b, 'bridge'); }
for (const j of JOURNEYS) for (const s of j.steps) for (const i of s[2].split(' ')) if (!rx(i)) say('Unknown reaction in journey ' + j.id, i);
for (const v of VITAMINS) if (v.keys.length && !D.rx.some(e => v.keys.some(k => cofactorsOf(e).has(k)))) say('No reaction needs this vitamin', v.name);
for (const m of Object.values(D.mols)) if (m.chebi !== '-' && !SOURCES.molecules[m.id]) say('No ChEBI record, run tools/fetch-sources.py', m.id);

// 3. Enzyme numbers and genes agree with UniProt
for (const e of D.rx) if (!e.same) { const G = (e.g || '').split(' ').filter(Boolean); for (const g of G) if (!SOURCES.genes[g]) say('Gene is not in UniProt', e.id + ' ' + g); if (e.ec && !G.some(g => SOURCES.genes[g] && SOURCES.genes[g][2].includes(e.ec))) say('Enzyme number does not agree with UniProt', e.id + ' ' + e.ec); }

// 4. Vitamin and enzyme pairs that must be correct
const NEED = { pdh: 'tpp lipoate', kgdh: 'tpp lipoate', tkt: 'tpp', bckd: 'tpp', acc: 'biotin', pc: 'biotin', pcc: 'biotin', mccc: 'biotin', alt: 'plp', alas: 'plp', mut: 'b12', ms: 'b12 thf', ddc: 'plp', gpx: 'se', xo: 'mo', cbs: 'plp', p4h: 'ascorbate', ggcx: 'vitk' };
for (const i in NEED) if (rx(i)) for (const c of NEED[i].split(' ')) if (!cofactorsOf(rx(i)).has(c)) say('Missing cofactor ' + c, i);

// 5. Carbon atoms on the two sides
const K = { ATP: 10, ADP: 10, AMP: 10, GTP: 10, GDP: 10, UTP: 9, UDP: 9, UMP: 9, CTP: 9, CMP: 9, NAD: 21, NADH: 21, NADP: 21, NADPH: 21, FAD: 27, FADH2: 27, CoA: 21, CO2: 1, HCO3: 1, CO: 1, H2O: 0, Pi: 0, PPi: 0, O2: 0, H2O2: 0, NH3: 0, 'H⁺': 0, 'Fe²⁺': 0, 'I⁻': 0, 'Cl⁻': 0, 'e⁻': 0, bh4: 9, bh2: 9, inositol: 6, formate: 1, r1p: 5, pap: 10, dcsam: 14, mta: 11, CoQH2: 0, isocaproaldehyde: 6, 'formimino-THF': 20, Glu: 5 };
const C = x => { if (x in K) return K[x]; const f = SOURCES.molecules[x] && SOURCES.molecules[x][1]; if (!f || /R|n/.test(f.replace(/[ZM]n/g, ''))) return NaN; const m = f.match(/C(\d*)(?![a-z])/); return m ? +(m[1] || 1) : 0; };
let ok = 0, why = 0; const open = [];
for (const e of D.rx) {
  if (!e.from) continue; const one = i => [1, D.nodeById[i].mol]; let [l, r] = sides(e.k || e.c); if (!e.k) { l = l.concat([e.from, ...e.inn].map(one)); r = r.concat([e.to, ...e.out].map(one)); }
  const s = a => a.reduce((t, [n, x]) => t + n * C(x), 0), a = s(l), b = s(r); if (e.nb || e.multi) { why++; continue; } if (isNaN(a) || isNaN(b)) { open.push(e.id); continue; } if (a !== b) say('Carbon does not balance', `${e.id} ${a} and ${b}`); else ok++;
}

// 6. Labels do not touch at reading size
const W = [], over = (a, b) => a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1; for (const z of Object.keys(LAYOUT.zones)) W.push(LAYOUT.zones[z].slice(0, 4)); W.forEach((a, i) => W.forEach((b, j) => { if (j > i && over([a[0], a[1], a[0] + a[2], a[1] + a[3]], [b[0], b[1], b[0] + b[2], b[1] + b[3]])) say('Two pathways overlap', i + ' ' + j); }));

// 7. "Trace a route" gives the correct answer for well-known questions
const ctx = vm.createContext({ console }), files = ['data/core.js', ...fs.readdirSync(path.join(__dirname, '../data/pathways')).sort().map(f => 'data/pathways/' + f), 'data/molecules.js', 'data/routes.js']; files.forEach(f => vm.runInContext(src(f), ctx)); vm.runInContext('finish()', ctx); vm.runInContext(src('src/trace.js'), ctx);
const way = (a, b) => vm.runInContext(`TRACE.find('${a}','${b}')`, ctx), ids = p => p.path ? p.path.filter(x => x.e).map(x => x.e.master) : [];
for (const [a, b] of [['accoa', 'glc'], ['palm', 'glc'], ['leu', 'glc'], ['lys', 'glc']]) if (way(a, b).path || !way(a, b).noNet) say('This route must have no net glucose', a + ' ' + b + ' ' + ids(way(a, b)));
for (const [a, b, need] of [['glc', 'palm', 'pfk1 pdh cs cic acly acc fasn'], ['ala', 'glc', 'pc pepck fbpase g6pase'], ['glycerol', 'glc', 'gk fbpase g6pase'], ['lac', 'glc', 'ldh pc g6pase'], ['cholesterol', 'cort', ''], ['accoa', 'chl', 'hmgcr']]) if (mols.has(a) && mols.has(b)) { const p = ids(way(a, b)); for (const i of need.split(' ').filter(Boolean)) if (!p.includes(i)) say('The route does not use ' + i, a + ' to ' + b + ': ' + p.join(' ')); }

console.log(`${D.zones.length} pathways, ${D.rx.filter(e => !e.same).length} different reactions, ${D.nodes.length} molecules on the map, ${BLOCKS.length} blocks.`);
console.log(`Carbon: ${ok} reactions balance. ${why} have a written reason. ${open.length} have a molecule without a fixed formula, so the check cannot count them.`);
if (bad.length) { console.log(bad.length + ' problems:\n' + bad.join('\n')); process.exit(1); } console.log('No problems.');
