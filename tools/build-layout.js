// Finds a clear position for every label, places the zones on the map, and writes data/layout.js.
// Run it after you add or move a molecule:  node tools/build-layout.js
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const G = require('../src/geometry.js');
const D = require('./load.js')(), root = path.join(__dirname, '..');
G.use(D.mols);
const SIZE = { node: 17, enzyme: 14.5, side: 13 };

async function widths(list) {
  const b = await chromium.launch(), p = await b.newPage(), f = w => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, `assets/atkinson-latin-${w}.woff2`)).toString('base64');
  const out = await p.evaluate(async ([list, a, c]) => {
    for (const [w, u] of [[400, a], [700, c]]) { const f = new FontFace('AH', `url(${u})`, { weight: w }); await f.load(); document.fonts.add(f); }
    const g = document.createElement('canvas').getContext('2d'); return list.map(([s, w]) => { g.font = `${w} 100px AH, sans-serif`; return g.measureText(s).width / 100; });
  }, [list, f(400), f(700)]);
  await b.close(); return out;
}
// Repeatable random numbers, so the same data always gives the same map.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const over = (a, b, m) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + m) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + m);

function place(z, W, sy) {
  const N = z.nodes.map(n => ({ ...n, y: n.y * sy })), at = Object.fromEntries(N.map(n => [n.id, n]));
  const E = z.rx.map(e => ({ e, S: G.strokes(e, at) })), items = [];
  const dots = N.map(n => [n.x - 15, n.y - 15, n.x + 15, n.y + 15]);
  for (const { e } of E) if (e.cx) dots.push([e.cx[1] - 46, e.cx[2] - 62, e.cx[1] + 46, e.cx[2] + 62]);
  const pts = []; for (const { S } of E) for (const s of S) { const n = Math.ceil(s.len / 7); for (let i = 0; i <= n; i++) { const p = G.at(s, s.len * i / n); pts.push([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3]); } }
  for (const n of N) {
    const w = W(D.mols[n.mol].label, 700) * SIZE.node, h = SIZE.node, c = [];
    const add = (dx, dy, al, cost) => { const x = n.x + dx, y = n.y + dy, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; c.push({ box: [l, y - h * .5, l + w, y + h * .5], v: [Math.round(dx), Math.round(dy), al], cost }); };
    add(21, 0, 'left', 0); add(-21, 0, 'right', 2); add(0, -27, 'center', 4); add(0, 28, 'center', 5); add(17, -19, 'left', 6); add(17, 20, 'left', 6); add(-17, -19, 'right', 7); add(-17, 20, 'right', 7); add(-32, 0, 'right', 4); add(32, 0, 'left', 4); add(10, 31, 'left', 8); add(10, -31, 'left', 8); add(-10, 31, 'right', 8); add(-10, -31, 'right', 8); add(0, -34, 'left', 9); add(0, 36, 'left', 9); add(0, -34, 'right', 9); add(0, 36, 'right', 9);
    items.push({ k: 'n', n, c });
  }
  for (const { e, S } of E) {
    const L = G.lines(e), w = Math.max(...L.map((s, i) => W(s, 400) * (i ? SIZE.side : SIZE.enzyme))), h = SIZE.enzyme + (L.length - 1) * 15.5, c = [];
    if (e.lp) { const [x, y, al] = e.lp, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; c.push({ box: [l, y - 7, l + w, y - 7 + h], v: [x, y, al], cost: 0 }); items.push({ k: 'e', e, c }); continue; }
    if (e.cx) { for (const dy of [74 + h / 2, 92 + h / 2, 110 + h / 2]) for (const dx of [0, -30, 30]) c.push({ box: [e.cx[1] + dx - w / 2, e.cx[2] + dy - h / 2, e.cx[1] + dx + w / 2, e.cx[2] + dy + h / 2], v: [e.cx[1] + dx, e.cx[2] + dy - h / 2 + 7, 'center'], cost: dy / 50 + Math.abs(dx) / 20 }); items.push({ k: 'e', e, c }); continue; }
    const s = S[0];
    for (const t of [.5, .4, .6, .3, .7, .22, .78]) {
      const p = G.at(s, s.len * t), v = Math.abs(Math.sin(p[2])), pre = Math.abs(t - .5) * 12;
      const put = (dx, dy, al, cost) => { const x = p[0] + dx, y = p[1] + dy, l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; c.push({ box: [l, y - h / 2, l + w, y + h / 2], v: [Math.round(x), Math.round(y - h / 2 + SIZE.enzyme / 2), al], cost: cost + pre }); };
      put(13, 0, 'left', v > .5 ? 0 : 9); put(-13, 0, 'right', v > .5 ? 2 : 10); put(0, -h / 2 - 10, 'center', v > .5 ? 14 : 1); put(0, h / 2 + 11, 'center', v > .5 ? 14 : 2);
      put(0, -h / 2 - 22, 'center', 8); put(0, h / 2 + 23, 'center', 9); put(26, 0, 'left', 5); put(-26, 0, 'right', 6);
      if (e.arc || !D.zoneById[z.id].special) for (const d of [40, 58, 80]) { put(0, d + h / 2, 'center', 10 + d / 6); put(0, -d - h / 2, 'center', 10 + d / 6); put(d, 0, 'left', 10 + d / 6); put(-d, 0, 'right', 10 + d / 6); }
      put(18, -h / 2, 'left', 6); put(18, h / 2, 'left', 6); put(-18, -h / 2, 'right', 7); put(-18, h / 2, 'right', 7);
    }
    items.push({ k: 'e', e, c });
  }
  // Fixed cost: a label on a line or on a molecule. Then change labels one at a time until no pair collides.
  for (const it of items) for (const c of it.c) { let o = 0; for (const p of pts) o += over(c.box, p, 3) > 0 ? 1 : 0; for (const d of dots) o += over(c.box, d, 2) > 0 ? 6 : 0; c.hard = o; c.fix = c.cost + o * 40; }
  const pair = (a, b) => over(a.box, b.box, 5) > 0 ? 300 + over(a.box, b.box, 5) * .3 : 0;
  const cost = (it, c) => { let s = c.fix; for (const o of items) if (o !== it) s += pair(c, o.p); return s; };
  let best = null;
  for (let run = 0; run < 6; run++) {
    for (const it of items) it.p = run ? it.c[Math.floor(rnd() * it.c.length)] : it.c.reduce((a, b) => a.fix <= b.fix ? a : b);
    for (let T = 120, i = 0; i < 90; i++, T *= .93) for (const it of items) { const c = it.c[Math.floor(rnd() * it.c.length)], d = cost(it, c) - cost(it, it.p); if (d < 0 || rnd() < Math.exp(-d / T)) it.p = c; }
    for (let i = 0; i < 6; i++) for (const it of items) { let m = cost(it, it.p); for (const c of it.c) { const q = cost(it, c); if (q < m) { m = q; it.p = c; } } }
    let bad = 0, total = 0; for (const it of items) { bad += it.p.hard; total += it.p.fix; for (const o of items) if (o !== it && pair(it.p, o.p)) bad += 3; }
    if (!best || bad < best.bad || (bad === best.bad && total < best.total)) best = { bad, total, P: items.map(i => i.p) };
  }
  items.forEach((it, i) => it.p = best.P[i]);
  const B = [1e9, 1e9, -1e9, -1e9], grow = b => { B[0] = Math.min(B[0], b[0]); B[1] = Math.min(B[1], b[1]); B[2] = Math.max(B[2], b[2]); B[3] = Math.max(B[3], b[3]); };
  items.forEach(i => grow(i.p.box)); dots.forEach(grow); pts.forEach(grow);
  const why = items.filter(it => it.p.hard || items.some(o => o !== it && pair(it.p, o.p))).map(it => it.n ? it.n.key : it.e.id);
  if (process.env.WHY) for (const it of items) if (it.p.hard) console.log(it.n ? it.n.key : it.e.id, it.c.map(c => c.v.join(',') + ' hard ' + c.hard + ' pairs ' + items.filter(o => o !== it && pair(c, o.p)).map(o => o.n ? o.n.key : o.e.id)).join('\n   '));
  return { items, N, B, bad: best.bad, why, sy };
}

(async () => {
  const want = []; for (const m of Object.values(D.mols)) want.push([m.label, 700]); for (const e of D.rx) for (const s of G.lines(e)) want.push([s, 400]); for (const z of D.zones) want.push([z.name, 700]);
  const got = await widths(want), map = new Map(want.map((w, i) => [w.join('|'), got[i]])), W = (s, w) => map.get(s + '|' + w);
  const Z = {}; let bad = 0; const only = process.argv[2];
  for (const z of D.zones) {
    if (only && !only.split(',').includes(z.id)) continue;
    let r; for (const sy of z.special || z.rx.some(e => e.arc) ? [1] : [1, 1.12, 1.25]) { r = place(z, W, sy); if (!r.bad) break; }
    Z[z.id] = r; bad += r.bad; const w = r.B[2] - r.B[0], h = r.B[3] - r.B[1];
    console.log(z.id.padEnd(7), `${Math.round(w)} x ${Math.round(h)}`.padEnd(14), 'stretch', r.sy, r.bad ? 'COLLISIONS ' + r.bad + ' ' + r.why.join(' ') : 'clear');
  }
  if (only) return;
  const out = require('./arrange.js')(D, Z, W, SIZE);
  fs.writeFileSync(path.join(root, 'data/layout.js'), '// Written by tools/build-layout.js. Do not edit it by hand.\nconst LAYOUT = ' + JSON.stringify(out) + ';\n');
  console.log(bad ? 'Some labels collide.' : 'No label collides.', 'World', out.w, 'x', out.h);
  if (bad) process.exitCode = 1;
})();
