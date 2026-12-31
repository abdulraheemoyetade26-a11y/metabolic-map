// Opens the website in a browser and checks it. Run: node tools/check-screen.js   (it needs Playwright)
// It opens each reaction, molecule, pathway, vitamin and block, and measures all labels on the map at many sizes.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' }, bad = [];
const server = http.createServer((q, r) => fs.readFile(path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(q.url)] || 'text/html' }); r.end(d); }));
server.listen(0, async () => {
  const b = await chromium.launch();
  for (const [w, h, scheme] of [[360, 740, 'light'], [768, 1024, 'dark'], [1440, 810, 'light']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce' }), p = await c.newPage(), name = `${w}x${h}`;
    p.on('pageerror', e => bad.push(name + ' error: ' + e.message)); p.on('response', r => { if (r.status() >= 400) bad.push(name + ' missing file: ' + r.url()); });
    await p.goto(`http://localhost:${server.address().port}/`); await p.waitForTimeout(400);
    const out = await p.evaluate(async () => {
      const bad = [], wide = (t, s = '#panel') => { const e = $(s.slice(1)); if (e.scrollWidth > e.clientWidth + 1) bad.push('Text is too wide: ' + t); };
      await fetch('data/structures/flat.json').then(r => r.json()).then(d => { for (const n of DATA.nodes) if (SOURCES.molecules[n.mol] && !d[n.mol] && !['h2o', 'nh3', 'ca', 'fe3', 'fe2', 'o2'].includes(n.mol)) bad.push('No drawing: ' + n.mol); });
      for (const e of DATA.rx) { UI.open(e, true); if (!$('panel').querySelector('.eq').textContent.match(/\S+ (→|⇌) \S+/) && e.from) bad.push('Bad equation: ' + e.id); if (/undefined|NaN/.test($('panel').innerHTML)) bad.push('Bad text: ' + e.id); wide(e.id); draw(); }
      for (const n of DATA.nodes) { UI.open(n, true); if (/undefined|NaN/.test($('panel').innerHTML)) bad.push('Bad text: ' + n.id); wide(n.id); }
      for (const z of DATA.zones) { UI.openZone(z); wide(z.id); } for (const v of VITAMINS) { UI.openVitamin(v); wide(v.id); } for (const x of BLOCKS) { UI.openBlock(x); wide(x.name); draw(); }
      for (const k of ['paths', 'body', 'trips', 'quiz', 'tools', 'trace', 'block', 'vit', 'key', 'about']) { UI.openTool(k); wide(k, '#sheet'); }
      for (const t of TISSUES) for (const [s] of STATES) { UI.state(t.id, s); draw(); }
      for (let i = 0; i < 40; i++) { const q = UI.makeQuestions(); if (q.length !== 10) bad.push('Quiz has ' + q.length + ' questions'); for (const x of q) if (x.o.length !== 4 || new Set(x.o).size !== 4 || !x.o.includes(x.right)) bad.push('Bad question: ' + x.q); }
      for (const z of DATA.zones) if (z.rx.some(e => !e.same && e.ec) && !UI.makeQuestions(z.id).length) bad.push('No question for ' + z.id);
      const want = { 'krebs': 'Link reaction and citric acid cycle', 'pirydoxin': 'Vitamin B6, pyridoxine', 'vitamin c': 'Vitamin C, ascorbic acid', 'HMGCR': 'HMG-CoA reductase', '2.7.1.11': 'Phosphofructokinase-1', 'glucose': 'Glucose', 'mcardle': 'McArdle disease (type V)', 'ammonia': 'Ammonia', 'statin': 'Statins' };
      for (const q in want) { const r = SEARCH.find(q)[0]; if (!r || r.title !== want[q]) bad.push(`Search "${q}" gives "${r && r.title}"`); }
      // labels
      UI.state('', ''); document.querySelector('#now button')?.click(); let count = 0;
      for (const k of [.32, .36, .42, .5, .58, .66, .78, .8, 1, 1.4]) for (const z of DATA.zones) { const L = labels(z, k), seen = new Set(), B = L.filter(l => { const o = (l.n || l.e).id; if (seen.has(o)) return false; seen.add(o); return true; }); count += B.length; for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i].b, c = B[j].b; if (a[0] < c[2] - 1 && a[2] > c[0] + 1 && a[1] < c[3] - 1 && a[3] > c[1] + 1) bad.push(`Labels touch at zoom ${k}: ${B[i].s} / ${B[j].s} (${z.id})`); } if (k >= .8) for (const l of L) if (l.b[0] < z.x || l.b[2] > z.x + z.w || l.b[3] > z.y + z.h) bad.push(`Label is outside its pathway: ${l.s} (${z.id})`); }
      return { bad, count };
    });
    console.log(name, out.count, 'labels measured'); bad.push(...out.bad.map(x => name + ' ' + x)); await c.close();
  }
  await b.close(); server.close(); const U = [...new Set(bad)]; if (U.length) { console.log(U.length + ' problems:\n' + U.slice(0, 60).join('\n')); process.exit(1); } console.log('No problems.');
});
