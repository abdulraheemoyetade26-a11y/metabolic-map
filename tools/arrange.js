// The plan of the whole map: which zone stands beside which. Rows and columns fill their space, so the zones make a tidy grid.
const PLAN = { row: [
  { col: [{ fam: 'amino', col: [{ row: ['nit', 'urea'] }, { row: ['one', 'serg'] }, { row: ['spec', 'phe'] }] }, { row: ['pur', 'pyr_'] }, { row: ['purd', 'haem', 'iron'] }] },
  { col: [{ row: [{ col: ['gly', 'glyc'] }, { col: [{ row: [{ col: ['ppp', 'fru'] }, { col: ['uro', 'gal'] }] }, 'org'] }] },
    { group: 'mito', col: [{ row: [{ col: ['tca', 'shut'] }, { col: [{ row: ['box', 'ket'] }, 'etc'] }] }, { row: ['aaf', 'bcaa'] }] }] },
  { col: [{ row: ['fas', 'chol', { col: ['tag', 'perox'] }] }, { row: ['lipo', 'pl'] }, { row: ['eico', 'ster'] }, { row: ['cat', 'trp'] }, { row: ['detox', 'gshz'] }, { row: ['vitd', { col: ['vita', 'vitk'] }] }] }
] };
const GAP = 56, PAD = 40, HEAD = 92, FOOT = 34, SHELL = 110;
module.exports = function (D, Z, W, SIZE) {
  const G = require('../src/geometry.js'), out = { w: 0, h: 0, zones: {}, nodes: {}, rx: {}, groups: {} };
  const kids = b => b.row || b.col;
  function size(b) {
    if (typeof b === 'string') { const r = Z[b], t = W(D.zoneById[b].name, 700) * 30; return { id: b, w: Math.max(r.B[2] - r.B[0], t) + PAD * 2, h: r.B[3] - r.B[1] + HEAD + FOOT }; }
    const K = kids(b).map(size), s = b.group ? SHELL : 0, g = GAP * (K.length - 1), sum = k => K.reduce((t, x) => t + x[k], 0), max = k => Math.max(...K.map(x => x[k]));
    return { b, K, s, w: (b.row ? sum('w') + g : max('w')) + s * 2, h: (b.row ? max('h') : sum('h') + g) + s * 2 };
  }
  function put(o, x, y, w, h) {
    if (o.id) { const r = Z[o.id]; out.zones[o.id] = [x, y, w, h].map(Math.round); const cw = r.B[2] - r.B[0], ch = r.B[3] - r.B[1]; r.dx = Math.round(x + (w - cw) / 2 - r.B[0]); r.dy = Math.round(y + HEAD + (h - HEAD - FOOT - ch) / 2 - r.B[1]); return; }
    if (o.b.group) out.groups[o.b.group] = [x, y, w, h].map(Math.round);
    x += o.s; y += o.s; w -= o.s * 2; h -= o.s * 2; const row = !!o.b.row, g = GAP * (o.K.length - 1), free = (row ? w : h) - g, need = o.K.reduce((t, k) => t + (row ? k.w : k.h), 0);
    for (const k of o.K) { const q = (row ? k.w : k.h) * free / need; if (row) { put(k, x, y, q, h); x += q + GAP; } else { put(k, x, y, w, q); y += q + GAP; } }
  }
  const all = size(PLAN); put(all, 0, 0, all.w, all.h); out.w = Math.round(all.w); out.h = Math.round(all.h);
  for (const z of D.zones) {
    const r = Z[z.id]; if (!out.zones[z.id]) throw Error('Zone ' + z.id + ' has no place in tools/arrange.js');
    out.zones[z.id].push(r.dx, r.dy);
    for (const n of r.N) out.nodes[n.id] = [Math.round(n.x + r.dx), Math.round(n.y + r.dy)];
    for (const it of r.items) if (it.n) out.nodes[it.n.id].push(...it.p.v); else out.rx[it.e.id] = [it.p.v[0] + r.dx, it.p.v[1] + r.dy, it.p.v[2]];
    // Compartment patches: a soft shape behind molecules that are not in the main compartment of the zone.
    const by = {}; for (const it of r.items) if (it.n && it.n.comp !== z.comp && !z.nopatch) (by[it.n.comp] = by[it.n.comp] || []).push(it);
    out.zones[z.id].push(Object.entries(by).map(([c, L]) => [c, L.map(it => { const b = it.p.box; return [Math.min(b[0], it.n.x - 15) - 12 + r.dx, Math.min(b[1], it.n.y - 15) - 10 + r.dy, Math.max(b[2], it.n.x + 15) + 12 + r.dx, Math.max(b[3], it.n.y + 15) + 10 + r.dy].map(Math.round); })]));
  }
  return out;
};
