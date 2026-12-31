// Panels and tools around the map: details, pathways, body states, journeys, quiz, trace and block.
const store = { get(k) { try { return localStorage.getItem('mm-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('mm-' + k, v); } catch { /* private window */ } } };
const UI = (() => {
  const R = id => DATA.rxById[id], N = id => DATA.nodeById[id], panel = $('panel'), sheet = $('sheet'), found = $('found'), now = $('now');
  const lab = m => (DATA.mols[m] || { label: m }).label, low = m => GEO.nice(m), cap = s => /^[a-z]/.test(s) ? s[0].toUpperCase() + s.slice(1) : s;
  const actions = []; const act = f => ` data-go="${actions.push(f) - 1}"`; // a small table of actions for buttons made from text
  let back = [], tool = null, mode = null, state = { tissue: '', s: '' };
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) actions[b.dataset.go](b); });

  const FALSE_FRIEND = { defect: 'Enzyme defect', poison: 'Poison', drug: 'Drug' };
  const BY = {}; for (const b of BLOCKS) for (const r of b.rx) { const m = R(r) ? R(r).master : r; (BY[m] = BY[m] || []).push(b); }
  const grad = f => `--from:${mix(f.a, '#000000', .16)};--to:${mix(mix(f.a, f.b, .3), '#000000', .1)};--a:${f.line};--b:${f.b}`;
  const HOT = '--from:#8d0e5c;--to:#c4301f;--a:#a3106a;--b:#ff7a4d';
  const PLACE = { v: 'storage vesicle', x: 'thyroid colloid' }, comp = c => PLACE[c] || COMP[c].toLowerCase();

  /* The panel */
  function show(html, style, opt = {}) {
    panel.innerHTML = html; panel.setAttribute('style', style); panel.hidden = false; panel.scrollTop = 0; document.body.classList.add('busy'); dirty = true;
    if (opt.focus) panel.querySelector('h2').focus({ preventScroll: true });
  }
  const top = (h, sub) => `<header><h2 tabindex="-1">${h}</h2>${sub ? `<p>${sub}</p>` : ''}<button class="x" aria-label="Close"${act(close)}>×</button></header><div class="in">`;
  function close() { panel.hidden = true; panel.innerHTML = ''; document.body.classList.toggle('busy', !!mode); view.picked = null; view.arcs = null; if (view.kind === 'pick') { view.lit = null; view.kind = null; } refresh(); }
  function pick(id) { view.picked = id; view.arcs = null; if (view.kind === 'pick') { view.lit = null; view.kind = null; } }
  const chip = (t, f, extra = '') => `<button class="chip"${act(f)}${extra}>${esc(t)}</button>`;
  const item = (t, sub, f, fam) => `<button class="item"${act(f)}${fam ? ` style="--a:${fam.a};--b:${fam.b}"` : ''}>${fam ? '<i class="dot"></i>' : ''}<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;

  /* Reactions */
  function equation(e) {
    const s = sides(e.k || e.c), w = ([n, x]) => (n > 1 ? n + ' ' : '') + low(x); let l = s[0].map(w), r = s[1].map(w);
    if (!e.k && e.from) { const f = N(e.from), t = N(e.to), same = f.mol === t.mol, nm = n => low(n.mol) + (same || (e.t && f.comp !== t.comp) ? ` (${comp(n.comp)})` : ''); l = [f, ...e.inn.map(N)].map(nm).concat(l); r = [t, ...e.out.map(N)].map(nm).concat(r); }
    const tx = `${l.join(' + ')} ${e.r ? '⇌' : '→'} ${r.join(' + ')}`; return cap(tx);
  }
  const ENERGY = ['ATP', 'GTP', 'UTP', 'CTP', 'NADH', 'NADPH', 'FADH2', 'CoQH2'];
  function energy(e) { const [l, r] = sides(e.k || e.c), o = []; for (const x of ENERGY) { const n = r.filter(p => p[1] === x).reduce((a, p) => a + p[0], 0) - l.filter(p => p[1] === x).reduce((a, p) => a + p[0], 0); if (n) o.push((n > 0 ? 'Makes ' : 'Uses ') + Math.abs(n) + ' ' + GEO.nice(x)); } return o.length ? o.join('. ') + '.' : ''; }
  function where(e) { const c = [...new Set([e.from, e.to].filter(Boolean).map(k => N(k).comp))]; return c.length ? c.map(x => cap(comp(x))).join(' and ') : 'Inner mitochondrial membrane'; }
  function vitaminButtons(e) { const o = []; for (const c of e.cof) { const v = VITAMINS.find(v => v.keys.includes(c)); o.push(v ? chip(`${COFACTOR[c]}${COFACTOR[c] === v.name ? '' : ` (${v.name.replace('Vitamin ', 'vitamin ')})`}`, () => openVitamin(v)) : `<span class="plain">${esc(COFACTOR[c] || c)}</span>`); } return o.length ? `<div class="chips">${o.join('')}</div>` : ''; }
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : '';
  function link(u, t) { return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`; }
  function sources(e) {
    const genes = (e.g || '').split(' ').filter(Boolean), P = genes.map(g => [g, SOURCES.genes[g]]).filter(x => x[1]), re = P.map(x => x[1][3][0]).find(Boolean);
    return `<dl>${row('Enzyme no.', e.ec ? link('https://enzyme.expasy.org/EC/' + e.ec, 'EC ' + e.ec) + ' (ENZYME), ' + link('https://www.rhea-db.org/rhea?query=ec:' + e.ec, 'reactions in Rhea') : '')}
      ${row('Human protein', P.map(([g, s]) => link('https://www.uniprot.org/uniprotkb/' + s[0], g)).join(', ') + (P.length ? ' (UniProt)' : ''))}
      ${row('Pathway', re ? link('https://reactome.org/content/detail/' + re, 'Reactome ' + re) : '')}${row('Course atlas', e.at ? esc(e.at) : '')}</dl>
      <p class="fine">${P.length ? 'A computer check compared the gene' + (e.ec ? ' and the enzyme number' : '') + ' with UniProt. ' : ''}The notes on control, disease and exams are a draft. No one has checked them against a textbook yet.</p>`;
  }
  function openRx(e, o = {}) {
    if (e.same && !o.copy) o.copy = e; const m = R(e.master), copies = DATA.rx.filter(x => x.master === m.id), f = e.z.f, nodes = [e.from, ...e.inn, e.to, ...e.out].filter(Boolean), en = energy(m), bl = BY[m.id] || [];
    pick(e.id); if (o.zone !== false) free();
    const tags = [m.rl && '<li class="key">Rate-limiting step</li>', `<li>${m.r ? 'Can go in the two directions' : 'Goes in one direction'}</li>`, m.t && '<li>Transport</li>', m.ne && '<li>No enzyme</li>', m.multi && '<li>Several steps shown as one</li>', m.absent && '<li>Humans do not have this step</li>'].filter(Boolean).join('');
    const html = top(esc(m.name), esc(e.z.name)) + `<p class="eq">${esc(equation(m))}</p><p>${esc(m.one || '')}</p><ul class="tags">${tags}</ul>
      <div class="chips">${[...new Set(nodes)].map(k => chip(N(k).m.label, () => open(N(k), true))).join('')}</div>
      <details${isWide() ? ' open' : ''}><summary>Control, energy and place</summary><div><dl>${row('Switched on', esc(m.act || ''))}${row('Slowed or stopped', esc(m.inh || ''))}${row('Energy', en)}${row('Place', where(e))}</dl>${e.cof.size ? `<h3>Needs</h3>${vitaminButtons(m)}` : ''}${!m.act && !m.inh ? '<p class="fine">This map has no control notes for this step.</p>' : ''}</div></details>
      ${m.clin || m.ex || bl.length ? `<details><summary>Disease, drugs and exams</summary><div>${m.clin ? `<p>${esc(m.clin)}</p>` : ''}${m.ex ? `<p><b>For exams:</b> ${esc(m.ex)}</p>` : ''}${bl.length ? `<div class="chips">${bl.map(b => chip(b.name, () => openBlock(b))).join('')}</div>` : ''}</div></details>` : ''}
      <details><summary>Sources</summary><div>${sources(m)}</div></details>
      ${copies.length > 1 ? `<h3>This step is also in</h3><div class="chips">${copies.filter(c => c.id !== e.id).map(c => chip(c.z.name, () => open(c, true))).join('')}</div>` : ''}
      <div class="row">${bl.length || !e.from ? '' : `<button class="quiet"${act(() => blockAny(m))}>Block this step</button>`}${m.view3d ? `<button class="main"${act(() => view3D(m.view3d))}>See it in 3D</button>` : ''}</div></div>`;
    show(html, grad(f), o); refresh();
  }

  /* Molecules */
  function drawing(id) {
    const s = FLAT && FLAT[id]; if (!s) return ''; const [A, B] = s, X = A.map(a => a[1]), Y = A.map(a => a[2]), x0 = Math.min(...X) - 1, y0 = Math.min(...Y) - .9, w = Math.max(...X) - x0 + 1, h = Math.max(...Y) - y0 + .9, NB = A.map(() => []);
    B.forEach(([i, j]) => { NB[i].push(j); NB[j].push(i); }); const text = A.map((a, i) => a[0] !== 'C' || a[4] || !NB[i].length); let o = '';
    for (const [i, j, n, wd] of B) {
      let [, x1, y1] = A[i], [, x2, y2] = A[j]; const L = Math.hypot(x2 - x1, y2 - y1) || 1, u = (x2 - x1) / L, v = (y2 - y1) / L; if (text[i]) { x1 += u * .38; y1 += v * .38; } if (text[j]) { x2 -= u * .38; y2 -= v * .38; }
      const ln = (d, a = 0) => `<line x1="${(x1 - v * d + u * a).toFixed(2)}" y1="${(y1 + u * d + v * a).toFixed(2)}" x2="${(x2 - v * d - u * a).toFixed(2)}" y2="${(y2 + u * d - v * a).toFixed(2)}"/>`;
      if (wd === 1) o += `<polygon points="${x1.toFixed(2)},${y1.toFixed(2)} ${(x2 - v * .16).toFixed(2)},${(y2 + u * .16).toFixed(2)} ${(x2 + v * .16).toFixed(2)},${(y2 - u * .16).toFixed(2)}"/>`;
      else if (wd === 2) for (let k = 1; k <= 6; k++) { const t = k / 6, c = .16 * t, px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t; o += `<line style="stroke-width:.06" x1="${(px - v * c).toFixed(2)}" y1="${(py + u * c).toFixed(2)}" x2="${(px + v * c).toFixed(2)}" y2="${(py - u * c).toFixed(2)}"/>`; }
      else if (n === 2) { const side = k => { let t = 0; for (const q of [i, j]) for (const z of NB[q]) if (z !== i && z !== j) t += Math.sign((A[z][1] - x1) * -v + (A[z][2] - y1) * u); return t; }, q = side(); o += NB[i].length < 2 || NB[j].length < 2 || !q ? ln(.09) + ln(-.09) : ln(0) + ln(.2 * Math.sign(q), .14); }
      else o += n === 3 ? ln(0) + ln(.17) + ln(-.17) : ln(0);
    }
    const SUB = '₀₁₂₃₄₅₆₇₈₉'; A.forEach(([el, x, y, H, c], i) => { if (!text[i]) return; const left = NB[i].length && NB[i].reduce((t, k) => t + A[k][1] - x, 0) > .3, hh = H ? 'H' + (H > 1 ? SUB[H] : '') : '', ch = c ? (Math.abs(c) > 1 ? ['', '', '²', '³'][Math.abs(c)] : '') + (c > 0 ? '⁺' : '⁻') : '', s = left ? hh + el : el + hh, off = hh ? (left ? -.2 : .2) * (H > 1 ? 1.25 : 1) : 0; o += `<text class="${el}" x="${(x + off).toFixed(2)}" y="${y}">${s}${ch}</text>`; });
    const k = Math.max(w, 7.5), kh = Math.max(h, 5); return `<svg class="draw" viewBox="${(x0 - (k - w) / 2).toFixed(2)} ${(y0 - (kh - h) / 2).toFixed(2)} ${k.toFixed(2)} ${kh.toFixed(2)}" role="img" aria-label="Structure of ${esc(lab(id))}">${o}</svg>`;
  }
  let FLAT = null, SOLID_IDS = null; const getFlat = () => FLAT ? Promise.resolve() : loadData('data/structures/flat.json').then(d => { FLAT = d; }).catch(() => { });
  function formula(s) { return s.replace(/\d+/g, n => [...n].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('')); }
  function openMol(n, o = {}) {
    const m = n.m, copies = COPIES[n.mol], src = SOURCES.molecules[n.mol], f = n.z ? n.z.f : DATA.zoneById[n.zone].f, seenR = new Set(), into = [], out = []; pick(n.id);
    for (const c of copies) for (const e of c.rx) { if (seenR.has(e.master)) continue; seenR.add(e.master); const isIn = [e.from, ...e.inn].includes(c.id); if (e.r) { (isIn ? out : into).push(e); } else (isIn ? out : into).push(e); }
    const places = [...new Set(copies.map(c => c.comp))], rows = L => L.map(e => item(R(e.master).name, e.z.name + (e.r ? ', reversible' : ''), () => open(e, true), e.z.f)).join('');
    if (copies.length > 1) view.arcs = copies.filter(c => c !== n).map(c => arcBetween(n, c));
    const has3 = src && src[1] && DATA.mols[n.mol].chebi !== '-' && !['h2o', 'nh3', 'ca', 'fe3', 'fe2'].includes(n.mol);
    const html = top(esc(m.label), esc(places.map(c => cap(comp(c))).join(', '))) + `<div id="pic">${FLAT ? drawing(n.mol) : ''}</div>
      ${m.note ? `<p>${esc(m.note)}</p>` : ''}${m.syn ? `<p class="fine">Also called: ${esc(m.syn.split(',').join(', '))}</p>` : ''}
      <dl>${row('Formula', src && src[1] ? esc(formula(src[1])) + (src[2] ? ` (charge ${src[2] > 0 ? '+' : '−'}${Math.abs(src[2])})` : '') : '')}${row('Database', src ? link('https://www.ebi.ac.uk/chebi/CHEBI:' + src[0], 'ChEBI ' + src[0]) : 'A mixture or a general name. It has no single structure.')}</dl>
      <div class="row">${has3 ? `<button class="main"${act(() => view3D(n.mol))}>See it in 3D</button>` : ''}<button class="quiet"${act(() => openTrace(n.mol))}>Trace a route</button></div>
      ${into.length ? `<h3>Made or brought in by</h3>${rows(into)}` : ''}${out.length ? `<h3>Used or sent out by</h3>${rows(out)}` : ''}
      ${copies.length > 1 ? `<h3>The same molecule on this map</h3><p class="fine">The dashed lines show these places. It is one molecule. The map repeats it to keep the lines apart.</p><div class="chips">${copies.filter(c => c !== n).map(c => chip(DATA.zoneById[c.zone].name + (c.comp !== n.comp ? `, ${comp(c.comp)}` : ''), () => open(c, true))).join('')}</div>` : ''}</div>`;
    show(html, grad(f), o); refresh(); if (!FLAT) getFlat().then(() => { const p = $('pic'); if (p && view.picked === n.id) p.innerHTML = drawing(n.mol); });
  }

  /* open() accepts a reaction or a molecule. "travel" also moves the map. */
  function open(o, travel, focus) {
    closeSearch(); if (o.lab && o.zone && 'mol' in o) { openMol(o, { focus }); if (travel || hidden([o.x, o.y])) goTo([[o.x, o.y], ...o.rx.slice(0, 3).map(e => e.mid)], 130, .95); }
    else { openRx(o, { focus }); if (travel || hidden(o.mid)) goTo(rxPoints([o.id]), o.box ? 210 : 50, 1); }
  }
  function hidden(p) { const f = free(), x = (p[0] - cam.x) * cam.k + W / 2, y = (p[1] - cam.y) * cam.k + H / 2; return x < f.x + 20 || x > f.x + f.w - 20 || y < f.y + 20 || y > f.y + f.h - 20; }

  /* Pathways */
  function openZone(z, o = {}) {
    closeSearch(); view.picked = null; view.arcs = null; view.lit = null; view.kind = null; const L = LINKS.filter(l => l.a === z.id || l.b === z.id), key = z.rx.filter(e => e.rl);
    show(top(esc(z.name), esc(z.f.name)) + `<p class="fine">${esc(COMP[z.comp])}. Course atlas: ${esc(z.at || 'not in the outline')}.</p>
      <div class="row"><button class="quiet" aria-pressed="false"${act(b => { const on = !(view.kind === 'only' && view.lit); view.lit = on ? new Set(z.rx.map(e => e.id)) : null; view.kind = on ? 'only' : null; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Show all pathways' : 'Show only this pathway'; refresh(); say(); })}>Show only this pathway</button>${z.rx.some(e => !e.same && e.ec) ? `<button class="main"${act(() => startQuiz(z.id))}>Quiz me on it</button>` : ''}</div>
      ${key.length ? `<h3>Rate-limiting steps</h3>${key.map(e => item(R(e.master).name, '', () => open(e, true), z.f)).join('')}` : ''}
      ${L.length ? `<h3>Joins</h3>${L.map(l => { const q = l.a === z.id ? l.b : l.a, t = DATA.zoneById[q]; return item(t.name, l.note, () => { openZone(t); goZone(q); }, t.f); }).join('')}` : ''}
      <h3>All ${z.rx.length} steps</h3>${z.rx.map(e => item(R(e.master).name, equation(R(e.master)), () => open(e, true), z.f)).join('')}</div>`, grad(z.f), o); refresh();
  }

  /* Vitamins */
  function openVitamin(v, o = {}) {
    closeSearch(); const uses = DATA.rx.filter(e => v.keys.some(k => e.cof.has(k))), own = v.zone ? DATA.zoneById[v.zone] : null, ids = new Set([...uses, ...(own ? own.rx : [])].map(e => e.id)), masters = uses.filter(e => !e.same); clearModes(); view.lit = ids.size ? ids : null; view.kind = 'pick'; view.picked = null; view.arcs = null;
    show(top(esc(v.name === v.full ? v.name : `${v.name} (${v.full.toLowerCase()})`), 'Vitamin or mineral') + `<p>${esc(v.does)}</p><dl>${row('Active form', esc(v.form))}${row('If it is low', esc(v.low))}${row('Food', esc(v.food))}</dl><p class="fine">Draft notes. No one has checked them against a textbook yet.</p>
      ${own ? `<div class="chips">${chip('Open its pathway', () => { openZone(own); goZone(own.id); })}</div>` : ''}${masters.length ? `<h3>${masters.length === 1 ? 'One step on this map needs it' : masters.length + ' steps on this map need it'}</h3>${masters.map(e => item(e.name, e.z.name, () => open(e, true), e.z.f)).join('')}` : ''}</div>`, HOT, o); refresh(); if (ids.size) own && !uses.length ? goZone(own.id) : ids.size < 14 ? goTo(rxPoints(ids)) : whole();
  }

  /* Block an enzyme */
  const nodesOf = k => { const [m, c] = k.split('@'); return (COPIES[m] || []).filter(n => !c || n.comp === c); };
  function setMarks(up, down) { const M = new Map(); for (const [L, v] of [[up, 1], [down, -1]]) for (const k of L) for (const n of nodesOf(k)) M.set(n.id, v); view.marks = M; }
  function blockView(ids, up, down, focus) {
    clearModes(); mode = 'block'; view.block = new Set(ids); setMarks(up, down); view.picked = null; view.arcs = null; const pts = rxPoints(DATA.rx.filter(e => view.block.has(e.master) && !e.same).map(e => e.id)), z = R(ids[0]).z, near = [...view.marks.keys()].map(N).filter(n => n.zone === z.id).map(n => [n.x, n.y]); focus(); say(); refresh(); goTo([...pts, ...near], 60, 1);
  }
  const list = L => L.map(k => { const [m, c] = k.split('@'); return esc(low(m) + (c ? ` (${comp(c)})` : '')); }).join(', ');
  function openBlock(b, o = {}) {
    closeSearch(); const ids = b.rx.map(r => R(r).master);
    blockView(ids, b.up, b.down, () => show(top(esc(b.name), FALSE_FRIEND[b.kind] || cap(b.kind)) + `<p>${esc(b.note)}</p><dl>${b.up.length ? row('<span class="up">▲ Rises</span>', list(b.up)) : ''}${b.down.length ? row('<span class="down">▼ Falls</span>', list(b.down)) : ''}</dl><h3>The step that stops or slows</h3>${ids.map(i => item(R(i).name, R(i).z.name, () => open(R(i), true), R(i).z.f)).join('')}<p class="fine">Draft notes. No one has checked them against a textbook yet.</p></div>`, HOT, o));
  }
  function blockAny(e) {
    const up = [e.from, ...e.inn].map(k => N(k).state), down = [e.to, ...e.out].map(k => N(k).state).filter(k => !up.includes(k));
    blockView([e.master], up, down, () => show(top('If ' + esc(e.name) + ' stops', esc(e.z.name)) + `<dl>${row('<span class="up">▲ Rises</span>', list(up))}${row('<span class="down">▼ Falls</span>', list(down))}</dl><p class="fine">This is a general rule: the substrate before a block increases, and the product after it decreases. Other routes in the body can change this.</p><h3>The step</h3>${item(e.name, equation(e), () => open(e, true), e.z.f)}</div>`, HOT));
  }

  /* What is active now: a small bar with a "Clear" button */
  function clearModes() { mode = null; view.lit = view.flow = view.absent = view.marks = view.block = view.hide = null; view.kind = null; state = { tissue: '', s: '' }; }
  function clearAll() { clearModes(); $('trip').hidden = $('quiz').hidden = true; close(); say(); if (tool === 'body') openTool('body'); }
  function say() {
    let t = ''; if (state.tissue || state.s) { const ts = TISSUES.find(x => x.id === state.tissue); t = ts.name + (state.s ? ': ' + STATES.find(x => x[0] === state.s)[1].toLowerCase() : ''); } else if (view.kind === 'only') t = 'Only one pathway or group is bright'; else if (view.kind === 'route') t = 'Your route is bright'; else if (view.block) t = '▲ rises, ▼ falls';
    now.hidden = !t || (!isWide() && !!tool) || !$('trip').hidden || !$('quiz').hidden; if (t) now.innerHTML = `<span>${esc(t)}</span><button${act(clearAll)}>Clear</button>`;
  }

  /* Body states */
  function applyBody() {
    const ts = TISSUES.find(t => t.id === state.tissue), s = state.s; view.lit = view.marks = view.block = null; view.kind = null; view.flow = s ? new Map() : null; view.absent = null; mode = null;
    const grp = (k, f) => { const rev = k.endsWith('-'); for (const id of GROUPS[k.replace('-', '')].split(' ')) for (const e of DATA.rx) if (e.id === id || e.master === id) f(e, rev); };
    if (state.tissue) { const some = new Set(), has = new Set(); for (const k in GROUPS) grp(k, e => some.add(e.id)); ts.has.split(' ').forEach(k => grp(k, e => has.add(e.id))); view.absent = new Set([...some].filter(x => !has.has(x))); }
    if (s) { const [up, down] = ts[s]; if (down) down.split(' ').forEach(k => grp(k, e => view.flow.set(e.id, -1))); up.split(' ').forEach(k => grp(k, (e, rev) => view.flow.set(e.id, rev && e.r ? 'r' : 1))); }
    refresh(); say();
  }

  /* Trace a route */
  const T = { a: null, b: null };
  function pickField(id, label, types, val, on) { return `<label class="field">${label}<input id="${id}" type="search" autocomplete="off" spellcheck="false" value="${esc(val || '')}"></label><div id="${id}-l"></div>`; }
  function wire(id, types, on) { const i = $(id), l = $(id + '-l'); i.oninput = () => { l.innerHTML = SEARCH.find(i.value, types, 6).map(x => item(x.title, x.sub, () => { i.value = x.title; l.innerHTML = ''; on(x.o, x.type); })).join(''); }; i.onfocus = () => i.select(); }
  function openTrace(from) { if (from) { T.a = from; T.b = null; } close(); openTool('trace'); if (from) $('t-b').focus(); }
  function traceNow() {
    if (!T.a || !T.b) return; const out = $('t-out'), r = T.a === T.b ? { path: null, same: 1 } : TRACE.find(T.a, T.b);
    if (!r.path) { view.lit = null; view.kind = null; refresh(); say(); out.innerHTML = r.same ? '<p>Choose two different molecules.</p>' : r.noNet ? `<p><b>No net route in humans.</b> Lines do join ${esc(low(T.a))} to ${esc(low(T.b))}, but the carbon atoms do not make this change. The usual reasons: (1) Acetyl-CoA brings two carbons into the citric acid cycle, and two carbons leave as CO₂. Thus acetyl-CoA and even-chain fatty acids cannot give net glucose. (2) Fatty acids join glycerol in fat, but neither changes into the other.</p>` : `<p><b>No route on this map.</b> The direction of the reactions or a membrane stops it.</p>`; return; }
    clearModes(); mode = 'route'; view.kind = 'route'; view.lit = new Set(r.path.filter(p => p.e).map(p => p.e.id)); const jump = []; r.path.forEach((p, i) => { const q = r.path[i + 1]; if (p.b && q && q.a && p.b !== q.a) jump.push(arcBetween(p.b, q.a)); else if (p.b && q && !q.a) { const n = r.path[i + 2]; if (n && n.a) jump.push(arcBetween(p.b, n.a)); } }); view.arcs = jump.length ? jump : null;
    const n = r.path.filter(p => p.e).length; out.innerHTML = `<h3>${n} step${n === 1 ? '' : 's'}</h3><ol class="path">${r.path.map(p => p.e ? `<li style="--a:${p.e.z.f.line}">${item(R(p.e.master).name, `${lab(p.a.mol)} to ${lab(p.b.mol)}${p.rev ? ', in reverse' : ''}. ${p.e.z.name}`, () => { const keep = [view.lit, view.kind, view.arcs]; open(p.e, true); [view.lit, view.kind, view.arcs] = keep; refresh(); })}</li>` : `<li><p class="fine">${esc(cap(lab(p.to.split('@')[0])))}: ${esc(p.note)}.</p></li>`).join('')}</ol><p class="fine">This is a short route on the map. The cell can also use other routes, and a tissue can have only a part of them.</p>`;
    mode = null; refresh(); say(); goTo(rxPoints(view.lit)); if (!isWide()) sheet.scrollTo(0, out.offsetTop - 8);
  }

  /* Tools in the dock */
  const press = (on, t, f) => `<button aria-pressed="${on}"${act(f)}>${esc(t)}</button>`;
  const TOOLS = {
    paths: () => `<div class="head"><h2>Pathways</h2></div>${Object.entries(FAMILIES).map(([k, f]) => { const Z = DATA.zones.filter(z => z.fam === k); return Z.length ? `<h3>${f.name}</h3>${Z.map(z => item(z.name, z.at || '', () => { if (!isWide()) openTool(null); openZone(z); goZone(z.id); }, f)).join('')}${Z.length > 1 ? `<div class="chips">${chip('Show only this group', () => { clearModes(); view.lit = new Set(Z.flatMap(z => z.rx.map(e => e.id))); view.kind = 'only'; if (!isWide()) openTool(null); refresh(); say(); whole(); })}</div>` : ''}` : ''; }).join('')}`,
    body: () => { const t = TISSUES.find(x => x.id === state.tissue), s = state.s; return `<h2>The body in five states</h2><div class="chips" role="group" aria-label="State">${STATES.map(x => press(s === x[0], x[1], () => { state.s = x[0]; applyBody(); keep('body'); })).join('')}</div><h3>Tissue</h3><div class="chips" role="group" aria-label="Tissue">${TISSUES.map(x => press(state.tissue === x.id, x.name, () => { state.tissue = x.id; applyBody(); keep('body'); })).join('')}</div>${s ? `<p>${esc(t[s][2])}</p>` : `<p>${state.tissue ? 'Pale lines are routes that this tissue does not have or almost does not use. Now choose a state.' : 'Choose a state or a tissue. The map shows which routes speed up and which slow down.'}</p>`}<ul class="key-list fine"><li>${keySvg('up')}Bold line with moving dots: faster</li><li>${keySvg('low')}Dotted pale line: slower</li></ul><p class="fine">Draft notes. No one has checked them against a textbook yet.</p>`; },
    trips: () => `<h2>Guided journeys</h2><p>Each journey moves the map for you, step by step.</p>${JOURNEYS.map(j => item(j.name, j.sub + `, ${j.steps.length} steps`, () => startTrip(j), FAMILIES[{ glucose: 'carb', night: 'energy', fat: 'lipid', nitrogen: 'amino', red: 'blood' }[j.id]])).join('')}<h3>In 3D</h3>${item('ATP synthase', 'The motor that makes ATP', () => view3D('atp'), FAMILIES.etc)}${['haem', 'chl', 'accoa'].filter(m => COPIES[m]).map(m => item(lab(m), 'Molecule', () => view3D(m), DATA.zoneById[COPIES[m][0].zone].f)).join('')}`,
    quiz: () => { const best = store.get('quiz'); return `<h2>Quiz</h2><p>Ten questions from the map. Each answer shows you the place.</p>${best ? `<p class="fine">Your best score on this device: ${esc(best)} of 10.</p>` : ''}<div class="row"><button class="main"${act(() => startQuiz())}>All pathways</button></div><h3>Or one group</h3><div class="chips">${Object.entries(FAMILIES).filter(([k]) => DATA.zones.some(z => z.fam === k)).map(([k, f]) => chip(f.name, () => startQuiz(null, k))).join('')}</div>`; },
    tools: () => `<h2>Tools</h2>${item('Trace a route', 'From one molecule to a different one', () => openTool('trace'), FAMILIES.carb)}${item('Block an enzyme', 'Diseases, poisons and drugs', () => openTool('block'), FAMILIES.blood)}${item('Vitamins and minerals', 'Find each step that needs one', () => openTool('vit'), FAMILIES.lipid)}${item('Map key', 'Lines, colours and signs', () => openTool('key'), FAMILIES.etc)}${item('About and sources', 'Credits, and what is checked', () => openTool('about'), FAMILIES.amino)}
      <h3>Display</h3><div class="chips">${press(motion, 'Moving dots', () => { motion = !motion; store.set('motion', motion ? 1 : 0); dirty = true; move(); keep('tools'); })}${[['', 'Auto colours'], ['light', 'Light'], ['dark', 'Dark']].map(([v, t]) => press((store.get('theme') || '') === v, t, () => { store.set('theme', v); if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; keep('tools'); })).join('')}</div>`,
    trace: () => `${backHead('Trace a route')}<p>Find how one molecule becomes a different one.</p>${pickField('t-a', 'From', 0, T.a && lab(T.a))}${pickField('t-b', 'To', 0, T.b && lab(T.b))}<div class="chips">${[['glc', 'palm'], ['glc', 'urea'], ['ala', 'glc'], ['accoa', 'glc']].filter(p => COPIES[p[0]] && COPIES[p[1]]).map(([a, b]) => chip(`${lab(a)} to ${low(b)}`, () => { T.a = a; T.b = b; keep('trace'); traceNow(); })).join('')}</div><div id="t-out" role="status"></div>`,
    block: () => `${backHead('Block an enzyme')}<p>See what rises before the block and what falls after it.</p>${pickField('b-q', 'Disease, poison, drug or enzyme')}${[['defect', 'Enzyme defects'], ['poison', 'Poisons'], ['drug', 'Drugs']].map(([k, t]) => `<h3>${t}</h3>${BLOCKS.filter(b => b.kind === k).map(b => item(b.name, R(b.rx[0]).z.name, () => { if (!isWide()) openTool(null); openBlock(b); }, R(b.rx[0]).z.f)).join('')}`).join('')}`,
    vit: () => `${backHead('Vitamins and minerals')}${VITAMINS.map(v => item(v.name === v.full ? v.name : `${v.name}, ${v.full.toLowerCase()}`, v.form, () => { if (!isWide()) openTool(null); openVitamin(v); }, FAMILIES.micro)).join('')}`,
    key: () => `${backHead('Map key')}<ul class="key-list">${[['ball', 'A molecule'], ['ring', 'A molecule that is also in a different pathway'], ['arrow', 'A step in one direction'], ['two', 'A step that can go in the two directions'], ['gem', 'Rate-limiting step'], ['up', 'Faster in this state'], ['low', 'Slower in this state'], ['cross', 'Blocked step'], ['rise', 'This molecule rises'], ['fall', 'This molecule falls']].map(([k, t]) => `<li>${keySvg(k)}<span>${t}</span></li>`).join('')}</ul><h3>Colours of the pathways</h3><ul class="key-list">${Object.values(FAMILIES).map(f => `<li style="--a:${f.a};--b:${f.b}"><i class="dot"></i><span>${f.name}</span></li>`).join('')}</ul><p class="fine">Tinted areas show a different place in the cell. The name of the place is below the title of the pathway.</p>`,
    about: () => `${backHead('About and sources')}<p>This map joins ${DATA.zones.length} pathways and ${DATA.rx.filter(e => !e.same).length} different steps. A medical student at the University of Ilorin planned it. Claude, an AI model made by Anthropic, wrote and drew it.</p>
      ${location.hostname.endsWith('.github.io') ? '<h3>Use it without a connection</h3><p>This page also works offline after your first visit. In Chrome, open the menu and choose "Add to Home screen" to keep it as an app. You can also <a href="dist/metabolic-map.html" download>download one file that has everything</a> (1.8 MB). Open it in Chrome.</p>' : ''}
      <h3>What is checked</h3><p>A computer check compared each gene and enzyme number with UniProt, and each molecule with ChEBI. It also counted the carbon atoms on the two sides of the reactions that have fixed formulas.</p>
      <h3>What is a draft</h3><p>The notes on control, disease, drugs, food and exams are general knowledge. No one has checked them against a textbook yet. Use your textbook and your lecturers for the final answer. Do not use this map to treat a person.</p>
      <h3>Credits</h3><ul><li>${link('https://www.ebi.ac.uk/chebi/', 'ChEBI')}: molecule names, formulas and structures (CC BY 4.0)</li><li>${link('https://www.uniprot.org/', 'UniProt')}: human proteins and enzyme numbers (CC BY 4.0)</li><li>${link('https://www.rcsb.org/structure/8H9S', 'RCSB Protein Data Bank 8H9S')}: human ATP synthase. Ligand HEM: haem (CC0)</li><li>${link('https://reactome.org/', 'Reactome')} and ${link('https://www.rhea-db.org/', 'Rhea')}: links</li><li>RDKit calculated the other molecule shapes from the ChEBI structures</li><li>three.js draws the 3D views (MIT licence)</li><li>Atkinson Hyperlegible font, Braille Institute (SIL Open Font License)</li></ul>`
  };
  const backHead = t => `<div class="head"><h2 tabindex="-1">${t}</h2><button${act(() => openTool('tools'))}>Back</button></div>`;
  function keySvg(k) {
    const s = getComputedStyle(document.documentElement), ln = `stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"`, tip = (x, d) => `<path fill="currentColor" d="M${x} 12l${-9 * d}-6v12z"/>`;
    return `<svg viewBox="0 0 44 24" aria-hidden="true">${{ ball: '<circle cx="22" cy="12" r="9" fill="#a3106a"/><circle cx="19" cy="9" r="3" fill="#ffd3e6"/>', ring: '<circle cx="22" cy="12" r="10.5" fill="none" stroke="#a3106a" stroke-width="2"/><circle cx="22" cy="12" r="6.5" fill="#a3106a"/>', arrow: `<path ${ln} d="M4 12h30"/>${tip(41, 1)}`, two: `<path ${ln} d="M9 12h26"/>${tip(41, 1)}${tip(3, -1)}`, gem: `<path ${ln} d="M3 12h38"/><path d="M22 4l8 8-8 8-8-8z" fill="#ffd23e" stroke="currentColor" stroke-width="2"/>`, up: `<path ${ln} stroke-width="5" d="M4 12h36" style="stroke-width:6"/><circle cx="14" cy="12" r="3.5" fill="#fff" stroke="currentColor"/><circle cx="30" cy="12" r="3.5" fill="#fff" stroke="currentColor"/>`, low: `<path ${ln} stroke-dasharray="1 7" opacity=".6" d="M4 12h36"/>`, cross: '<circle cx="22" cy="12" r="10" fill="#d3122b"/><path stroke="#fff" stroke-width="3" d="M18 8l8 8M26 8l-8 8"/>', rise: '<circle cx="22" cy="12" r="10" fill="#d3122b"/><path fill="#fff" d="M22 5l6 7h-4v6h-4v-6h-4z"/>', fall: '<circle cx="22" cy="12" r="10" fill="#1c5fd0"/><path fill="#fff" d="M22 19l6-7h-4V6h-4v6h-4z"/>' }[k]}</svg>`;
  }
  function openTool(k) {
    tool = k; sheet.hidden = !k; for (const b of document.querySelectorAll('#dock button')) b.setAttribute('aria-expanded', b.dataset.sheet === k || (b.dataset.sheet === 'tools' && ['trace', 'block', 'vit', 'key', 'about'].includes(k)));
    if (!k) { say(); return; } if (!isWide()) { panel.hidden = true; document.body.classList.remove('busy'); } sheet.innerHTML = (isWide() ? '' : `<button class="hide"${act(() => openTool(null))}>Hide</button>`) + TOOLS[k](); sheet.scrollTop = 0; if (!isWide()) now.hidden = true;
    if (k === 'trace') { wire('t-a', ['mol'], o => { T.a = o.id; traceNow(); }); wire('t-b', ['mol'], o => { T.b = o.id; traceNow(); }); }
    if (k === 'block') wire('b-q', ['block', 'rx'], (o, t) => { if (!isWide()) openTool(null); if (t === 'block') openBlock(o); else BY[o.id] ? openBlock(BY[o.id][0]) : o.from ? blockAny(o) : open(o, true); });
  }
  function keep(k) { const y = sheet.scrollTop, a = document.activeElement, i = a && sheet.contains(a) ? [...sheet.querySelectorAll('button')].indexOf(a) : -1; openTool(k); sheet.scrollTop = y; if (i >= 0) sheet.querySelectorAll('button')[i]?.focus({ preventScroll: true }); }
  document.querySelectorAll('#dock button').forEach(b => { b.setAttribute('aria-expanded', false); b.onclick = () => { closeSearch(); openTool(b.getAttribute('aria-expanded') === 'true' && !['trace', 'block', 'vit', 'key', 'about'].includes(tool) ? null : b.dataset.sheet); }; });

  /* Guided journeys */
  let J = null;
  function startTrip(j) { openTool(null); clearModes(); close(); J = { j, i: 0 }; mode = 'trip'; document.body.classList.add('busy'); $('dock').hidden = true; $('trip').hidden = false; tripStep(true); }
  function endTrip() { J = null; $('trip').hidden = true; $('dock').hidden = false; clearAll(); openTool('trips'); whole(); }
  function tripStep(first) {
    const { j, i } = J, [t, text, rx, tot, v3, dir] = j.steps[i], ids = rx.split(' '); view.lit = new Set(ids); view.kind = 'trip'; view.flow = dir === 'rev' ? new Map(ids.map(x => [x, R(x).r ? 'r' : 1])) : null; view.picked = null; view.arcs = null; if (!panel.hidden) close(); view.lit = new Set(ids); view.kind = 'trip'; mode = 'trip'; document.body.classList.add('busy');
    const box = $('trip'); box.innerHTML = `<div class="head"><h2 tabindex="-1">${esc(t)}</h2><button${act(endTrip)}>End</button></div><p>${esc(text)}</p>${tot && j.unit ? `<div class="tot">${j.unit.map((u, k) => `<div><b>${esc(String(tot[k]).replace('-', '−'))}</b>${u}</div>`).join('')}</div>` : ''}<div class="bar"><i style="width:${(i + 1) / j.steps.length * 100}%"></i></div><p class="fine">${esc(j.name)}, step ${i + 1} of ${j.steps.length}</p>${v3 ? `<div class="row"><button class="quiet"${act(() => view3D(v3))}>See it in 3D</button></div>` : ''}<div class="row"><button class="quiet"${i ? act(() => { J.i--; tripStep(); }) : ' disabled style="opacity:.45"'}>Before</button><button class="main"${act(() => { if (i + 1 < j.steps.length) { J.i++; tripStep(); } else endTrip(); })}>${i + 1 < j.steps.length ? 'Next' : 'Finish'}</button></div>`;
    box.scrollTop = 0; box.querySelector('h2').focus({ preventScroll: true }); say(); refresh(); goTo(rxPoints(ids), 50, 1);
  }

  /* Quiz */
  let Q = null; const mixUp = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function makeQuestions(zone, fam) {
    const all = DATA.rx.filter(e => !e.same), Z = all.filter(e => zone ? e.zone === zone : fam ? e.z.fam === fam : true), one = e => e.from && !e.multi && !e.ne && !e.absent, uniq = (right, pool) => { const o = [right]; for (const x of mixUp(pool)) if (x && !o.includes(x)) { o.push(x); if (o.length === 4) break; } return o.length === 4 ? mixUp(o) : null; }, out = [];
    const names = [...Z.filter(one), ...all.filter(one)].map(e => e.name);
    for (const e of mixUp(Z.filter(e => one(e) && !e.t && e.ec))) { const same = new Set(all.filter(x => x.from && N(x.from).mol === N(e.from).mol && N(x.to).mol === N(e.to).mol).map(x => x.name)); const o = uniq(e.name, (Z.length > 9 ? Z : all).filter(one).map(x => x.name).filter(x => !same.has(x))); if (o) out.push({ kind: 'name', e, q: `Which enzyme changes ${low(N(e.from).mol)} to ${low(N(e.to).mol)}?`, o, right: e.name, hide: 1 }); }
    for (const e of mixUp(Z)) { const v = [...e.cof].map(c => VITAMINS.find(v => v.keys.includes(c))).filter(v => v && v.name.startsWith('Vitamin')); if (v.length !== 1) continue; const o = uniq(v[0].name, VITAMINS.filter(x => x.keys.length && x.name.startsWith('Vitamin')).map(x => x.name)); out.push({ kind: 'vit', e, q: `Which vitamin does this enzyme need: ${e.name}?`, o, right: v[0].name }); }
    for (const b of mixUp(BLOCKS)) { const e = R(b.rx[0]); if (!e || !Z.includes(R(e.master)) || b.rx.length > 1) continue; const m = R(e.master), hint = b.name.toLowerCase().includes(m.name.toLowerCase().slice(0, 9)); if (hint) continue; const o = uniq(m.name, all.filter(one).map(x => x.name)); if (o) out.push({ kind: 'dis', e: m, q: b.kind === 'defect' ? `Which enzyme or step fails in this disease: ${b.name}?` : `Which step does this stop or slow: ${b.name}?`, o, right: m.name, more: b.note }); }
    for (const z of mixUp(DATA.zones)) { const k = z.rx.filter(e => e.rl && !e.same); if (k.length !== 1 || !Z.includes(k[0]) || z.rx.length < 5) continue; const o = uniq(k[0].name, z.rx.filter(e => !e.rl && one(e) && !e.t).map(e => R(e.master).name)); if (o) out.push({ kind: 'rl', e: k[0], q: `What is the rate-limiting step in this pathway: ${z.name.toLowerCase()}?`, o, right: k[0].name }); }
    const pickN = [], used = new Set(), kinds = ['name', 'dis', 'vit', 'name', 'rl', 'dis', 'name', 'vit', 'name', 'dis']; const take = k => { const i = out.findIndex(q => (!k || q.kind === k) && !used.has(q.e.id)); if (i < 0) return false; used.add(out[i].e.id); pickN.push(out.splice(i, 1)[0]); return true; }; for (const k of kinds) take(k); while (pickN.length < 10 && take()); return pickN.slice(0, 10);
  }
  function startQuiz(zone, fam) { const list = makeQuestions(zone, fam); if (!list.length) return; openTool(null); clearModes(); close(); Q = { list, i: 0, score: 0, all: !zone && !fam }; mode = 'quiz'; document.body.classList.add('busy'); $('dock').hidden = true; $('quiz').hidden = false; ask(); }
  function endQuiz() { Q = null; $('quiz').hidden = true; $('dock').hidden = false; clearAll(); openTool('quiz'); whole(); }
  function ask() {
    const q = Q.list[Q.i], box = $('quiz'); if (!panel.hidden) close(); mode = 'quiz'; document.body.classList.add('busy');
    if (!q) { const n = Q.list.length; if (Q.all && n === 10 && Q.score > +(store.get('quiz') || 0)) store.set('quiz', Q.score); view.lit = null; view.hide = null; refresh(); box.innerHTML = `<h2 tabindex="-1">${Q.score} of ${n} correct</h2><p>${Q.score === n ? 'All correct. Try a different group.' : 'Look at the steps that you missed, then try again.'}</p>${Q.miss ? Q.miss.map(e => item(e.name, e.z.name, () => { endQuiz(); if (!isWide()) openTool(null); open(e, true); }, e.z.f)).join('') : ''}<div class="row"><button class="main"${act(endQuiz)}>Finish</button></div>`; box.querySelector('h2').focus({ preventScroll: true }); whole(); return; }
    view.lit = q.hide ? new Set([q.e.id]) : null; view.kind = 'quiz'; view.hide = q.hide ? q.e.master : null; view.picked = null; view.arcs = null; refresh();
    box.innerHTML = `<div class="head"><h2 tabindex="-1">${esc(q.q)}</h2><button${act(endQuiz)}>End</button></div>${q.o.map((x, i) => `<button class="opt"${act(b => answer(b, i))}>${esc(x)}</button>`).join('')}<div class="bar"><i style="width:${(Q.i + 1) / Q.list.length * 100}%"></i></div><p class="fine">Question ${Q.i + 1} of ${Q.list.length}. Score ${Q.score}.</p>`; box.scrollTop = 0; box.querySelector('h2').focus({ preventScroll: true }); if (q.hide) goTo(rxPoints([q.e.id]), 50, 1); else whole();
  }
  function answer(b, i) {
    const q = Q.list[Q.i], ok = q.o[i] === q.right; if (ok) Q.score++; else (Q.miss = Q.miss || []).push(q.e); view.hide = null; view.lit = new Set([q.e.id]); refresh();
    const box = $('quiz'), opts = [...box.querySelectorAll('.opt')]; opts.forEach((x, k) => { x.disabled = true; if (q.o[k] === q.right) { x.classList.add('yes'); x.textContent = '✓ ' + x.textContent; } else if (k === i) { x.classList.add('no'); x.textContent = '✕ ' + x.textContent; } else x.hidden = true; });
    box.querySelector('.bar').insertAdjacentHTML('beforebegin', `<p role="status"><b>${ok ? 'Correct.' : 'Not this time.'}</b> ${esc(q.more || q.e.one || '')}</p><div class="row"><button class="main" id="q-next"${act(() => { Q.i++; ask(); })}>Next</button></div>`); $('q-next').focus({ preventScroll: true }); goTo(rxPoints([q.e.id]), 60, 1);
  }

  /* Search box */
  const q = $('q');
  function goHit(x) { closeSearch(); q.value = ''; q.blur(); if (!isWide() && tool) openTool(null); if (!$('quiz').hidden || !$('trip').hidden) { J = Q = null; $('quiz').hidden = $('trip').hidden = true; $('dock').hidden = false; clearAll(); } const o = x.o; if (x.type === 'zone') { openZone(o, { focus: 1 }); goZone(o.id); } else if (x.type === 'vitamin') openVitamin(o, { focus: 1 }); else if (x.type === 'block') openBlock(o, { focus: 1 }); else if (x.type === 'mol') { const c = [...COPIES[o.id]].sort((a, b) => b.rx.length - a.rx.length)[0]; open(c, true, 1); } else open(o, true, 1); }
  function results() {
    if (!q.value.trim()) { found.innerHTML = `<p class="fine" style="margin:4px 10px">Try one of these</p><div class="chips" style="padding:0 8px">${['Vitamin B1', 'PFK-1', 'G6PD deficiency', 'Statin', 'Ammonia', 'BCH 208'].map(t => chip(t, () => { q.value = t; results(); q.focus(); })).join('')}</div>`; found.hidden = false; return; }
    const L = SEARCH.find(q.value); found.innerHTML = L.length ? L.map(x => { const z = x.type === 'zone' ? x.o : x.type === 'mol' ? DATA.zoneById[COPIES[x.o.id][0].zone] : x.type === 'rx' ? x.o.z : null; return item(x.title, x.sub, () => goHit(x), z ? z.f : FAMILIES[x.type === 'vitamin' ? 'micro' : 'blood']); }).join('') : '<p style="margin:8px 10px">Nothing on the map has this name. Try an enzyme, a molecule, a vitamin, a drug or a disease.</p>'; found.hidden = false; found.scrollTop = 0;
  }
  function closeSearch() { found.hidden = true; }
  q.oninput = q.onfocus = results; q.onkeydown = e => { if (e.key === 'Enter') { const b = found.querySelector('.item'); if (b && q.value.trim()) b.click(); } if (e.key === 'Escape') { closeSearch(); q.blur(); } if (e.key === 'ArrowDown') { found.querySelector('button')?.focus(); e.preventDefault(); } };
  found.onkeydown = e => { const L = [...found.querySelectorAll('button')], i = L.indexOf(document.activeElement); if (e.key === 'ArrowDown') { (L[i + 1] || L[0]).focus(); e.preventDefault(); } if (e.key === 'ArrowUp') { (L[i - 1] || q).focus(); e.preventDefault(); } if (e.key === 'Escape') { q.focus(); closeSearch(); } };
  document.addEventListener('focusin', e => { if (!found.hidden && !found.contains(e.target) && e.target !== q) closeSearch(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('stage').hidden && found.hidden && !panel.hidden) { close(); cv.focus(); } if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { q.focus(); e.preventDefault(); } });
  const mid = () => { const f = free(); return f.x + f.w / 2; };
  $('z-in').onclick = () => zoomAt(mid(), H / 2, 1.4); $('z-out').onclick = () => zoomAt(mid(), H / 2, 1 / 1.4); $('z-all').onclick = () => whole();

  function tapEmpty() { if (!panel.hidden && !view.block) close(); }
  function start() { whole(true); }
  return { open, tapEmpty, closeSearch, start, openZone, openTool, openBlock, openVitamin, startQuiz, startTrip, state: (t, s) => { state = { tissue: t, s }; applyBody(); }, trace: (a, b) => { T.a = a; T.b = b; openTool('trace'); traceNow(); return $('t-out').textContent; }, blocks: BY, equation, makeQuestions, get idle() { return !fly; } };
})();

/* Start */
{ const t = store.get('theme'); if (t) document.documentElement.dataset.theme = t; if (store.get('motion') !== null) motion = store.get('motion') === '1' && motion; }
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { motion = !e.matches; dirty = true; });
theme(); size(); addEventListener('resize', () => { size(); hold(); }); requestAnimationFrame(frame);
if (document.fonts) Promise.all([document.fonts.load('700 20px "Atkinson Hyperlegible"'), document.fonts.load('400 20px "Atkinson Hyperlegible"')]).then(() => { wide.clear(); labelCache = {}; dirty = true; }).catch(() => { });
if ('serviceWorker' in navigator && location.hostname.endsWith('.github.io')) navigator.serviceWorker.register('sw.js'); // the map then works without a connection
