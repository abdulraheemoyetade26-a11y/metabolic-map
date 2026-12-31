// Shapes of the reaction lines and their labels. The website and the build tools use this same file.
(function (out) {
  const toward = (p, q, r) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * r / d, p[1] + (q[1] - p[1]) * r / d]; };
  const quad = (a, b, c, t) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i]);
  function measure(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L[L.length - 1] }; }
  function at(s, d) { const { P, L } = s; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  function trim(P, a, b) { const s = measure(P); if (s.len < a + b + 4) return s; const o = [at(s, a).slice(0, 2)]; P.forEach((p, i) => { if (s.L[i] > a && s.L[i] < s.len - b) o.push(p); }); o.push(at(s, s.len - b).slice(0, 2)); return measure(o); }
  function bend(a, b, k) { if (!k) return [a, b]; const c = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * k * 2, (a[1] + b[1]) / 2 + (b[0] - a[0]) * k * 2], P = []; for (let i = 0; i <= 18; i++) P.push(quad(a, c, b, i / 18)); return P; }
  function round(Q, r) { const P = [Q[0]]; for (let i = 1; i < Q.length - 1; i++) { const [p, q, s] = [Q[i - 1], Q[i], Q[i + 1]], k = Math.min(r, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, Math.hypot(s[0] - q[0], s[1] - q[1]) / 2), u = toward(q, p, k), v = toward(q, s, k); for (let j = 0; j <= 7; j++) P.push(quad(u, q, v, j / 7)); } P.push(Q[Q.length - 1]); return P; }
  // The first stroke is the main line. The others join it (second substrate) or leave it (second product).
  function strokes(e, N) {
    if (!e.from) return []; const a = N[e.from], b = N[e.to], A = [a.x, a.y], B = [b.x, b.y]; let P;
    if (e.arc) { const c = [0, 650], t0 = Math.atan2(A[1] - c[1], A[0] - c[0]); let t1 = Math.atan2(B[1] - c[1], B[0] - c[0]); if (t1 < t0) t1 += Math.PI * 2; const r = Math.hypot(A[0] - c[0], A[1] - c[1]); P = []; for (let i = 0; i <= 12; i++) { const t = t0 + (t1 - t0) * i / 12; P.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } }
    else if (e.via) P = round([A, e.via, B], 60); else P = bend(A, B, e.b);
    const main = trim(P, 14, 17), S = [main];
    for (const k of e.inn) { const n = N[k], m = at(main, main.len * .62), q = at(main, main.len * .3), J = [n.x, n.y], Q = []; const c = e.arc ? [n.x, m[1] - 30] : [q[0], q[1]]; for (let i = 0; i <= 12; i++) Q.push(quad(J, c, [m[0], m[1]], i / 12)); const s = trim(Q, 14, 0); s.join = 1; S.push(s); }
    for (const k of e.out) { const n = N[k], m = at(main, main.len * .35), q = at(main, main.len * .68), J = [n.x, n.y], Q = []; for (let i = 0; i <= 12; i++) Q.push(quad([m[0], m[1]], [q[0], q[1]], J, i / 12)); S.push(trim(Q, 0, 17)); }
    return S;
  }
  const NICE = { NAD: 'NAD⁺', NADP: 'NADP⁺', H2O: 'H₂O', H2O2: 'H₂O₂', CO2: 'CO₂', HCO3: 'HCO₃⁻', O2: 'O₂', NH3: 'NH₃', FADH2: 'FADH₂', CoQH2: 'CoQH₂', glu: 'glutamate', akg: 'α-KG', gln: 'glutamine', accoa: 'acetyl-CoA', bh4: 'BH₄', bh2: 'BH₂', sam: 'SAM', sah: 'SAH', thf: 'THF', mthf: 'methylene-THF', methf: 'methyl-THF', fthf: 'formyl-THF', dhf: 'DHF', asp: 'aspartate', fum: 'fumarate', suc: 'succinate', ppix: 'protoporphyrin', palmcoa: 'acyl-CoA', olcoa: 'acyl-CoA', ffa: 'fatty acid', r1p: 'ribose 1-P', dcsam: 'decarboxylated SAM', mta: 'MTA', pap: 'PAP', malcoa: 'malonyl-CoA', pc: 'lecithin', hcy: 'homocysteine', met: 'methionine', gsh: 'GSH', drug: 'drug', kb2: 'α-ketobutyrate', no: 'NO', dit: 'diiodotyrosine' };
  let mols = {};
  const nice = x => { const m = x.match(/^(\d+) (.+)$/), k = m ? m[2] : x, t = NICE[k] || (mols[k] ? mols[k].label.length > 3 && !/^[A-Zα-ω0-9]{2}/.test(mols[k].label) ? mols[k].label[0].toLowerCase() + mols[k].label.slice(1) : mols[k].label : k); return m ? m[1] + ' ' + t : t; };
  function side(e) { if (!e.c) return ''; const [l, r] = e.c.split('>').map(t => t.split(' + ').map(x => x.trim()).filter(Boolean).map(nice).join(' + ')); return l && r ? l + ' → ' + r : l ? 'adds ' + l : r ? 'releases ' + r : ''; }
  // The label of a reaction: the enzyme, then one or two short lines of side substrates.
  function lines(e) { const s = side(e), o = [e.lab]; if (!s) return o; if (s.length <= 25) o.push(s); else { const p = s.split(' → '); if (p.length === 2 && Math.max(p[0].length, p[1].length + 2) <= 27) o.push(p[0], '→ ' + p[1]); else if (p.length === 1 && s.length < 31) o.push(s); } return o; }
  Object.assign(out, { measure, at, trim, round, strokes, side, lines, nice, use: m => mols = m });
})(typeof module === 'object' ? module.exports : (window.GEO = {}));
