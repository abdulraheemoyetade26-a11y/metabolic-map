// Turns the short records in data/ into full records. It holds no biochemistry.
const DATA = { zones: [], nodes: [], rx: [], mols: {}, zoneById: {}, nodeById: {}, rxById: {} };
const COMP = {
  c: 'Cytosol', m: 'Mitochondrion', b: 'Blood', e: 'Endoplasmic reticulum', p: 'Peroxisome', l: 'Lysosome', u: 'Gut lumen',
  x: 'Thyroid colloid', v: 'Storage vesicle', s: 'Skin', liv: 'Liver', mus: 'Muscle'
};
// zone(id, name, options, nodes, reactions). A node is "molecule@compartment#copy column row".
function zone(id, name, o, nodes, reactions) {
  const z = { id, name, ...o, nodes: [], rx: [] }; DATA.zones.push(z); DATA.zoneById[id] = z;
  for (const s of nodes.split(';')) {
    const p = s.trim().split(/\s+/); if (!p[0]) continue;
    const key = p[0], m = key.match(/^([^@#]+)(?:@([a-z]+))?(?:#(\d+))?$/), px = p[1][0] === '#';
    const [x, y] = px ? p[1].slice(1).split(',').map(Number) : [p[1] * 270, p[2] * 108];
    const n = { id: id + ':' + key, key, mol: m[1], comp: m[2] || o.comp, zone: id, x, y };
    n.state = n.mol + '@' + n.comp; z.nodes.push(n); DATA.nodes.push(n); DATA.nodeById[n.id] = n;
  }
  for (const [rid, eq, lab, r] of reactions) {
    const [L, R] = eq.split('>').map(t => t.split('+').map(x => x.trim()).filter(Boolean)), at = k => id + ':' + k;
    const e = { id: rid, zone: id, lab: r.lab || lab, name: r.f || lab, ...r, from: r.solo ? null : at(L[0]), to: r.solo ? null : at(R[0]), inn: r.solo ? [] : L.slice(1).map(at), out: r.solo ? [] : R.slice(1).map(at) };
    e.at = r.at || o.at; e.own = !!r.at; z.rx.push(e); DATA.rx.push(e); DATA.rxById[rid] = e;
  }
}
// Molecules: id | label on the map | name in ChEBI (or - for a mixture) | other names | note
function molecules(text) {
  for (const l of text.trim().split('\n')) { if (!l.trim() || l[0] === '/') continue; const [id, label, chebi, syn, note] = l.split('|').map(s => (s || '').trim()); if (DATA.mols[id]) throw Error('Two molecules with the id ' + id); DATA.mols[id] = { id, label, chebi, syn, note }; }
}
// A copy of a reaction ("same") takes the facts of its first record.
function finish() {
  for (const e of DATA.rx) if (e.same) { const m = DATA.rxById[e.same]; for (const k in m) if (!(k in e) || (k === 'at' && !e.own)) if (!['b', 'arc', 'via', 'cx'].includes(k)) e[k] = m[k]; e.master = m.id; if (e.name === e.lab && m.name) e.name = m.name; } else e.master = e.id;
  return DATA;
}
// Side substrates and products, for example "2 ATP + H2O > 2 ADP".
function sides(c) { return (c || '>').split('>').map(t => t.split(' + ').map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(\d+) (.+)$/); return m ? [+m[1], m[2]] : [1, x]; })); }
