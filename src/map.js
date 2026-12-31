// Draws the map and handles touch, mouse and keys. It reads the data files and holds no biochemistry.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { at: along, measure } = GEO;
// Large files load only when the map needs them. The single-file version holds them in window.PACK.
const loadData = f => window.PACK ? Promise.resolve(PACK[f]) : fetch(f).then(r => { if (!r.ok) throw Error(f); return r.json(); });
finish(); GEO.use(DATA.mols);

/* Join the data with the saved layout. */
const ZL = LAYOUT.zones, HEADY = 92;
for (const n of DATA.nodes) { const l = LAYOUT.nodes[n.id]; [n.x, n.y] = l; n.lab = l.slice(2); n.m = DATA.mols[n.mol] || { label: n.mol }; n.rx = []; }
for (const z of DATA.zones) { const l = ZL[z.id]; Object.assign(z, { x: l[0], y: l[1], w: l[2], h: l[3], dx: l[4], dy: l[5], patch: l[6], short: SHORT[z.id] || z.name, f: FAMILIES[z.fam] }); }
for (const e of DATA.rx) {
  const z = DATA.zoneById[e.zone], N = {}; for (const n of z.nodes) N[n.id] = { x: n.x - z.dx, y: n.y - z.dy };
  e.z = z; e.S = GEO.strokes(e, N).map(s => ({ ...measure(s.P.map(p => [p[0] + z.dx, p[1] + z.dy])), join: s.join })); e.pos = LAYOUT.rx[e.id]; e.text = GEO.lines(e); e.cof = cofactorsOf(e);
  if (e.cx) e.box = [e.cx[1] + z.dx, e.cx[2] + z.dy];
  for (const k of [e.from, e.to, ...e.inn, ...e.out]) if (k) DATA.nodeById[k].rx.push(e);
  e.mid = e.box || along(e.S[0], e.S[0].len / 2);
}
const COPIES = {}; for (const n of DATA.nodes) (COPIES[n.mol] = COPIES[n.mol] || []).push(n);
for (const n of DATA.nodes) n.twin = COPIES[n.mol].length > 1;
const zoneNode = (zid, key) => { const z = DATA.zoneById[zid], [m, c] = key.split('@'); return z.nodes.find(n => n.key === key) || z.nodes.find(n => n.mol === m && (!c || n.comp === c)) || z.nodes.find(n => n.mol === m); };
for (const l of LINKS) { l.p = zoneNode(l.a, l.mol); l.q = zoneNode(l.b, l.mol); l.s = arcBetween(l.p, l.q); }
function arcBetween(a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = Math.min(.24, 260 / d), c = [(a.x + b.x) / 2 - (b.y - a.y) * k, (a.y + b.y) / 2 + (b.x - a.x) * k], P = []; for (let i = 0; i <= 26; i++) { const t = i / 26; P.push([0, 1].map(j => (1 - t) ** 2 * [a.x, a.y][j] + 2 * t * (1 - t) * c[j] + t * t * [b.x, b.y][j])); } return measure(P); }

/* State of the view */
const cv = $('map'), fx = $('fx'), g0 = cv.getContext('2d', { alpha: false }), g1 = fx.getContext('2d');
let W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, k: .3 }, fly = null, dirty = true, clock = 0, dark = false;
let motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { lit: null, flow: null, absent: null, marks: null, block: null, picked: null, hide: null, arcs: null };
let paint = null; // drawing plan for each zone, made again when the view changes

const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const C = {};
function theme() {
  const t = document.documentElement.dataset.theme; dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  Object.assign(C, dark ? { ink: '#fbeef6', soft: '#d6bfd6', card: '#241129', edge: '#fff', bg: ['#2c0f2c', '#1b1038', '#0d2038'], shell: ['#7a1f45', '#4a1650'], inner: ['#4a1433', '#33123f'] }
    : { ink: '#2a1230', soft: '#604863', card: '#ffffff', edge: '#fff', bg: ['#ffd3de', '#ffe3c9', '#dfd6ff'], shell: ['#ff8a9d', '#ffb27a'], inner: ['#ffd0d6', '#ffe0c4'] });
  for (const f of Object.values(FAMILIES)) { f.line = dark ? mix(f.a, f.b, .75) : f.a; f.line2 = dark ? mix(f.b, '#ffffff', .25) : mix(f.a, f.b, .8); f.text = dark ? f.night : f.ink; f.pale = dark ? [mix(f.a, '#1c0f24', .82), mix(f.b, '#1c0f24', .8)] : ['#ffffff', mix(f.b, '#ffffff', .8)]; f.ball = null; }
  $('look').content = dark ? '#2c0f2c' : '#ffd3de'; paint = null; dirty = true;
}

/* A plan: for each zone, lines with the same style become one path. This keeps a basic phone fast. */
function styleOf(e) {
  const v = view, lit = !v.lit || v.lit.has(e.id), f = v.flow ? v.flow.get(e.id) || 0 : 0, gone = v.absent && v.absent.has(e.id);
  const strong = (v.lit && lit) || f === 1 || f === 'r', sel = v.picked === e.id, stop = v.block && v.block.has(e.master);
  return { a: !lit || gone ? .13 : v.flow ? (f === -1 ? .26 : f ? 1 : .5) : 1, w: sel ? 9 : strong ? 8 : 5, rev: f === 'r', low: f === -1 || e.absent, move: lit && !gone && f !== -1 && !e.absent && !stop, strong, stop };
}
function plan() {
  paint = {};
  for (const z of DATA.zones) {
    const L = {};
    for (const e of z.rx) {
      const s = e.st = styleOf(e); if (!e.S.length) continue;
      const key = [s.a, s.w, s.low].join(), o = L[key] = L[key] || { ...s, p: new Path2D(), h: new Path2D(), far: new Path2D() };
      e.S.forEach((q, i) => {
        q.P.forEach((p, j) => { if (j) { o.p.lineTo(p[0], p[1]); o.far.lineTo(p[0], p[1]); } else { o.p.moveTo(p[0], p[1]); o.far.moveTo(p[0], p[1]); } });
        const r = s.w > 6 ? 16 : 14, both = e.r && !view.flow && !view.lit;
        if (!q.join && !s.rev) tip(o.h, along(q, q.len), 0, r);
        if (s.rev || (both && !i)) tip(o.h, along(q, 0), Math.PI, s.rev ? r : 11);
      });
    }
    paint[z.id] = Object.values(L).sort((a, b) => a.a - b.a);
  }
  for (const n of DATA.nodes) { const E = n.rx; n.a = Math.max(0, ...E.map(e => e.st.a)); if (!E.length) n.a = 1; n.on = E.some(e => e.st.strong); }
}
function tip(p, a, turn, r) { const t = a[2] + turn; p.moveTo(a[0] + r * Math.cos(t), a[1] + r * Math.sin(t)); p.lineTo(a[0] + r * Math.cos(t + 2.5), a[1] + r * Math.sin(t + 2.5)); p.lineTo(a[0] + r * Math.cos(t - 2.5), a[1] + r * Math.sin(t - 2.5)); p.closePath(); }
const refresh = () => { paint = null; dirty = true; };

/* Molecules are small glossy balls. Each family has one picture that is drawn many times. */
function ball(f) {
  if (f.ball) return f.ball; const c = document.createElement('canvas'), s = 96; c.width = s * 2; c.height = s; const g = c.getContext('2d');
  for (const i of [0, 1]) { // 0: usual molecule. 1: a molecule that also is in another zone (it has a ring).
    const x = s / 2 + i * s, y = s / 2; if (i) { g.beginPath(); g.arc(x, y, 41, 0, 7); g.strokeStyle = f.line2; g.lineWidth = 6; g.stroke(); }
    const r = i ? 30 : 36, q = g.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.28, mix(f.b, '#ffffff', .45)); q.addColorStop(.75, f.b); q.addColorStop(1, f.a); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = q; g.fill();
  }
  return f.ball = c;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const seen = (x, y, w, h, B) => x < B[2] && x + w > B[0] && y < B[3] && y + h > B[1];
const FONT = '"Atkinson Hyperlegible",system-ui,sans-serif', wide = new Map();
function width(s, b) { const k = b + s; let w = wide.get(k); if (w === undefined) { g0.font = `${b} 100px ${FONT}`; w = g0.measureText(s).width / 100; wide.set(k, w); } return w; }

/* Labels. At reading size all labels have a clear place from the saved layout.
   When the map is small, the text must be larger than the space, so only labels that stay clear are shown. */
const FULL = .8; let labelCache = {};
function labels(z, k) {
  const q = k >= FULL ? 99 : Math.round(Math.log(k) * 14), key = z.id + q; if (labelCache[key]) return labelCache[key];
  const kk = q === 99 ? 9 : Math.exp((q - .5) / 14), N = Math.max(17, 12.8 / kk), E = Math.max(14.5, 11.6 / kk), S = Math.max(13, 10.8 / kk), full = q === 99, out = [], taken = [];
  const clash = b => taken.some(t => b[0] < t[2] + 4 && b[2] > t[0] - 4 && b[1] < t[3] + 3 && b[3] > t[1] - 3);
  if (!full) for (const n of z.nodes) taken.push([n.x - 13, n.y - 13, n.x + 13, n.y + 13]);
  const pts = []; if (!full) for (const e of z.rx) for (const s of e.S) for (let d = 0; d <= s.len; d += 12) pts.push(along(s, d));
  const cross = b => pts.some(p => p[0] > b[0] - 2 && p[0] < b[2] + 2 && p[1] > b[1] && p[1] < b[3]), inside = b => b[0] > z.x + 6 && b[2] < z.x + z.w - 6 && b[1] > z.y + HEADY - 24 && b[3] < z.y + z.h - 4;
  const box = (x, y, al, w, h) => { const l = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; return [l, y - h * .5, l + w, y + h * .5]; };
  const rank = [...z.nodes].sort((a, b) => b.rx.length + (b.twin ? 2 : 0) - a.rx.length - (a.twin ? 2 : 0));
  if (full || kk > .3) for (const n of rank) {
    const w = width(n.m.label, 700) * N, d = N * .5 + 24, first = [n.lab[0], n.lab[1] * (full ? 1 : Math.max(1, N / 17 * .8)), n.lab[2]];
    for (const [dx, dy, al] of full ? [first] : [first, [24, 0, 'left'], [-24, 0, 'right'], [0, -d, 'center'], [0, d, 'center'], [17, -N * .8, 'left'], [17, N * .8, 'left'], [-17, -N * .8, 'right'], [-17, N * .8, 'right']]) { const b = box(n.x + dx, n.y + dy, al, w, N); if (!full && (clash(b) || cross(b) || !inside(b))) continue; taken.push(b); out.push({ n, b, s: n.m.label, x: n.x + dx, y: n.y + dy, al, size: N, bold: 700 }); break; }
  }
  if (full || kk > .55) for (const e of z.rx) {
    const [x, y, al] = e.pos, w = Math.max(...e.text.map((t, i) => width(t, 400) * (i ? S : E))), h = E + (e.text.length - 1) * S * 1.19, b = box(x, y - E / 2 + h / 2, al, w, h); if (!full && (clash(b) || cross(b) || !inside(b))) continue; taken.push(b);
    e.text.forEach((t, i) => out.push({ e, b, s: t, x, y: y + (i ? E * .5 + S * .55 + (i - 1) * S * 1.19 + S * .12 : 0), al, size: i ? S : E, bold: 400, soft: i, first: !i }));
  }
  return labelCache[key] = out;
}

let drawn = [], plates = [];
function draw() {
  if (!paint) plan(); const g = g0, k = cam.k; drawn = []; plates = [];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
  const bg = g.createLinearGradient(0, 0, W * dpr * .8, H * dpr); C.bg.forEach((c, i) => bg.addColorStop(i / 2, c)); g.fillStyle = bg; g.fillRect(0, 0, W * dpr, H * dpr);
  g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cam.x * k), dpr * (H / 2 - cam.y * k));
  const B = [cam.x - W / 2 / k, cam.y - H / 2 / k, cam.x + W / 2 / k, cam.y + H / 2 / k];
  shell(g, B); const far = 1 - ramp(k, .27, .31), dim = view.lit || view.flow;
  const show = DATA.zones.filter(z => seen(z.x - 20, z.y - 20, z.w + 40, z.h + 40, B));
  for (const z of show) {
    const f = z.f, zoneOn = !dim || z.rx.some(e => e.st.strong), va = far * (zoneOn ? 1 : .32);
    g.globalAlpha = 1; rr(g, z.x, z.y + 7, z.w, z.h, 40); g.fillStyle = dark ? 'rgb(0 0 0/.35)' : 'rgb(70 10 60/.13)'; g.fill();
    const pale = g.createLinearGradient(z.x, z.y, z.x + z.w * .7, z.y + z.h); pale.addColorStop(0, f.pale[0]); pale.addColorStop(1, f.pale[1]); rr(g, z.x, z.y, z.w, z.h, 40); g.fillStyle = pale; g.fill();
    if (va > 0) { const vivid = g.createLinearGradient(z.x, z.y, z.x + z.w * .8, z.y + z.h); vivid.addColorStop(0, f.a); vivid.addColorStop(1, dark ? mix(f.a, f.b, .7) : f.b); g.globalAlpha = va; g.fillStyle = vivid; g.fill(); g.globalAlpha = 1; }
    if (k > .7) { g.globalAlpha = ramp(k, .7, .8); patches(g, z); }
    g.globalAlpha = 1;
    const grad = g.createLinearGradient(z.x, z.y, z.x + z.w, z.y + z.h); grad.addColorStop(0, f.line); grad.addColorStop(1, f.line2); const white = far > .5;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const o of paint[z.id]) {
      g.globalAlpha = o.a * (white ? .55 : 1); g.strokeStyle = white ? '#fff' : grad; g.lineWidth = white ? Math.max(o.w, 1 / k) : o.w; g.setLineDash(o.low ? [5, 11] : k > .3 ? f.dash : []); g.stroke(o.p); g.setLineDash([]);
      if (k > .28) { g.fillStyle = grad; g.fill(o.h); }
    }
    if (z.special) machines(g, z, k, white);
    if (k > .3) for (const e of z.rx) if (e.S.length) { if (e.rl && !e.same) gem(g, e, f, k); if (e.st.stop) cross(g, e); }
    if (k > .16) { const im = ball(f); for (const n of z.nodes) if (seen(n.x - 20, n.y - 20, 40, 40, B)) { g.globalAlpha = n.a < .3 ? .3 : 1; const r = n.on ? 23 : 19, i = n.twin ? 1 : 0; g.drawImage(im, i * 96, 0, 96, 96, n.x - r, n.y - r, r * 2, r * 2); if (view.picked === n.id) { g.beginPath(); g.arc(n.x, n.y, 25, 0, 7); g.strokeStyle = C.ink; g.lineWidth = 5; g.stroke(); } } }
  }
  g.globalAlpha = 1; if (view.arcs) arcs(g, k); if (!dim && !view.arcs && far > 0) joins(g, k, far);
  for (const z of show) { // the text comes last, so that no line goes over it
    const f = z.f, zoneOn = !dim || z.rx.some(e => e.st.strong); title(g, z, k, far, zoneOn);
    if (k > .3) {
      let font = ''; g.textBaseline = 'middle';
      for (const l of labels(z, k)) {
        if (!seen(l.b[0], l.b[1], l.b[2] - l.b[0], l.b[3] - l.b[1], B)) continue;
        const a = l.n ? l.n.a : l.e.st.a; g.globalAlpha = (l.n ? ramp(k, .3, .315) : ramp(k, .55, .6)) * (a < .3 ? .38 : a < .9 ? .75 : 1); let s = l.s;
        if (l.e && view.hide === l.e.master) { if (l.soft) continue; s = '?'; }
        const ft = `${l.bold} ${l.size}px ${FONT}`; if (ft !== font) g.font = font = ft; g.textAlign = l.al; if (view.arcs || (z.special && l.n)) { g.strokeStyle = f.pale[0]; g.lineWidth = 5; g.strokeText(s, l.x, l.y); } g.fillStyle = l.n ? C.ink : l.soft ? C.soft : f.text; g.fillText(s, l.x, l.y); drawn.push(l);
      }
    }
    if (view.marks) for (const n of z.nodes) { const m = view.marks.get(n.id); if (m) badge(g, n, m, k); }
  }
  g.globalAlpha = 1;
}
const trackOf = (g, s) => { g.beginPath(); s.P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); };
function arcs(g, k) { const d = Math.min(1, k * 2); for (const s of view.arcs) { trackOf(g, s); g.strokeStyle = C.card; g.lineWidth = Math.max(11, 6 / k); g.globalAlpha = .7; g.stroke(); g.globalAlpha = 1; g.strokeStyle = C.ink; g.lineWidth = Math.max(4, 2.2 / k); g.setLineDash([14 / d, 10 / d]); g.stroke(); g.setLineDash([]); } }
function joins(g, k, far) { g.lineCap = 'round'; for (const l of LINKS) { trackOf(g, l.s); g.globalAlpha = far * .62; g.strokeStyle = '#fff'; g.lineWidth = 1.5 / k; g.stroke(); for (const n of [l.p, l.q]) { g.beginPath(); g.arc(n.x, n.y, 2.8 / k, 0, 7); g.fillStyle = '#fff'; g.fill(); } } g.globalAlpha = 1; }
function shell(g, B) {
  for (const [x, y, w, h] of Object.values(LAYOUT.groups)) {
    if (!seen(x, y, w, h, B)) continue; const a = g.createLinearGradient(x, y, x + w, y + h); a.addColorStop(0, C.shell[0]); a.addColorStop(1, C.shell[1]); rr(g, x, y, w, h, 170); g.fillStyle = a; g.fill(); g.strokeStyle = dark ? '#ffb3c6' : '#a3143f'; g.lineWidth = 9; g.stroke();
    const i = 34, b = g.createLinearGradient(x, y, x + w, y + h); b.addColorStop(0, C.inner[0]); b.addColorStop(1, C.inner[1]); rr(g, x + i, y + i, w - i * 2, h - i * 2, 140); g.fillStyle = b; g.fill(); g.lineWidth = 6; g.stroke();
    const s = Math.min(50, Math.max(34, 11 / cam.k)); if (s * cam.k > 8) { g.font = `700 ${s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = dark ? '#ffd0dc' : '#861033'; g.fillText('Mitochondrion', x + w / 2, y + 73); }
  }
}
const PATCH = { m: ['#ff8a9d', '#c2185b'], c: ['#8fd3ff', '#1769aa'], b: ['#ff9b9b', '#b71c1c'], e: ['#c9b3ff', '#5e35b1'], l: ['#d7e59a', '#5f7300'], u: ['#ffd08a', '#a85b00'], x: ['#ffb7e3', '#ad1480'], v: ['#ffb7e3', '#ad1480'], s: ['#f3c9a5', '#8a4b16'], liv: ['#e6b38f', '#7a3b12'], mus: ['#ff9b9b', '#a01818'], p: ['#d7e59a', '#5f7300'] };
function patches(g, z) {
  const a0 = g.globalAlpha;
  for (const [c, boxes] of z.patch) { const col = PATCH[c]; for (const b of boxes) { rr(g, b[0], b[1], b[2] - b[0], b[3] - b[1], 24); g.globalAlpha = a0 * (dark ? .3 : .34); g.fillStyle = col[0]; g.fill(); } }
  g.globalAlpha = a0;
}
function title(g, z, k, far, on) {
  const f = z.f; if (far < 1) {
    g.globalAlpha = (1 - far) * (on ? 1 : .45); g.textAlign = 'left'; g.textBaseline = 'middle'; const s = Math.max(28, Math.min(46, 13 / k)), w = width(z.name, 700) * s; g.font = `700 ${s}px ${FONT}`; g.fillStyle = f.text; g.fillText(w < z.w - 60 ? z.name : z.short.replace('\u00ad', ''), z.x + 34, z.y + 44);
    if (k > .42 && z.h > 0) { const t = 'Main place: ' + COMP[z.comp] + (z.patch.length && k > .75 ? '. Tinted: ' + z.patch.map(p => COMP[p[0]]).join(', ') : ''), q = Math.max(14, 11.5 / k); if (width(t, 400) * q < z.w - 60 && q < 24) { g.font = `400 ${q}px ${FONT}`; g.fillStyle = C.soft; g.fillText(t, z.x + 34, z.y + 44 + s * .5 + q * .75); } }
  }
  if (far > 0) {
    let L = z.short.split(' '), s = Math.min(30 / k, z.w * .16, z.h * .26); // the largest size that fits
    const wrap = s => { const o = []; let c = ''; for (const w of z.short.replace('\u00ad', '-\u200b').split(/ |\u200b/)) { const n = c ? c + (c.endsWith('-') ? '' : ' ') + w : w; if (width(n, 700) * s > z.w * .88 && c) { o.push(c); c = w; } else c = n; } o.push(c); return o; };
    let R = z.short.replace('\u00ad', ''); if (width(R, 700) * s <= z.w * .88) L = [R]; else { L = wrap(s); while (s * k > 7 && (L.some(x => width(x, 700) * s > z.w * .9) || L.length * s * 1.08 > z.h * .86)) { s *= .93; L = width(R, 700) * s <= z.w * .88 ? [R] : wrap(s); } }
    if (s * k < 8.5) return; g.font = `700 ${s}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const w = Math.max(...L.map(x => width(x, 700))) * s; plates.push([cx - w / 2 - s * .5, cy - L.length * s * .54 - s * .35, cx + w / 2 + s * .5, cy + L.length * s * .54 + s * .35]); g.globalAlpha = far * (on ? .92 : .4); rr(g, cx - w / 2 - s * .35, cy - L.length * s * .54 - s * .2, w + s * .7, L.length * s * 1.08 + s * .4, s * .45); g.fillStyle = mix(f.a, '#1a0420', .25); g.fill(); g.globalAlpha = far * (on ? 1 : .5); g.fillStyle = '#fff'; L.forEach((t, i) => g.fillText(t, cx, cy + (i - (L.length - 1) / 2) * s * 1.08));
  }
}
function gem(g, e, f) { const m = along(e.S[0], e.S[0].len * .5); g.globalAlpha = Math.max(.25, e.st.a); g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(m[0] + 11 * Math.cos(i * Math.PI / 2), m[1] + 11 * Math.sin(i * Math.PI / 2)); g.closePath(); g.fillStyle = '#ffd23e'; g.fill(); g.strokeStyle = f.line; g.lineWidth = 3.5; g.stroke(); }
function cross(g, e) { const m = e.box || along(e.S[0], e.S[0].len * .5), r = 13; g.globalAlpha = 1; g.beginPath(); g.arc(m[0], m[1], r, 0, 7); g.fillStyle = '#d3122b'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.lineWidth = 3.5; g.beginPath(); g.moveTo(m[0] - 5, m[1] - 5); g.lineTo(m[0] + 5, m[1] + 5); g.moveTo(m[0] + 5, m[1] - 5); g.lineTo(m[0] - 5, m[1] + 5); g.stroke(); }
function badge(g, n, up, k) { const r = Math.max(17, 9 / k), d = up > 0 ? -1 : 1; g.globalAlpha = 1; g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.fillStyle = up > 0 ? '#d3122b' : '#1c5fd0'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .18; g.stroke(); g.beginPath(); g.moveTo(n.x, n.y + d * r * .55); g.lineTo(n.x + r * .5, n.y - d * r * .1); g.lineTo(n.x + r * .18, n.y - d * r * .1); g.lineTo(n.x + r * .18, n.y - d * r * .5); g.lineTo(n.x - r * .18, n.y - d * r * .5); g.lineTo(n.x - r * .18, n.y - d * r * .1); g.lineTo(n.x - r * .5, n.y - d * r * .1); g.closePath(); g.fillStyle = '#fff'; g.fill(); }

/* The electron transport chain sits in a drawn membrane. */
function machines(g, z, k, white) {
  const x0 = z.x + 26, x1 = z.x + z.w - 26, y = 250 + z.dy, a = g.globalAlpha; g.globalAlpha = white ? .5 : 1;
  g.fillStyle = white ? 'rgb(255 255 255/.4)' : dark ? '#5a2a52' : '#ffc9b8'; g.fillRect(x0, y - 27, x1 - x0, 54);
  if (k > .3) { g.beginPath(); for (let x = x0 + 9; x < x1; x += 17) { g.moveTo(x + 6.5, y - 27); g.arc(x, y - 27, 6.5, 0, 7); g.moveTo(x + 6.5, y + 27); g.arc(x, y + 27, 6.5, 0, 7); } g.fillStyle = dark ? '#c77a9b' : '#f0806a'; g.fill(); }
  for (const e of z.rx) if (e.cx) {
    const [x, cy] = e.box, n = e.cx[0], f = z.f; g.globalAlpha = Math.max(.2, e.st.a); const q = g.createLinearGradient(x - 40, cy - 50, x + 40, cy + 50);
    if (n === 'V') {
      q.addColorStop(0, '#ff7d96'); q.addColorStop(1, '#b80f49'); g.fillStyle = q; for (const d of [-27, 0, 27]) { g.beginPath(); g.ellipse(x + d, cy - 92, 18, 30, 0, 0, 7); g.fill(); } g.fillStyle = '#f0a51c'; g.fillRect(x - 6, cy - 72, 12, 46);
      const r = g.createLinearGradient(x - 36, 0, x + 36, 0); r.addColorStop(0, '#5b21c9'); r.addColorStop(.5, '#b87bff'); r.addColorStop(1, '#5b21c9'); rr(g, x - 36, cy - 30, 72, 60, 13); g.fillStyle = r; g.fill();
    } else { const tall = n === 'II' ? 40 : 56, u = n === 'UCP' || n === 'ANT'; q.addColorStop(0, u ? '#ffb84a' : f.b); q.addColorStop(1, u ? '#c25a00' : f.a); rr(g, x - 42, cy - tall, 84, tall * 2, 26); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgb(255 255 255/.75)'; g.lineWidth = 3; g.stroke(); if (k > .2) { g.font = `700 ${n.length > 2 ? 24 : 31}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(n, x, cy); } }
    if (view.picked === e.id) { rr(g, x - 52, cy - (n === 'V' ? 132 : 66), 104, n === 'V' ? 172 : 132, 30); g.strokeStyle = C.ink; g.lineWidth = 6; g.stroke(); } if (e.st.stop) cross(g, e);
  }
  g.globalAlpha = a;
}

/* Moving parts are on a second canvas, so the still map is not drawn again. */
function move() {
  const g = g1, k = cam.k, B = [cam.x - W / 2 / k, cam.y - H / 2 / k, cam.x + W / 2 / k, cam.y + H / 2 / k]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); if (!motion || !paint) return;
  g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cam.x * k), dpr * (H / 2 - cam.y * k)); const far = 1 - ramp(k, .27, .31), dim = view.lit || view.flow;
  if (far > .3 && !dim && !view.arcs) { g.beginPath(); for (const l of LINKS) { const n = 2; for (let i = 0; i < n; i++) { const d = (clock * 60 / k * .5 + i * l.s.len / n) % l.s.len, p = along(l.s, d), r = 3.4 / k; if (plates.some(q => p[0] > q[0] && p[0] < q[2] && p[1] > q[1] && p[1] < q[3])) continue; g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, 7); } } g.globalAlpha = far; g.fillStyle = '#ffe27a'; g.fill(); return; }
  const J = []; let sum = 0;
  if (k > .1) for (const z of DATA.zones) if (seen(z.x, z.y, z.w, z.h, B)) for (const e of z.rx) if (e.st && e.st.move && (e.st.strong || !view.flow) && (k > .3 || e.st.strong)) for (const s of e.S) { const m = s.P[s.P.length >> 1]; if (seen(m[0] - s.len / 2, m[1] - s.len / 2, s.len, s.len, B)) { J.push([e, s]); sum += s.len; } }
  const gap = Math.max(62, sum / (lowPower ? 70 : 170)), byF = {};
  for (const [e, s] of J) { const o = byF[e.z.fam] = byF[e.z.fam] || new Path2D(), n = Math.max(1, Math.round(s.len / gap)), v = e.st.strong ? 95 : 58, r = Math.max(e.st.strong ? 6 : 4.6, 2.3 / k); for (let i = 0; i < n; i++) { let d = (clock * v + i * s.len / n) % s.len; if (e.st.rev) d = s.len - d; const p = along(s, d); o.moveTo(p[0] + r, p[1]); o.arc(p[0], p[1], r, 0, 7); } }
  g.globalAlpha = 1; for (const f in byF) { g.fillStyle = '#fff'; g.fill(byF[f]); g.strokeStyle = FAMILIES[f].line; g.lineWidth = 2.4; g.stroke(byF[f]); }
  if (view.arcs) { g.beginPath(); for (const s of view.arcs) for (let i = 0; i < 4; i++) { const p = along(s, (clock * 90 / Math.min(1, k * 2) + i * s.len / 4) % s.len), r = Math.max(7, 4 / k); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, 7); } g.fillStyle = '#ffd23e'; g.fill(); }
  const z = DATA.zoneById.etc; if (k > .3 && seen(z.x, z.y, z.w, z.h, B)) for (const e of z.rx) if (e.cx && e.st.move) {
    const [x, y] = e.box, n = e.cx[0], dir = { I: 1, III: 1, IV: 1, V: -1, UCP: -1 }[n];
    if (n === 'V') { g.save(); g.beginPath(); g.rect(x - 34, y - 28, 68, 56); g.clip(); g.fillStyle = 'rgb(255 255 255/.85)'; for (let i = -1; i < 5; i++) g.fillRect(x - 34 + i * 17 + clock * 17 % 17, y - 30, 4, 60); g.restore(); }
    if (dir) for (let i = 0; i < 2; i++) { const q = (clock * .45 + i / 2 + x / 700) % 1, py = dir > 0 ? y - 62 + q * 124 : y + 62 - q * 124; g.globalAlpha = Math.min(1, 5 * q, 5 * (1 - q)); g.beginPath(); g.arc(x + 56, py, 9, 0, 7); g.fillStyle = '#ff9d1c'; g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 51, py - 1.5, 10, 3); g.fillRect(x + 54.5, py - 5, 3, 10); }
    g.globalAlpha = 1;
  }
}

/* Camera. The free area is the part that no card covers. */
const isWide = () => W >= 900;
function free() {
  let l = 0, t = isWide() ? 14 : $('now').hidden ? 72 : 134, b = 10, r = isWide() ? 14 : 0; const box = id => { const e = $(id); return !e.hidden && e.getClientRects().length ? e.getBoundingClientRect() : null; };
  if (isWide()) { l = 386; if (box('panel')) r = 404; } else for (const id of ['dock', 'sheet', 'panel', 'trip', 'quiz']) { const q = box(id); if (q) b = Math.max(b, H - q.top + 6); }
  return { x: l, y: t, w: W - l - r, h: Math.max(110, H - t - b) };
}
const kMin = () => { const w = W - (isWide() ? 386 : 0), h = H - (isWide() ? 28 : 150), a = w / LAYOUT.w, b = h / LAYOUT.h; return Math.max(Math.min(a, b) * .96, isWide() ? .06 : .092); };
const clampK = k => Math.max(kMin(), Math.min(2.4, k));
function go(x, y, w, h, snap, top = 1.15) { const f = free(), k = clampK(Math.min(top, f.w / w, f.h / h)), to = { k, x: x - (f.x + f.w / 2 - W / 2) / k, y: y - (f.y + f.h / 2 - H / 2) / k }; if (snap || !motion) { cam = to; fly = null; } else fly = { a: { ...cam }, b: to, t: 0 }; dirty = true; }
const whole = snap => go(isWide() || W > H ? LAYOUT.w / 2 : 3760, LAYOUT.h / 2, isWide() || W > H ? LAYOUT.w : 100, LAYOUT.h * (isWide() ? 1 : 1.12), snap);
const goZone = (id, snap) => { const z = DATA.zoneById[id]; const f = free(), w = Math.min(z.w + 30, f.w / .4), h = Math.min(z.h + 30, f.h / .4); go(z.x - 15 + w / 2, z.y - 15 + h / 2, w, h, snap); }; // on a small screen, start at the corner with the title
function goTo(P, pad = 150, top) { const X = P.map(p => p[0]), Y = P.map(p => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); go((a + b) / 2, (c + d) / 2, Math.max(340, b - a + pad * 2), Math.max(300, d - c + pad * 2), false, top); }
const endOf = (x, y, al, w) => al === 'left' ? [x + w, y] : al === 'right' ? [x - w, y] : [x + w / 2, y];
const rxPoints = ids => DATA.rx.filter(e => ids.has ? ids.has(e.id) : ids.includes(e.id)).flatMap(e => e.box ? [e.box] : [...e.S.flatMap(s => [s.P[0], s.P[s.P.length - 1]]), endOf(...e.pos, width(e.text[0], 400) * 14.5), ...[e.from, e.to].map(k => { const n = DATA.nodeById[k]; return endOf(n.x + n.lab[0], n.y + n.lab[1], n.lab[2], width(n.m.label, 700) * 17); })]);
const toWorld = (x, y) => [(x - W / 2) / cam.k + cam.x, (y - H / 2) / cam.k + cam.y];
function hold() { cam.x = Math.max(-200, Math.min(LAYOUT.w + 200, cam.x)); cam.y = Math.max(-200, Math.min(LAYOUT.h + 200, cam.y)); dirty = true; }
function zoomAt(x, y, m) { const p = toWorld(x, y); cam.k = clampK(cam.k * m); cam.x = p[0] - (x - W / 2) / cam.k; cam.y = p[1] - (y - H / 2) / cam.k; fly = null; hold(); }

const fingers = new Map(); let moved = 0, throwV = null, lastT = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) moved = 0; throwV = null; UI.closeSearch(); });
cv.addEventListener('pointermove', e => {
  const o = fingers.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], other = [...fingers].find(f => f[0] !== e.pointerId);
  if (other) { const q = other[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(n[0] - q[0], n[1] - q[1]); moved = 99; zoomAt((n[0] + q[0]) / 2, (n[1] + q[1]) / 2, d1 / (d0 || 1)); cam.x -= (n[0] - o[0]) / 2 / cam.k; cam.y -= (n[1] - o[1]) / 2 / cam.k; hold(); }
  else { moved += Math.hypot(n[0] - o[0], n[1] - o[1]); if (moved > 6) { cam.x -= (n[0] - o[0]) / cam.k; cam.y -= (n[1] - o[1]) / cam.k; fly = null; const dt = Math.max(1, e.timeStamp - lastT); throwV = [(n[0] - o[0]) / dt, (n[1] - o[1]) / dt]; hold(); } }
  lastT = e.timeStamp; fingers.set(e.pointerId, n);
});
cv.addEventListener('pointerup', e => { const one = fingers.size === 1; fingers.delete(e.pointerId); if (one && moved <= 6) tap(e.clientX, e.clientY); if (e.timeStamp - lastT > 60 || !one || !motion) throwV = null; });
cv.addEventListener('pointercancel', e => fingers.delete(e.pointerId));
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0016)); }, { passive: false });
cv.addEventListener('keydown', e => { const s = 70 / cam.k, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { cam.x += m[0]; cam.y += m[1]; hold(); e.preventDefault(); } if (e.key === '+' || e.key === '=') zoomAt(W / 2, H / 2, 1.25); if (e.key === '-') zoomAt(W / 2, H / 2, .8); });
function hit(sx, sy) {
  const [x, y] = toWorld(sx, sy), R = 24 / cam.k; let best = null, bd = 1e9; const add = (o, d) => { if (d < bd) { bd = d; best = o; } }, z = DATA.zones.find(z => x > z.x && x < z.x + z.w && y > z.y && y < z.y + z.h); if (!z) return null;
  for (const n of z.nodes) { const d = Math.hypot(n.x - x, n.y - y); if (d < Math.max(20, R)) add(n, d * .6); }
  for (const e of z.rx) { if (e.box && Math.abs(x - e.box[0]) < 48 && Math.abs(y - e.box[1]) < 66) add(e, 5); for (const s of e.S) for (let d = 0; d <= s.len; d += 9) { const p = along(s, d), q = Math.hypot(p[0] - x, p[1] - y); if (q < R) add(e, q + 2); } }
  for (const l of drawn) if (x > l.b[0] - 5 && x < l.b[2] + 5 && y > l.b[1] - 5 && y < l.b[3] + 5) add(l.n || l.e, 1);
  return best;
}
function tap(x, y) {
  if (cam.k < .34) { const p = toWorld(x, y), z = DATA.zones.find(z => p[0] > z.x && p[0] < z.x + z.w && p[1] > z.y && p[1] < z.y + z.h); if (z) { const f = free(), k = Math.min(f.w / (z.w + 30), f.h / (z.h + 30)); if (k > .5) goZone(z.id); else go(p[0], p[1], f.w / .62, f.h / .62); } else zoomAt(x, y, 1.8); return; }
  const o = hit(x, y); if (o) UI.open(o); else UI.tapEmpty();
}

/* Clock */
let was = 0, slow = 0, lowPower = false, skip = 0;
function frame(t) {
  const raw = t - was, dt = Math.min(.05, raw / 1000 || 0); was = t; requestAnimationFrame(frame); if (!$('stage').hidden || document.hidden) return;
  if (raw > 30 && raw < 400) slow++; else if (slow > 0) slow -= .25; if (slow > 30 && !lowPower) { lowPower = true; if (dpr > 1.5) { dpr = 1.5; size(true); } } // a slow phone gets fewer pixels and fewer dots
  if (motion) clock += dt; const m = dirty || fly;
  if (fly) { fly.t = Math.min(1, fly.t + dt / .95); const e = fly.t < .5 ? 4 * fly.t ** 3 : 1 - (-2 * fly.t + 2) ** 3 / 2, { a, b } = fly, d = Math.hypot(b.x - a.x, b.y - a.y), top = Math.min(a.k, b.k, Math.max(.12, Math.min(W, H) * .8 / (d || 1))), dip = Math.log(Math.min(a.k, b.k) / top); cam.k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e - dip * Math.sin(Math.PI * e)); cam.x = a.x + (b.x - a.x) * e; cam.y = a.y + (b.y - a.y) * e; if (fly.t === 1) { cam = { ...b }; fly = null; } dirty = true; }
  else if (throwV && !fingers.size) { cam.x -= throwV[0] * raw / cam.k; cam.y -= throwV[1] * raw / cam.k; throwV = throwV.map(v => v * .93); if (Math.hypot(...throwV) < .02) throwV = null; hold(); }
  if (dirty) { dirty = false; draw(); }
  if (m || (motion && !(lowPower && (skip ^= 1)))) move();
}
function size(keep) { const first = !W; W = innerWidth; H = innerHeight; if (!keep) dpr = Math.min(lowPower ? 1.5 : 2, devicePixelRatio || 1); cv.width = fx.width = Math.round(W * dpr); cv.height = fx.height = Math.round(H * dpr); if (first) UI.start(); dirty = true; }
