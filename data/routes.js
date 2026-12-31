// Links between zones, bridges for "Trace a route", and the guided journeys.
// Main connections: molecule | zone A | zone B | what it shows
const LINKS = `
g6p|gly|glyc|Glucose 6-phosphate goes to glycogen
g6p|gly|ppp|Glucose 6-phosphate goes to the pentose phosphate pathway
f6p|ppp|gly|Pentose sugars return to glycolysis
udpg|glyc|uro|UDP-glucose starts the uronic acid pathway
udpg|gal|glyc|Galactose becomes UDP-glucose
dhap|fru|gly|Fructose enters glycolysis
pyr@c|gly|tca|Pyruvate enters the mitochondrion
mal@c|tca|gly|Malate carries carbon out for new glucose
cit@c|tca|fas|Citrate carries acetyl-CoA out for fat
accoa@m|box|tca|Fat breakdown supplies the citric acid cycle
accoa@m|box|ket|Fat breakdown supplies ketone bodies
scoa@m|box|tca|Odd-chain fat enters as succinyl-CoA
suc@m|tca|etc|Succinate gives electrons to Complex II
glycerol|tag|gly|Glycerol from fat becomes glucose
g3p|gly|tag|Glycolysis supplies the backbone of fat
accoa@c|fas|chol|Acetyl-CoA goes to cholesterol
chl@c|lipo|chol|LDL brings cholesterol to cells
r5p|ppp|pur|Ribose 5-phosphate starts nucleotides
prpp|pur|pyr_|PRPP also goes to pyrimidines
akg@m|nit|tca|Glutamate gives α-ketoglutarate
nh3@m|nit|urea|Ammonia goes to the urea cycle
mal@c|urea|gly|Fumarate from the urea cycle returns as malate
scoa@m|tca|haem|Succinyl-CoA starts haem
pg3|gly|serg|Glycolysis supplies serine
ser@c|serg|one|Serine gives one-carbon groups
dump|one|pyr_|Folate makes thymidylate
ppcoa@m|bcaa|box|Valine and isoleucine enter as propionyl-CoA
tyr|phe|cat|Tyrosine gives catecholamines
arg|urea|spec|Arginine gives nitric oxide and creatine
amp|pur|purd|AMP breaks down to uric acid
cys|one|gshz|Cysteine makes glutathione
haem@m|iron|haem|Iron enters haem
lac@b|org|gly|Lactate returns to the liver
`.trim().split('\n').map(l => { const [mol, a, b, note] = l.split('|'); return { mol, a, b, note }; });

// The same molecule crosses between these places. "Trace a route" can use them. All other crossings need a reaction on the map.
const BRIDGES = `
ppcoa@p|ppcoa@m|goes to the mitochondrion with carnitine
octcoa@p|palmcoa@m|goes to the mitochondrion with carnitine, then to β-oxidation
ffa@c|palm@c|the same fatty acid
palm@c|ffa@c|the same fatty acid
glc@l|glc@c|leaves the lysosome
gly@c|gly@m|enters the mitochondrion
acac@c|acac@m|enters the mitochondrion
fum@m|fum@c|is also in the cytosol
haem@c|haem@m|is in the two compartments
coq@c|coq@m|moves to the inner membrane
glucuronide@c|glucuronide@c|
`.trim().split('\n').map(l => l.split('|')).filter(b => b[0] !== b[1]).map(([a, b, note]) => ({ a, b, note }));

// Guided journeys. "on" lists the reactions that light up. "see" is the zone to look at.
const JOURNEYS = [
  { id: 'glucose', name: 'Follow one glucose', sub: 'From sugar to ATP', unit: ['ATP or GTP', 'NADH', 'FADH₂', 'CO₂'], steps: [
    ['Glucose is caught', 'One ATP adds a phosphate. Now the glucose cannot leave the cell.', 'glut hk', [-1, 0, 0, 0]],
    ['The main control point', 'Phosphofructokinase-1 uses a second ATP. This step sets the speed of glycolysis.', 'gpi pfk1', [-2, 0, 0, 0]],
    ['One sugar becomes two', 'Aldolase splits the sugar. From here, count each step two times.', 'aldo tpi', [-2, 0, 0, 0]],
    ['The energy comes back', 'Two NADH and four ATP form. The net gain is 2 ATP, without oxygen.', 'gapdh pgk pgm eno pk', [2, 2, 0, 0]],
    ['Into the mitochondrion', 'Two pyruvate go in. Pyruvate dehydrogenase releases two CO₂ and makes two NADH.', 'mpc pdh', [2, 4, 0, 2]],
    ['Two turns of the cycle', 'Four more carbons leave as CO₂. Most of the energy is now in NADH and FADH₂.', 'cs aco idh kgdh scs sdh fh mdh2', [4, 10, 2, 6]],
    ['Electrons move the protons', 'NADH and FADH₂ give electrons to the chain. Complexes I, III and IV push protons across the membrane.', 'c1 c2 c3 c4', [4, 0, 0, 6]],
    ['The protons make ATP', 'Protons return through ATP synthase and turn it. One glucose gives approximately 30 to 32 ATP in total.', 'c5 ant', ['30 to 32', 0, 0, 6], 'atp']] },
  { id: 'night', name: 'One night without food', sub: 'How the body keeps blood glucose', steps: [
    ['Glycogen opens first', 'Glucagon switches on glycogen phosphorylase in the liver.', 'gp dbr pgluc agl'],
    ['Glucose leaves the liver', 'Glucose-6-phosphatase removes the phosphate. Only liver and kidney can do this for the blood.', 'g6pase glut'],
    ['Fat tissue sends fuel', 'Low insulin starts lipolysis. Fatty acids and glycerol go into the blood.', 'atgl hsl mgll alb'],
    ['The liver burns fat', 'Low malonyl-CoA opens CPT-I. β-Oxidation makes much acetyl-CoA.', 'acsl cpt1 cact cpt2 acad ech hadh thio'],
    ['New glucose starts', 'Acetyl-CoA switches on pyruvate carboxylase. Malate carries the carbon out of the mitochondrion.', 'pc dic mdh1 pepck'],
    ['The path goes up', 'The reversible steps of glycolysis run in reverse. Fructose-1,6-bisphosphatase goes around the control point.', 'eno pgm pgk gapdh aldo fbpase gpi g6pase', null, null, 'rev'],
    ['Ketone bodies form', 'Extra acetyl-CoA becomes ketone bodies. Heart, muscle and, later, the brain use them.', 'acat1 hmgcs2 hmgcl bdh1']] },
  { id: 'fat', name: 'Sugar becomes fat', sub: 'What a large meal does', steps: [
    ['Too much sugar', 'Insulin is high and glycogen is full. Glycolysis makes more pyruvate than the cell needs.', 'hk gpi pfk1 aldo gapdh pgk pgm eno pk'],
    ['Acetyl-CoA is trapped', 'Pyruvate dehydrogenase makes acetyl-CoA, which cannot leave the mitochondrion.', 'mpc pdh'],
    ['Citrate is the way out', 'Citrate crosses the membrane and splits in the cytosol.', 'cs cic acly'],
    ['The committed step', 'Acetyl-CoA carboxylase uses biotin to make malonyl-CoA. This also blocks fat breakdown.', 'acc'],
    ['A chain of 16 carbons', 'Fatty acid synthase uses 14 NADPH. The pentose phosphate pathway and malic enzyme supply them.', 'fasn me1 mdh1f g6pd pgd'],
    ['Fat goes to storage', 'Three fatty acids join glycerol 3-phosphate. VLDL carries the fat to adipose tissue.', 'gpat agpat lpin dgat vldls']] },
  { id: 'nitrogen', name: 'Follow one amino group', sub: 'From protein to urea', steps: [
    ['The amino group moves', 'Aminotransferases with vitamin B6 collect amino groups on glutamate.', 'alt2 got1n'],
    ['A safe carrier', 'Free ammonia is toxic to the brain. Glutamine carries it safely in the blood.', 'glul glnt gls'],
    ['Ammonia is released', 'Glutamate dehydrogenase releases ammonia in the mitochondrion of the liver.', 'gdh'],
    ['Ammonia is trapped', 'CPS I makes carbamoyl phosphate. It must have N-acetylglutamate.', 'nags cps1 otc'],
    ['The second nitrogen', 'Aspartate brings the second amino group. Fumarate leaves and returns to the citric acid cycle.', 'ornt ass asl fhc'],
    ['Urea leaves', 'Arginase releases urea, and ornithine starts again. One urea costs 4 high-energy bonds.', 'arg1 orntin']] },
  { id: 'red', name: 'The life of haem', sub: 'From glycine to bilirubin', steps: [
    ['It starts in the mitochondrion', 'Glycine joins succinyl-CoA. ALA synthase needs vitamin B6.', 'alas alaex'],
    ['Four rings become one', 'The cytosol joins eight ALA in total. Lead blocks the first of these steps.', 'alad hmbs uros urod'],
    ['Iron goes in', 'The last steps are again in the mitochondrion. Ferrochelatase adds iron.', 'cpox ppox fech haemx'],
    ['After 120 days', 'Macrophages open the ring. The colour changes from red to green to yellow.', 'hmox blvr bilt'],
    ['Out through bile', 'The liver adds two glucuronates. Bacteria in the gut make the brown colour of stools.', 'ugt1a1 mrp2 bacu sterc']] }
];
