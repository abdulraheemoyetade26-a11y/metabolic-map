// Families of pathways: name and colours. Each colour pair makes the gradient of a zone (light theme, then dark theme).
const FAMILIES = {
  carb: { name: 'Carbohydrates', a: '#5b21c9', b: '#b23be8', ink: '#4b1aa8', night: '#cdb0ff', dash: [] },
  energy: { name: 'Citric acid cycle', a: '#c00d4d', b: '#ff5a72', ink: '#a60b43', night: '#ff9db3', dash: [] },
  etc: { name: 'Electron transport', a: '#1c3fd0', b: '#3fa0ff', ink: '#1a37ae', night: '#a5c2ff', dash: [] },
  lipid: { name: 'Fats', a: '#d05a00', b: '#ffae1f', ink: '#8f3f00', night: '#ffc27a', dash: [18, 6] },
  amino: { name: 'Amino acids and nitrogen', a: '#00735c', b: '#2cc48a', ink: '#005c49', night: '#7fe5c2', dash: [] },
  nucl: { name: 'Nucleotides', a: '#00708f', b: '#25c6d6', ink: '#005a73', night: '#8ae3ee', dash: [14, 5] },
  signal: { name: 'Hormones and signals', a: '#b0128f', b: '#ff6ab8', ink: '#8f0e74', night: '#ffa8dc', dash: [] },
  blood: { name: 'Haem', a: '#9c1616', b: '#f2583e', ink: '#861212', night: '#ffab9c', dash: [] },
  detox: { name: 'Protection and detoxification', a: '#4f6d00', b: '#a3c521', ink: '#415a00', night: '#d3e58a', dash: [] },
  micro: { name: 'Vitamins and minerals', a: '#7d4a1c', b: '#dd9a4b', ink: '#673b14', night: '#f0c596', dash: [4, 7] }
};
const SHORT = { gly: 'Glycolysis', glyc: 'Glycogen', ppp: 'Pentose pathway', fru: 'Fructose', gal: 'Galactose', uro: 'Uronic acid', tca: 'Citric acid cycle', etc: 'Electron transport', shut: 'Shuttles', box: 'Fat breakdown', ket: 'Ketone bodies', fas: 'Fat synthesis', tag: 'Fat storage', pl: 'Phospho\u00adlipids', eico: 'Prosta\u00adglandins', chol: 'Cholesterol', lipo: 'Lipo\u00adproteins', ster: 'Steroid hormones', nit: 'Nitrogen', urea: 'Urea cycle', aaf: 'Glutamate family', bcaa: 'Leucine, valine, lysine', phe: 'Tyrosine', one: 'One-carbon cycles', serg: 'Serine', pur: 'Purines', purd: 'Uric acid', pyr_: 'Pyrimidines', haem: 'Haem', cat: 'Adrenaline, thyroid', trp: 'Serotonin', spec: 'Nitric oxide, creatine', gshz: 'Glutathione', detox: 'Drugs and alcohol', vitd: 'Vitamin D', vita: 'Vitamin A', vitk: 'Vitamin K', iron: 'Iron', org: 'Cori cycle', perox: 'Peroxisome' };
