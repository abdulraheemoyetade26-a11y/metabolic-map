// One record for each molecule: id | label on the map | name in ChEBI (- means a mixture or a large molecule) | other names | note
molecules(`
glc|Glucose|D-glucopyranose|sugar dextrose|The main sugar in blood. Red blood cells use only glucose for energy.
g6p|Glucose 6-phosphate|D-glucopyranose 6-phosphate|G6P|A main junction. It goes to glycolysis, glycogen, the pentose phosphate pathway or the uronic acid pathway.
f6p|Fructose 6-phosphate|keto-D-fructose 6-phosphate|F6P|The substrate of phosphofructokinase-1. It also starts the hexosamine pathway.
f26bp|Fructose 2,6-bisP|beta-D-fructofuranose 2,6-bisphosphate|F26BP F2,6BP|A signal, not a fuel. It switches glycolysis on and gluconeogenesis off.
fbp|Fructose 1,6-bisP|keto-D-fructose 1,6-bisphosphate|F16BP FBP|It activates pyruvate kinase further down the pathway. This is feed-forward control.
gap|Glyceraldehyde 3-P|D-glyceraldehyde 3-phosphate|G3P GAP|One glucose gives two of these. From here, each step occurs two times.
dhap|Dihydroxyacetone-P|dihydroxyacetone phosphate|DHAP|A junction for glycolysis, fructose and glycerol from fat.
g3p|Glycerol 3-phosphate|sn-glycerol 3-phosphate|glycerophosphate|The backbone for fat. It connects sugar and fat.
glycerol|Glycerol|glycerol||The part of fat that can become glucose in the liver.
bpg13|1,3-Bisphosphoglycerate|3-phospho-D-glyceroyl dihydrogen phosphate|1,3-BPG|A high-energy molecule. It gives its phosphate to ADP.
bpg23|2,3-Bisphosphoglycerate|2,3-bisphospho-D-glyceric acid|2,3-BPG DPG|It makes haemoglobin release more oxygen.
pg3|3-Phosphoglycerate|3-phospho-D-glyceric acid|3PG|It is also the start point for serine.
pg2|2-Phosphoglycerate|2-phospho-D-glyceric acid|2PG|
pep|Phosphoenolpyruvate|phosphoenolpyruvic acid|PEP|It has the highest-energy phosphate in glycolysis.
pyr|Pyruvate|pyruvic acid||A main junction. It can become lactate, alanine, oxaloacetate or acetyl-CoA.
lac|Lactate|(S)-lactic acid|lactic acid|Made when oxygen or mitochondria are not available. The liver can change it back to glucose.
ala|Alanine|L-alanine|Ala|It carries nitrogen from muscle to the liver.
oaa|Oxaloacetate|oxaloacetic acid|OAA|It joins acetyl-CoA to start the cycle. In fasting, the liver uses it to make glucose.
mal|Malate|(S)-malic acid||It can carry carbon and electrons across the inner mitochondrial membrane.
g1p|Glucose 1-phosphate|alpha-D-glucose 1-phosphate|G1P|
udpg|UDP-glucose|UDP-alpha-D-glucose|UDPG|The active form of glucose for glycogen, galactose and uronic acid pathways.
glycs|Glycogen chain|-|amylose primer|The straight α1→4 chain, before the branches form.
glycogen|Glycogen|-||The liver has approximately 100 g for blood glucose. Muscle has approximately 400 g for its own use.
ldex|Limit dextrin|-||Glycogen with short branches that phosphorylase cannot cut.
pgl6|6-Phosphogluconolactone|6-O-phosphono-D-glucono-1,5-lactone|6PGL|
pg6|6-Phosphogluconate|6-phospho-D-gluconic acid|6PG|
ru5p|Ribulose 5-phosphate|D-ribulose 5-phosphate|Ru5P|
r5p|Ribose 5-phosphate|D-ribofuranose 5-phosphate|R5P|The sugar for nucleotides, DNA and RNA.
xu5p|Xylulose 5-phosphate|D-xylulose 5-phosphate|Xu5P|
s7p|Sedoheptulose 7-P|sedoheptulose 7-phosphate|S7P|
e4p|Erythrose 4-phosphate|D-erythrose 4-phosphate|E4P|
prpp|PRPP|5-O-phosphono-alpha-D-ribofuranosyl diphosphate|phosphoribosyl pyrophosphate|The active form of ribose. Purines, pyrimidines and NAD⁺ use it.
sorb|Sorbitol|D-glucitol|glucitol|It cannot leave the cell easily, so it pulls in water.
fru|Fructose|D-fructopyranose||From fruit, honey and sucrose.
f1p|Fructose 1-phosphate|D-fructofuranose 1-phosphate|F1P|
glald|Glyceraldehyde|D-glyceraldehyde||
man|Mannose|D-mannopyranose||
man6p|Mannose 6-phosphate|D-mannopyranose 6-phosphate|M6P|It also marks enzymes that must go to the lysosome.
gln6p|Glucosamine 6-phosphate|2-amino-2-deoxy-D-glucopyranose 6-phosphate|GlcN6P|
glcnac6p|GlcNAc 6-phosphate|N-acetyl-D-glucosamine 6-phosphate|N-acetylglucosamine 6-phosphate|
udpglcnac|UDP-GlcNAc|UDP-N-acetyl-alpha-D-glucosamine|UDP-N-acetylglucosamine|It builds glycoproteins and glycosaminoglycans. It also senses nutrients.
galol|Galactitol|galactitol|dulcitol|It collects in the lens and causes cataracts.
gal|Galactose|D-galactopyranose||From the lactose of milk.
gal1p|Galactose 1-phosphate|alpha-D-galactose 1-phosphate|Gal1P|It is toxic to the liver, brain and kidney when it collects.
udpgal|UDP-galactose|UDP-alpha-D-galactose||
lactose|Lactose|lactose|milk sugar|
udpga|UDP-glucuronate|UDP-alpha-D-glucuronic acid|UDPGA|It makes bilirubin, drugs and steroids soluble in water.
glca|Glucuronate|D-glucopyranuronic acid|glucuronic acid|
gulonate|L-Gulonate|L-gulonic acid||
lxylulose|L-Xylulose|L-xylulose||
xylitol|Xylitol|xylitol||
dxylulose|D-Xylulose|D-xylulose||
ascorbate|Vitamin C|L-ascorbic acid|ascorbate ascorbic acid|It keeps iron and copper enzymes active. Humans must eat it.
glucuronide|Glucuronide|-|conjugate|Soluble in water. It leaves in urine or bile.
cit|Citrate|citric acid||It continues the cycle, or it carries acetyl-CoA carbon to the cytosol. It inhibits phosphofructokinase-1.
accoa|Acetyl-CoA|acetyl-CoA|acetyl coenzyme A|A main junction for sugar, fat and amino acids. It cannot cross the inner mitochondrial membrane. In humans it gives no net glucose.
icit|Isocitrate|isocitric acid||
akg|α-Ketoglutarate|2-oxoglutaric acid|alpha ketoglutarate AKG 2-oxoglutarate|It connects the citric acid cycle to glutamate and nitrogen.
scoa|Succinyl-CoA|succinyl-CoA||It connects the citric acid cycle to haem, odd-chain fat and four amino acids.
suc|Succinate|succinic acid||Its electrons enter the chain at Complex II.
fum|Fumarate|fumaric acid||The urea cycle, purine synthesis and tyrosine breakdown also make it.
nadh|NADH|NADH||It brings electrons from many pathways to Complex I.
coq|Coenzyme Q|coenzyme Q10|ubiquinone CoQ|It moves in the membrane and collects electrons from Complexes I and II.
cytc|Cytochrome c|-||A small protein that carries one electron. Its release also starts apoptosis.
o2|Oxygen|dioxygen|O2|The last electron acceptor.
h2o|Water|water|H2O|
adp|ADP|ADP|adenosine diphosphate|When ADP increases, the electron transport chain becomes faster. This is respiratory control.
atp|ATP|ATP|adenosine triphosphate|The energy currency of the cell. A person makes approximately their body weight of ATP each day.
asp|Aspartate|L-aspartic acid|Asp|It gives nitrogen to urea, purines and pyrimidines.
palm|Palmitate (C16)|hexadecanoic acid|palmitic acid fatty acid|The product of fatty acid synthase.
palmcoa|Palmitoyl-CoA|palmitoyl-CoA|fatty acyl-CoA|The active form of a fatty acid.
palmcar|Palmitoylcarnitine|O-palmitoyl-L-carnitine|acylcarnitine|Long chains cross the inner membrane in this form.
enoyl|trans-Enoyl-CoA|(E)-hexadec-2-enoyl-CoA||
hydroxya|3-Hydroxyacyl-CoA|(S)-3-hydroxypalmitoyl-CoA||
ketoa|3-Ketoacyl-CoA|3-oxopalmitoyl-CoA||
ppcoa|Propionyl-CoA|propionyl-CoA||From odd-chain fat, valine, isoleucine, methionine and threonine.
dmmcoa|D-Methylmalonyl-CoA|(S)-methylmalonyl-CoA|methylmalonyl|
lmmcoa|L-Methylmalonyl-CoA|(R)-methylmalonyl-CoA|methylmalonyl|It collects when vitamin B12 is low.
aacoa|Acetoacetyl-CoA|acetoacetyl-CoA||
hmgcoa|HMG-CoA|CHEBI:43074|hydroxymethylglutaryl|In mitochondria it gives ketone bodies. In the cytosol it gives cholesterol.
acac|Acetoacetate|acetoacetic acid|ketone body|
bhb|β-Hydroxybutyrate|(R)-3-hydroxybutyric acid|beta hydroxybutyrate ketone body|The main ketone body in blood.
acetone|Acetone|acetone||
malcoa|Malonyl-CoA|malonyl-CoA||It builds fat. It also stops fat from entering the mitochondrion.
stcoa|Stearoyl-CoA|stearoyl-CoA||
olcoa|Oleoyl-CoA|CHEBI:57387||
linole|Linoleate (essential)|linoleic acid|omega 6 essential fatty acid|Humans must eat it. Deficiency causes dermatitis (phrynoderma).
ggla|γ-Linolenate|gamma-linolenic acid||
dgla|Dihomo-γ-linolenate|all-cis-icosa-8,11,14-trienoic acid|DGLA|
aa|Arachidonate|arachidonic acid|AA|The start point for prostaglandins, thromboxanes and leukotrienes.
lpa|Lysophosphatidate|1-palmitoyl-sn-glycerol 3-phosphate|LPA|
pa|Phosphatidate|1,2-dihexadecanoyl-sn-glycerol-3-phosphate|PA phosphatidic acid|A junction between fat and phospholipids.
dag|Diacylglycerol|1,2-dipalmitoyl-sn-glycerol|DAG|It gives fat or phospholipids. It is also a signal.
tag|Triacylglycerol|tripalmitin|TAG triglyceride fat|The main energy store: approximately 9 kcal in each gram.
mag|Monoacylglycerol|2-palmitoylglycerol|MAG|
ffa|Fatty acids|-|FFA free fatty acid|Shown as palmitate. They supply energy to muscle, heart and liver in fasting.
chol|Choline|choline||
pcho|Phosphocholine|phosphocholine||
cdpc|CDP-choline|CDP-choline||
pc|Phosphatidylcholine|1,2-dihexadecanoyl-sn-glycero-3-phosphocholine|lecithin PC DPPC|The most common membrane phospholipid. The dipalmitoyl form is lung surfactant.
pe|Phosphatidylethanolamine|CHEBI:73127|cephalin PE|
cdpdag|CDP-diacylglycerol|-||
ptdins|Phosphatidylinositol|CHEBI:72835|PI|
pip2|PIP₂|1-phosphatidyl-1D-myo-inositol 4,5-bisphosphate|PIP2|
ip3|IP₃|1D-myo-inositol 1,4,5-trisphosphate|IP3 inositol trisphosphate|It releases Ca²⁺ from the endoplasmic reticulum.
clp|Cardiolipin|-||A phospholipid of the inner mitochondrial membrane.
ser|Serine|L-serine|Ser|It gives one-carbon groups, sphingolipids and cysteine.
kds|3-Ketosphinganine|3-dehydrosphinganine||
cer|Ceramide|N-hexadecanoylsphingosine||The base of all sphingolipids.
sm|Sphingomyelin|N-hexadecanoylsphingosine-1-phosphocholine||
gluccer|Glucosylceramide|beta-D-glucosyl-N-hexadecanoylsphingosine|glucocerebroside|
gm2|Gangliosides (GM2)|-||
pgh2|PGH₂|prostaglandin H2|prostaglandin|
pge2|PGE₂|prostaglandin E2|prostaglandin|
pgi2|Prostacyclin (PGI₂)|prostaglandin I2||
txa2|Thromboxane A₂|thromboxane A2|TXA2|
pgf2a|PGF₂α|CHEBI:15553|prostaglandin|
hpete|5-HPETE|5(S)-HPETE||
lta4|Leukotriene A₄|leukotriene A4|LTA4|
ltb4|Leukotriene B₄|leukotriene B4|LTB4|
ltc4|Leukotriene C₄|leukotriene C4|LTC4|
ltd4|Leukotriene D₄|leukotriene D4|LTD4|
lte4|Leukotriene E₄|leukotriene E4|LTE4|
mva|Mevalonate|(R)-mevalonic acid||
mvapp|Mevalonate-PP|(R)-5-diphosphomevalonic acid||
ipp|Isopentenyl-PP|isopentenyl diphosphate|IPP|
dmapp|Dimethylallyl-PP|prenyl diphosphate|DMAPP|
fpp|Farnesyl-PP|2-trans,6-trans-farnesyl diphosphate|FPP|
sqle|Squalene|squalene||
lanos|Lanosterol|lanosterol||
dhc7|7-Dehydrocholesterol|cholesta-5,7-dien-3beta-ol|7DHC|The last step before cholesterol. In the skin, sunlight changes it to vitamin D₃.
chl|Cholesterol|cholesterol||A part of membranes. It gives bile acids and steroid hormones.
hc7|7α-Hydroxycholesterol|7alpha-hydroxycholesterol||
cholate|Cholic acid|cholic acid||
cdca|Chenodeoxycholic acid|chenodeoxycholic acid||
gca|Glycocholic acid|glycocholic acid|bile salt|
dca|Deoxycholic acid|deoxycholic acid||
chle|Cholesteryl ester|cholesteryl oleate||
cm|Chylomicron|-||Carries dietary fat. ApoB-48.
cmr|Chylomicron remnant|-||
ldl|LDL|-|low density lipoprotein|Carries cholesterol to the tissues. ApoB-100. Oxidised LDL makes foam cells and atherosclerosis.
idl|IDL|-||
vldl|VLDL|-|very low density lipoprotein|Carries fat from the liver. ApoB-100.
hdl|HDL|-|high density lipoprotein|Carries cholesterol back to the liver. ApoA-I.
preg|Pregnenolone|pregnenolone||
prog|Progesterone|progesterone||It keeps the lining of the uterus in pregnancy.
doc|11-Deoxycorticosterone|11-deoxycorticosterone|DOC|
corticost|Corticosterone|corticosterone||
aldo|Aldosterone|aldosterone||It keeps sodium and removes potassium.
ohpreg|17-OH-Pregnenolone|17alpha-hydroxypregnenolone||
ohprog|17-OH-Progesterone|17alpha-hydroxyprogesterone||It is the screening test for 21-hydroxylase deficiency.
dcort|11-Deoxycortisol|CHEBI:28324||
cortisol|Cortisol|cortisol|hydrocortisone|The stress hormone. It increases gluconeogenesis.
dhea|DHEA|dehydroepiandrosterone||
adione|Androstenedione|androst-4-ene-3,17-dione||
testo|Testosterone|testosterone||
dht|Dihydrotestosterone|17beta-hydroxy-5alpha-androstan-3-one|DHT|
e1|Oestrone|estrone|estrone E1|
e2|Oestradiol|17beta-estradiol|estradiol E2|
asn|Asparagine|L-asparagine|Asn|
glu|Glutamate|L-glutamic acid|Glu|The nitrogen hub. Most amino groups pass through it.
gln|Glutamine|L-glutamine|Gln|The safe carrier of ammonia. It is the main fuel of the intestine.
nh3|Ammonia|ammonia|NH3 ammonium|Toxic to the brain. The liver changes it to urea.
gly|Glycine|glycine|Gly|It goes to haem, purines, creatine, glutathione and bile salts.
thr|Threonine|L-threonine|Thr|
kb2|α-Ketobutyrate|2-oxobutanoic acid|alpha ketobutyrate|
cp|Carbamoyl phosphate|carbamoyl phosphate||
citr|Citrulline|L-citrulline||
orn|Ornithine|L-ornithine||It starts the urea cycle and also gives polyamines.
argsuc|Argininosuccinate|CHEBI:15682||
arg|Arginine|L-arginine|Arg|It gives urea, nitric oxide and creatine.
urea|Urea|urea||The safe form of nitrogen. It leaves in urine.
nag|N-Acetylglutamate|N-acetyl-L-glutamic acid|NAG|The switch of the urea cycle.
pro|Proline|L-proline|Pro|
p5c|Pyrroline 5-carboxylate|(S)-1-pyrroline-5-carboxylic acid|P5C|
his|Histidine|L-histidine|His|
urocan|Urocanate|trans-urocanic acid||
figlu|FIGLU|N-formimidoyl-L-glutamic acid|formiminoglutamate|
ssa|Succinate semialdehyde|succinic semialdehyde||
gaba|GABA|gamma-aminobutyric acid||The main inhibitory neurotransmitter of the brain.
leu|Leucine|L-leucine|Leu|Purely ketogenic.
kic|α-Ketoisocaproate|4-methyl-2-oxopentanoic acid||
ivcoa|Isovaleryl-CoA|isovaleryl-CoA||
mccoa|3-Methylcrotonyl-CoA|3-methylbut-2-enoyl-CoA||
val|Valine|L-valine|Val|
kiv|α-Ketoisovalerate|3-methyl-2-oxobutanoic acid||
ibcoa|Isobutyryl-CoA|isobutyryl-CoA||
ile|Isoleucine|L-isoleucine|Ile|
kmv|α-Keto-methylvalerate|(S)-3-methyl-2-oxovaleric acid||
mbcoa|2-Methylbutyryl-CoA|(S)-2-methylbutanoyl-CoA||
lys|Lysine|CHEBI:18019|Lys|Purely ketogenic.
aaa|α-Aminoadipate|L-2-aminoadipic acid||
glutcoa|Glutaryl-CoA|glutaryl-CoA||
crotcoa|Crotonyl-CoA|crotonoyl-CoA||
phe|Phenylalanine|L-phenylalanine|Phe|
ppyr|Phenylpyruvate|keto-phenylpyruvic acid||
tyr|Tyrosine|L-tyrosine|Tyr|It gives catecholamines, melanin and thyroid hormones.
hpp|OH-Phenylpyruvate|4-hydroxyphenylpyruvic acid||
hga|Homogentisate|homogentisic acid||
maa|Maleylacetoacetate|4-maleylacetoacetic acid||
faa|Fumarylacetoacetate|4-fumarylacetoacetic acid||
paa|Phenylacetate|phenylacetic acid||
fol|Folic acid|folic acid|vitamin B9 folate|From green vegetables, or as a tablet before and during pregnancy.
dhf|Dihydrofolate|dihydrofolic acid|DHF|
thf|Tetrahydrofolate|(6S)-5,6,7,8-tetrahydrofolic acid|THF|The active carrier of one-carbon groups.
mthf|Methylene-THF|(6R)-5,10-methylenetetrahydrofolic acid|5,10-methylene-THF|It makes thymidylate, or becomes methyl-THF.
methf|5-Methyl-THF|(6S)-5-methyltetrahydrofolic acid|methylfolate|
fthf|10-Formyl-THF|(6R)-10-formyltetrahydrofolic acid|N10-formyl-THF|
dump|dUMP|dUMP||
dtmp|dTMP|dTMP|thymidylate|A building block that only DNA uses.
hcy|Homocysteine|L-homocysteine||A high level is a risk factor for vessel disease.
met|Methionine|L-methionine|Met|
sam|SAM|S-adenosyl-L-methionine|S-adenosylmethionine|The main methyl donor.
sah|SAH|S-adenosyl-L-homocysteine||
cysta|Cystathionine|L-cystathionine||
cys|Cysteine|L-cysteine|Cys|It gives glutathione, taurine and sulphate.
betaine|Betaine|glycine betaine||
taur|Taurine|taurine||
so4|Sulphate|sulfuric acid|sulfate|
phpyr|3-P-Hydroxypyruvate|3-phosphonooxypyruvic acid||
pser|Phosphoserine|O-phospho-L-serine||
glyox|Glyoxylate|glyoxylic acid||
oxal|Oxalate|oxalic acid||
co2nh3|CO₂ and NH₃|-||
pra|Phosphoribosylamine|5-phospho-beta-D-ribosylamine||
aicar|AICAR|AICA ribonucleotide|ZMP|
imp|IMP|IMP|inosine monophosphate|The first purine. It branches to AMP and GMP.
xmp|XMP|5'-xanthylic acid||
gmp|GMP|guanosine 5'-monophosphate||
amps|Adenylosuccinate|N(6)-(1,2-dicarboxyethyl)-AMP||
amp|AMP|adenosine 5'-monophosphate||A sign of low energy in the cell.
hyp|Hypoxanthine|hypoxanthine||
gua|Guanine|guanine||
ade|Adenine|adenine||
gdp|GDP|GDP||
dgdp|dGDP|dGDP||
dadp|dADP|dADP||
ado|Adenosine|adenosine||
ino|Inosine|inosine||
xan|Xanthine|9H-xanthine||
urate|Uric acid|7,9-dihydro-1H-purine-2,6,8(3H)-trione|urate|High levels cause gout. Crystals form in joints and kidneys.
guo|Guanosine|guanosine||
casp|Carbamoyl aspartate|N-carbamoyl-L-aspartic acid||
dho|Dihydroorotate|(S)-dihydroorotic acid||
oro|Orotate|orotic acid||It is high in orotic aciduria and in OTC deficiency.
omp|OMP|orotidine 5'-phosphate||
ump|UMP|uridine 5'-monophosphate||
udp|UDP|UDP||
utp|UTP|UTP||
ctp|CTP|CTP||
dudp|dUDP|dUDP||
ura|Uracil|uracil||
bala|β-Alanine|beta-alanine||It also builds carnosine and coenzyme A.
thy|Thymine|thymine||
baiba|β-Aminoisobutyrate|3-aminoisobutyric acid||
ala5|ALA|5-aminolevulinic acid|aminolevulinic acid|
pbg|Porphobilinogen|porphobilinogen|PBG|
hmb|Hydroxymethylbilane|preuroporphyrinogen||
uro3|Uroporphyrinogen III|uroporphyrinogen III||
copro3|Coproporphyrinogen III|coproporphyrinogen III||
ppgen|Protoporphyrinogen IX|protoporphyrinogen||
ppix|Protoporphyrin IX|protoporphyrin||
haem|Haem|heme b|heme|Iron in a ring of four pyrroles. It binds oxygen in haemoglobin.
bilv|Biliverdin|biliverdin||
bili|Bilirubin|bilirubin IXalpha||Unconjugated bilirubin can enter the brain of a newborn.
bdg|Bilirubin diglucuronide|bis(beta-glucosyluronic acid)bilirubin|conjugated bilirubin|
ubg|Urobilinogen|D-urobilinogen||
sbl|Stercobilin|stercobilin||
dopa|L-DOPA|L-dopa|levodopa|
dopam|Dopamine|dopamine||
norad|Noradrenaline|(R)-noradrenaline|norepinephrine|
adr|Adrenaline|(R)-adrenaline|epinephrine|The hormone of quick stress. It breaks down glycogen and fat.
dopaq|DOPA-quinone|L-dopaquinone||
melanin|Melanin|-||The pigment of skin, hair and eyes.
mit|Monoiodotyrosine|3-iodo-L-tyrosine|MIT|
dit|Diiodotyrosine|3,5-diiodo-L-tyrosine|DIT|
t4|Thyroxine (T₄)|L-thyroxine|T4|
t3|T₃ (active)|3,3',5-triiodo-L-thyronine|triiodothyronine T3|
hva|Homovanillic acid|homovanillic acid|HVA|
mn|Metanephrine|metanephrine||
vma|Vanillylmandelic acid|vanillylmandelic acid|VMA|
rt3|Reverse T₃|3,3',5'-triiodothyronine||
trp|Tryptophan|L-tryptophan|Trp|
htp|5-Hydroxytryptophan|5-hydroxy-L-tryptophan||
sero|Serotonin|serotonin|5-HT|It controls mood, gut movement and platelets.
nas|N-Acetylserotonin|N-acetylserotonin||
melat|Melatonin|melatonin||
hiaa|5-HIAA|(5-hydroxyindol-3-yl)acetic acid||
kyn|Kynurenine|L-kynurenine||
hk|3-OH-Kynurenine|3-hydroxy-L-kynurenine||
haa|3-OH-Anthranilate|3-hydroxyanthranilic acid||
quin|Quinolinate|quinolinic acid||
nad_|NAD⁺|NAD(+)|nicotinamide adenine dinucleotide|The coenzyme from vitamin B3.
hista|Histamine|histamine||
mhista|Methylhistamine|CHEBI:29009||
ach|Acetylcholine|acetylcholine|ACh|
niacin|Niacin (B3)|nicotinic acid|nicotinic acid vitamin B3|
no|Nitric oxide|nitric oxide|NO|A gas that is a signal. It opens blood vessels.
gaa|Guanidinoacetate|guanidinoacetic acid||
creat|Creatine|creatine||
pcr|Creatine phosphate|N-phosphocreatine|phosphocreatine|
crn|Creatinine|creatinine||Its blood level increases when the kidneys fail.
putr|Putrescine|putrescine||
spd|Spermidine|spermidine||
spm|Spermine|spermine||
tml|Trimethyllysine|CHEBI:17311||
bbet|γ-Butyrobetaine|4-(trimethylammonio)butanoate||
carnitine|Carnitine|(R)-carnitine|L-carnitine|It carries long fatty acids into the mitochondrion. Red meat supplies much of it.
ggc|γ-Glutamylcysteine|CHEBI:17515||
gsh|Glutathione (GSH)|glutathione||The main antioxidant of the cell: glutamate, cysteine and glycine.
gssg|Oxidised glutathione|glutathione disulfide|GSSG|
so|Superoxide|superoxide||
h2o2|Hydrogen peroxide|hydrogen peroxide||
hocl|Hypochlorous acid|hypochlorous acid||
drug|Drug or poison|-|xenobiotic|
drugoh|Hydroxylated drug|-||
sulfate|Sulphate conjugate|-||
para|Paracetamol|paracetamol|acetaminophen|
napqi|NAPQI (toxic)|N-acetyl-1,4-benzoquinone imine||
paraconj|Safe conjugates|-||
merc|Glutathione conjugate|-||
etoh|Alcohol (ethanol)|ethanol|ethanol|
acald|Acetaldehyde|acetaldehyde||It causes flushing, nausea and tissue damage.
acetate|Acetate|acetic acid||
paps|PAPS|3'-phospho-5'-adenylyl sulfate|active sulphate|
d3|Vitamin D₃|calciol|cholecalciferol|
d25|25-OH vitamin D₃|calcidiol|calcidiol|
d125|Calcitriol|calcitriol|1,25-dihydroxyvitamin D|It increases calcium absorption from the gut.
d24|24,25-(OH)₂ vitamin D|(24R)-24,25-dihydroxycalciol||
ca|Calcium in blood|calcium(2+)|Ca2+|
cabone|Bone mineral|-|hydroxyapatite|Bone holds approximately 99% of body calcium.
bcar|β-Carotene|beta-carotene|carotene red palm oil|
retal|Retinal|all-trans-retinal||
retol|Retinol|all-trans-retinol|vitamin A|
reste|Retinyl ester (store)|all-trans-retinyl palmitate||
ra|Retinoic acid|all-trans-retinoic acid||
rhod|Rhodopsin|-||
rbp|Retinol in blood|-||
kq|Vitamin K (quinone)|phylloquinone|phytomenadione|From green leaves and gut bacteria.
kh2|Vitamin K hydroquinone|phyllohydroquinone||
ko|Vitamin K epoxide|2,3-epoxyphylloquinone||
gluf|Factors II, VII, IX, X|-|clotting factors|They are not active before γ-carboxylation.
glaf|Active clotting factors|-||They bind Ca²⁺ and platelet membranes.
fe3|Ferric iron (Fe³⁺)|iron(3+)|Fe3+|
fe2|Ferrous iron (Fe²⁺)|iron(2+)|Fe2+|
hfe|Haem iron (meat)|-||
ferritin|Ferritin|-||
tf|Transferrin iron|-||Normally approximately 30% full.
hsid|Haemosiderin|-||
vlc|Very-long fatty acid|hexacosanoic acid|VLCFA C26|
vlccoa|Very-long acyl-CoA|hexacosanoyl-CoA||
octcoa|Shorter acyl-CoA|octanoyl-CoA||
phyt|Phytanic acid|phytanic acid||From dairy products and animal fat.
prist|Pristanic acid|pristanic acid||
`);
