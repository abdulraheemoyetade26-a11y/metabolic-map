// Vitamins and minerals that have their own pathway, and the fuel cycles between organs.
zone('vitd', 'Vitamin D and calcium', { fam: 'micro', comp: 'b', at: 'BCH 305, 7.1 and 8.1.2, pages 246 to 247' },
`dhc7@s 0 0; d3 0 1; d25@e 0 2; d125@m 0 3.2; d24@m 1 3.2; ca@u 0 5; ca 0 6.2; cabone 1 6.2`, [
['uvb', 'dhc7@s > d3', 'Sunlight (UVB)', { ne: 1, f: 'Ultraviolet B light and heat in the skin', one: 'The skin makes vitamin D₃ without an enzyme.', clin: 'Too little sunlight or calcium causes rickets in children and osteomalacia in adults.' }],
['cyp2r1', 'd3 > d25@e', '25-Hydroxylase', { f: 'Vitamin D 25-hydroxylase', ec: '1.14.14.24', g: 'CYP2R1', c: 'O2 + NADPH > H2O + NADP', cf: 'haem', one: 'Occurs in the liver. The product is the blood test for vitamin D status.' }],
['cyp27b1', 'd25@e > d125@m', '1α-Hydroxylase', { f: '25-Hydroxyvitamin D 1α-hydroxylase', ec: '1.14.15.18', g: 'CYP27B1', c: 'O2 + NADPH > H2O + NADP', cf: 'haem', rl: 1, one: 'Occurs in the kidney. It makes calcitriol, the active hormone.', act: 'Parathyroid hormone and low phosphate.', inh: 'FGF23 and calcitriol.', clin: 'In kidney failure, calcitriol is low and bones become weak.' }],
['cyp24', 'd125@m > d24@m', '24-Hydroxylase', { ec: '1.14.15.16', g: 'CYP24A1', c: 'O2 + NADPH > H2O + NADP', cf: 'haem', one: 'Inactivates vitamin D.', act: 'Calcitriol.' }],
['trpv6', 'ca@u > ca', 'Calcium uptake', { t: 1, f: 'Calcium absorption (TRPV6 and calbindin)', g: 'TRPV6 S100G', one: 'The intestine takes up calcium.', act: 'Calcitriol. Lactose and acid help.', inh: 'Phytates, oxalates and fat that is not absorbed.' }],
['bone', 'cabone > ca', 'Bone resorption', { t: 1, r: 1, f: 'Calcium and phosphate exchange with bone', one: 'Parathyroid hormone moves calcium from bone to blood. Calcitonin does the opposite.', clin: 'Low phosphate is dangerous in refeeding syndrome.' }],
]);

zone('vita', 'Vitamin A', { fam: 'micro', comp: 'c', at: 'BCH 305, 8.1.1, page 247' },
`bcar 0 0; retal 0 1; retol 0 2; reste 0 3; ra 1 1; rhod 1 0; retol#2 1 2.4; rbp@b 1 3.4`, [
['bco1', 'bcar > retal', 'β-Carotene cleavage', { f: 'β-Carotene 15,15\'-dioxygenase', ec: '1.13.11.63', g: 'BCO1', c: 'O2 > retal', cf: 'fe', one: 'Red palm oil gives β-carotene. One molecule gives two retinal.' }],
['rdh', 'retal > retol', 'Retinal reductase', { f: 'Retinol dehydrogenase', ec: '1.1.1.300', g: 'RDH12 RDH11', c: 'NADPH > NADP', r: 1, one: 'Changes retinal to retinol in the two directions.' }],
['aldh1a', 'retal > ra', 'Retinal DH', { f: 'Retinal dehydrogenase', ec: '1.2.1.36', g: 'ALDH1A1 ALDH1A2', c: 'NAD + H2O > NADH', one: 'Makes retinoic acid, which controls genes for growth and epithelium.', clin: 'Vitamin A in excess can harm a fetus.' }],
['rho', 'retal > rhod', 'With opsin', { ne: 1, f: '11-cis-Retinal joins opsin', g: 'RHO', one: 'Rhodopsin lets the eye see in low light.', clin: 'Deficiency causes night blindness, Bitot spots and keratomalacia. It is a major cause of blindness in children.' }],
['lrat', 'retol > reste', 'LRAT', { f: 'Lecithin retinol acyltransferase', ec: '2.3.1.135', g: 'LRAT', c: 'pc > lysolecithin', nb: 'The acyl chain varies.', one: 'The liver stores vitamin A as esters.' }],
['rbp4', 'retol#2 > rbp@b', 'Retinol-binding protein', { t: 1, lab: 'RBP4', f: 'Transport on retinol-binding protein', g: 'RBP4 TTR', one: 'Zinc and protein deficiency reduce this transport.' }],
]);

zone('vitk', 'Vitamin K cycle', { fam: 'micro', comp: 'e', at: 'BCH 305, 8.1.4, page 247' },
`kq 0 0; kh2 1 0; ko 1 1.3; gluf 2 0; glaf 2 1.3`, [
['vkorq', 'kq > kh2', 'Quinone reductase', { f: 'Vitamin K quinone reductase (VKORC1 and others)', ec: '1.17.4.4', g: 'VKORC1', c: '2 e⁻ + 2 H⁺ >', one: 'Makes the active form of vitamin K.', inh: 'Warfarin.' }],
['ggcx', 'kh2 > ko', 'γ-Carboxylase', { f: 'γ-Glutamyl carboxylase', ec: '4.1.1.90', g: 'GGCX', c: 'O2 > H2O', one: 'The energy of vitamin K drives the carboxylation of clotting factors.', cf: 'vitk' }],
['vkor', 'ko > kq', 'VKOR', { f: 'Vitamin K epoxide reductase', ec: '1.17.4.4', g: 'VKORC1', c: '2 e⁻ + 2 H⁺ > H2O', cf: 'vitk', one: 'Uses vitamin K again.', inh: 'Warfarin.', clin: 'Vitamin K reverses warfarin slowly.' }],
['gla', 'gluf > glaf', 'γ-Carboxylase', { same: 'ggcx', c: 'CO2 >', cf: 'vitk', one: 'Factors II, VII, IX, X and proteins C and S need this change to bind Ca²⁺.', clin: 'Newborns have low vitamin K. An injection at birth prevents bleeding.' }],
]);

zone('iron', 'Iron', { fam: 'micro', comp: 'c', at: 'BCH 305, 3.1, page 245' },
`fe3@u 0 0; fe2@u 0 1; hfe@u 1 1; fe2 0 2.3; ferritin 1 2.3; fe2@b 0 3.6; tf@b 0 4.6; fe2#2 0 5.8; haem@m 0 7; hsid 1 5.8`, [
['cybrd', 'fe3@u > fe2@u', 'Dcytb', { f: 'Duodenal ferric reductase (cytochrome b reductase 1)', ec: '7.2.1.3', g: 'CYBRD1', c: 'e⁻ >', cf: 'ascorbate haem', one: 'Changes ferric iron to ferrous iron.', act: 'Vitamin C and gastric acid help.', inh: 'Tea, phytates, calcium and antacids decrease absorption.' }],
['dmt1', 'fe2@u > fe2', 'DMT1', { t: 1, f: 'Divalent metal transporter 1', g: 'SLC11A2', one: 'Brings iron into the duodenal cell.' }],
['hcp', 'hfe@u > fe2', 'Haem uptake', { multi: 1, f: 'Haem iron uptake, then haem oxygenase', g: 'HMOX1', one: 'Iron from meat is absorbed better than iron from plants.' }],
['fth', 'fe2 > ferritin', 'Storage', { t: 1, r: 1, f: 'Storage in ferritin', g: 'FTH1 FTL', one: 'Serum ferritin shows the iron stores.' }],
['fpn', 'fe2 > fe2@b', 'Ferroportin', { t: 1, f: 'Ferroportin', g: 'SLC40A1', one: 'The only exit for iron from cells.', inh: 'Hepcidin, the main control hormone.', clin: 'Inflammation increases hepcidin and causes anaemia of chronic disease. In haemochromatosis, hepcidin is low and iron collects.' }],
['heph', 'fe2@b > tf@b', 'Hephaestin', { f: 'Hephaestin and ceruloplasmin, then binding to transferrin', ec: '1.16.3.1', g: 'HEPH CP TF', c: 'O2 > H2O', cf: 'cu', one: 'Changes iron to the ferric form for transferrin. Copper is necessary.' }],
['tfr', 'tf@b > fe2#2', 'Transferrin receptor', { t: 1, g: 'TFRC', one: 'Cells that make haemoglobin take up iron.', clin: 'In iron deficiency: low ferritin, high total iron-binding capacity, small pale red blood cells. Hookworm is a common cause in Nigeria.' }],
['hsid_', 'fe2#2 > hsid', 'Haemosiderin', { t: 1, f: 'Storage as haemosiderin', one: 'Occurs when there is too much iron.', clin: 'Frequent transfusions in sickle cell disease or thalassaemia cause iron overload.' }],
['fechi', 'fe2#2 > haem@m', 'Ferrochelatase', { same: 'fech', c: 'ppix > 2 H⁺', one: 'Iron enters haem in the mitochondrion.' }],
]);

zone('org', 'Fuel cycles between organs', { fam: 'carb', comp: 'b', at: 'BCH 208, 1.4.2 and 3.1.7, and BCH 303, 1.1, pages 227, 229 and 239' },
`glc@liv 0 0; pyr@liv 0 1.2; lac@liv 0 2.4; ala@liv .85 1.8; glc@b 1.75 0; lac 1.75 2.4; ala 1.75 1.8; glc@mus 3.5 0; pyr@mus 3.5 1.2; lac@mus 3.5 2.4; ala@mus 2.65 1.8`, [
['o1', 'glc@liv > glc@b', 'GLUT2', { same: 'glut', t: 1, one: 'The liver releases glucose.' }],
['o2', 'glc@b > glc@mus', 'GLUT4', { same: 'glut', t: 1, one: 'Muscle takes up glucose.' }],
['o3', 'glc@mus > pyr@mus', 'Glycolysis', { multi: 1, c: '2 ADP > 2 ATP', nb: 'One glucose gives two pyruvate.', f: 'Glycolysis in muscle', one: 'Muscle gets ATP quickly.' }],
['o4', 'pyr@mus > lac@mus', 'LDH', { same: 'ldh', c: 'NADH > NAD' }],
['o5', 'lac@mus > lac', 'MCT', { same: 'mct', t: 1 }],
['o6', 'lac > lac@liv', 'MCT', { same: 'mct', t: 1 }],
['o7', 'lac@liv > pyr@liv', 'LDH', { same: 'ldh', c: 'NAD > NADH' }],
['o8', 'pyr@liv > glc@liv', 'Gluconeogenesis', { multi: 1, c: '6 ATP > 6 ADP', nb: 'Two pyruvate give one glucose.', f: 'Gluconeogenesis in liver', one: 'The liver pays 6 high-energy phosphates for each glucose. Fat oxidation supplies this energy.' }],
['o9', 'pyr@mus > ala@mus', 'ALT', { same: 'alt', c: 'glu > akg' }],
['o10', 'ala@mus > ala', 'Release', { t: 1, f: 'Alanine release from muscle', one: 'Alanine carries nitrogen and carbon to the liver in fasting.' }],
['o11', 'ala > ala@liv', 'Uptake', { t: 1, f: 'Alanine uptake by the liver', one: 'The liver makes glucose from the carbon and urea from the nitrogen.' }],
['o12', 'ala@liv > pyr@liv', 'ALT', { same: 'alt', c: 'akg > glu' }],
]);

zone('perox', 'Other fatty acid oxidation', { fam: 'lipid', comp: 'p', at: 'BCH 209, 4.1.4, page 214' },
`vlc 0 0; vlccoa 0 1; octcoa 0 2; phyt 1 0; prist 1 1; ppcoa 1 2`, [
['acslv', 'vlc > vlccoa', 'VLC synthetase', { f: 'Very-long-chain acyl-CoA synthetase, after entry by ABCD1', ec: '6.2.1.3', g: 'SLC27A2 ABCD1', c: 'ATP + CoA > AMP + PPi', cf: 'mg', one: 'Chains longer than 22 carbons go to the peroxisome first.', clin: 'An ABCD1 defect is X-linked adrenoleukodystrophy.' }],
['acox', 'vlccoa > octcoa', 'Peroxisomal β-oxidation', { lab: 'β-Oxidation here', multi: 1, g: 'ACOX1', f: 'Peroxisomal β-oxidation', c: 'O2 + CoA > H2O2 + accoa', cf: 'fad', one: 'The first step makes hydrogen peroxide, not FADH₂ for the chain. Short products go to the mitochondrion.', clin: 'Peroxisomes are absent in Zellweger syndrome.' }],
['phyh', 'phyt > prist', 'α-Oxidation', { f: 'Phytanoyl-CoA hydroxylase, then a lyase and a dehydrogenase', ec: '1.14.11.18', g: 'PHYH HACL1', c: 'akg + O2 > suc + CO2', nb: 'Several steps. One carbon leaves as formate, then CO₂.', cf: 'fe tpp', one: 'Removes one carbon, because a methyl branch blocks β-oxidation.', clin: 'Its deficiency is Refsum disease: night blindness, neuropathy and ataxia. Treatment is a diet with little phytanic acid.' }],
['pristb', 'prist > ppcoa', 'β-Oxidation', { multi: 1, f: 'β-Oxidation of pristanic acid', g: 'ACOX3', one: 'Several steps, drawn as one.' }],
]);
