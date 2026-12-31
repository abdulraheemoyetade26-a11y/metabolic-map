// "Trace a route": a short route between two molecules. It obeys the direction of each reaction and the membranes.
// It also knows that acetyl-CoA cannot give net glucose in humans, and that fatty acids do not become glycerol.
const TRACE = (() => {
  const COMMON = new Set(['co2', 'nh3', 'h2o', 'h2o2', 'o2', 'coq', 'coqh2', 'thf', 'mthf', 'dhf', 'gsh', 'gssg', 'sam', 'sah', 'pi', 'heat', 'atp', 'adp', 'bh4', 'bh2', 'cytc', 'hco3']);
  const NO_NET = new Set(['suc', 'fum', 'mal', 'oaa', 'scoa', 'asp', 'pyr', 'ppcoa', 'glycerol', 'g3p', 'dhap', 'ser', 'pg3']), BACKBONE = new Set(['glycerol', 'g3p', 'dhap']);
  const ACYL = /^(palmcoa|olcoa|ffa|palm|stcoa|malcoa|accoa)$/, LIPID = /^(tag|dag|mag|lpa|pa|pc|pe|ps|pi_|cl)$/;
  const SIDE = new Set(['fru', 'gal', 'uro', 'ppp', 'lipo']); // the main road is better, if there is one
  const EVEN = new Set(['palm', 'palmcoa', 'palmcar', 'stcoa', 'olcoa', 'ffa', 'enoyl', 'hacoa', 'kacoa', 'malcoa', 'accoa', 'chyl', 'vldl']);
  const place = n => n.mol + '@' + (n.comp === 'e' ? 'c' : n.comp), E = new Map(), put = (a, s) => { if (!E.has(a)) E.set(a, []); E.get(a).push(s); };
  for (const e of DATA.rx) {
    if (!e.from || e.absent || e.zone === 'org') continue; // the cycles between organs repeat other steps
    const N = k => DATA.nodeById[k], L = [e.from, ...e.inn].map(N), R = [e.to, ...e.out].map(N);
    const link = (A, B, rev) => A.forEach((a, i) => B.forEach((b, j) => { if (place(a) !== place(b)) put(place(a), { to: place(b), a, b, e, rev, cost: (i || j ? (a.mol === 'accoa' ? 1 : 1.6) : 1) * (SIDE.has(e.zone) ? 1.8 : 1) }); })); link(L, R, false); if (e.r && !e.id.startsWith('me1')) link(R, L, true); // malic enzyme works in one direction in the cell
  }
  for (const b of BRIDGES) put(b.a.replace('@e', '@c'), { to: b.b.replace('@e', '@c'), note: b.note, cost: .4 });
  const next = (tag, s) => { const m = s.to.split('@')[0], a = s.a && s.a.mol; if (tag !== 'n' && m === 'accoa') return 'n'; if (tag === '' && a && ACYL.test(a) && LIPID.test(m)) return 'f'; if (tag === '' && a && BACKBONE.has(a) && LIPID.test(m)) return 'g'; return tag; };
  function run(from, to, strict) {
    const s0 = EVEN.has(from); // these chains have an even number of carbons, so they do not end as propionyl-CoA
    const S = [...E.keys()].filter(k => k.split('@')[0] === from), best = new Map(), open = []; for (const s of S) { const tag = strict && from === 'accoa' ? 'n' : ''; best.set(s + '|' + tag, 0); open.push({ s, tag, d: 0 }); }
    while (open.length) {
      let i = 0; for (let j = 1; j < open.length; j++) if (open[j].d < open[i].d) i = j; const c = open.splice(i, 1)[0], m = c.s.split('@')[0]; if (m === to && c.p) { const o = []; for (let x = c; x.p; x = x.p) o.unshift(x.step); return o; }
      if (c.p && COMMON.has(m)) continue;
      for (const st of E.get(c.s) || []) { const t = st.to.split('@')[0]; let tag = c.tag; if (strict) { if (s0 && st.e && st.e.id === 'oddend') continue; tag = next(c.tag, st); if (tag === 'n' && c.tag === 'n' && NO_NET.has(t)) continue; if (tag === 'f' && BACKBONE.has(t)) continue; if (tag === 'g' && ACYL.test(t)) continue; } const d = c.d + st.cost, k = st.to + '|' + tag; if (d < (best.get(k) ?? 1e9)) { best.set(k, d); open.push({ s: st.to, tag, d, p: c, step: st }); } }
    }
    return null;
  }
  return { find(from, to) { const path = run(from, to, true); if (path) return { path }; return { path: null, noNet: !!run(from, to, false) }; } };
})();
