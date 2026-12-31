// Search. It finds other names, course codes and words with a small spelling error.
const SEARCH = (() => {
  const GREEK = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ω: 'omega', Δ: 'delta' };
  const norm = s => String(s).replace(/[αβγδωΔ]/g, c => GREEK[c]).normalize('NFKD').replace(/[\u0300-\u036f⁺⁻+]/g, '').toLowerCase().replace(/ph?osph/g, 'phosph').replace(/hem(?=o|e|$)/g, 'haem').replace(/[^a-z0-9.]+/g, ' ').trim();
  function close(a, b, max) { // spelling distance, with an early stop
    if (Math.abs(a.length - b.length) > max) return false; let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp = null;
    for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (pp && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); m = Math.min(m, c[j]); } if (m > max) return false; pp = p; p = c; }
    return p[b.length] <= max;
  }
  const all = [], add = (type, o, title, sub, keys, text, w = 0) => all.push({ type, o, title, sub, k: [title, ...keys].filter(Boolean).map(norm).filter(Boolean), text: norm(text || ''), w });
  for (const z of DATA.zones) add('zone', z, z.name, 'Pathway', [z.short, z.at, z.id === 'tca' ? 'krebs cycle tca cycle' : z.id === 'box' ? 'beta oxidation' : z.id === 'ppp' ? 'hmp shunt' : z.id === 'etc' ? 'oxidative phosphorylation' : ''], '', -.2);
  for (const v of VITAMINS) add('vitamin', v, v.name === v.full ? v.name : v.name + ', ' + v.full.toLowerCase(), 'Vitamin or mineral', [v.name, v.full, v.form, v.name.replace('Vitamin ', '')], v.low + ' ' + v.food, -.6);
  for (const m of Object.values(DATA.mols)) if (COPIES[m.id]) add('mol', m, m.label, 'Molecule', [...(m.syn || '').split(','), /^CHEBI/.test(m.chebi) || m.chebi === '-' ? '' : m.chebi], m.note);
  for (const e of DATA.rx) if (!e.same) add('rx', e, e.name, 'Reaction in ' + e.z.name, [e.lab, ...(e.g || '').split(' '), e.ec, e.at], [e.one, e.act, e.inh, e.clin, e.ex].join(' '), .1);
  for (const b of BLOCKS) add('block', b, b.name, { defect: 'Enzyme defect', poison: 'Poison', drug: 'Drug' }[b.kind] || b.kind, [], b.note);
  function score(it, q, words) {
    let s = 99;
    it.k.forEach((k, i) => { const p = i ? .5 : 0; if (k === q) s = Math.min(s, p); else if (k.startsWith(q)) s = Math.min(s, 1 + p + k.length / 200); else if ((' ' + k).includes(' ' + q)) s = Math.min(s, 2 + p + k.length / 200); else if (q.length > 2 && k.includes(q)) s = Math.min(s, 3 + p); else if (words.length > 1 && words.every(w => (' ' + k).includes(' ' + w))) s = Math.min(s, 3.2 + p); });
    if (s > 4 && q.length > 3 && it.text && (' ' + it.text).includes(' ' + q)) s = Math.min(s, 5);
    if (s > 5 && q.length > 3) { const max = q.length > 7 ? 2 : 1; it.k.forEach((k, i) => { if (close(q, k.slice(0, q.length + (k.length > q.length ? 0 : 1)), max) || close(q, k, max)) s = Math.min(s, 6 + (i ? .5 : 0)); else if (words.every(w => k.split(' ').some(x => x.startsWith(w) || (w.length > 3 && close(w, x, w.length > 7 ? 2 : 1))))) s = Math.min(s, 7); }); }
    return s + it.w;
  }
  return { norm, find(text, types, n = 24) { const q = norm(text), words = q.split(' '); if (!q) return []; return all.filter(i => !types || types.includes(i.type)).map(i => [score(i, q, words), i]).filter(x => x[0] < 90).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]); } };
})();
