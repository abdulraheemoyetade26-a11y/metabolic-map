// Reads the data files, for the checks and the build tools. The website uses the same files.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
module.exports = function load(extra = []) {
  const ctx = vm.createContext({ console });
  const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  run('data/core.js');
  for (const d of ['data', 'data/pathways']) for (const f of fs.readdirSync(path.join(root, d)).sort()) if (f.endsWith('.js') && f !== 'core.js' && f !== 'layout.js') run(d + '/' + f);
  extra.forEach(run);
  return vm.runInContext('finish()', ctx);
};
