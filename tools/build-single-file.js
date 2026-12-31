// Puts the full website in one file, for people who want to use it without a connection.
// Run: node tools/build-single-file.js   It writes dist/metabolic-map.html
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const js = s => '<script>' + s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '</script>';
const pack = ['data/structures/flat.json', 'data/structures/solid.json', 'data/3d/atp-synthase.json'];
let h = read('index.html');
h = h.replace(/<link rel="(manifest|apple-touch-icon)".*?>\n/g, '').replace('href="assets/icon-192.png"', () => `href="data:image/png;base64,${b64('assets/icon-192.png')}"`);
h = h.replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css').replace(/url\((assets\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`) + '</style>');
h = h.replace('<script src="data/core.js">', () => js('window.PACK={' + pack.map(f => JSON.stringify(f) + ':' + JSON.stringify(JSON.parse(read(f)))).join(',') + '};') + '\n' + js(read('vendor/three.min.js')) + '\n<script src="data/core.js">');
h = h.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => js(read(f)));
if (/(src|href)="(?!https?:|data:|#)/.test(h.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw Error('A file is not in the page');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/metabolic-map.html'), h); console.log('dist/metabolic-map.html', (h.length / 1e6).toFixed(1) + ' MB');
