// Enzyme defects, poisons and drugs: name | type | reactions | molecules that rise | molecules that fall | what the person has
const BLOCKS = `
Von Gierke disease (type I)|defect|g6pase|g6p lac urate tag|glc@b|Severe fasting hypoglycaemia, large liver, gout. Glucagon does not raise the glucose.
Pompe disease (type II)|defect|gaa|glycogen||Glycogen collects in lysosomes. Infants have a large heart and weak muscles.
Cori disease (type III)|defect|agl|ldex|glc@b|Mild hypoglycaemia. Glycogen has very short branches. Gluconeogenesis is normal.
Andersen disease (type IV)|defect|gbe|glycs||Long chains without branches damage the liver.
McArdle disease (type V)|defect|gp|glycogen|g1p lac|Muscle cramps. Blood lactate does not increase on exercise.
Tarui disease (type VII)|defect|pfk1|f6p g6p glycogen|fbp lac|Cramps on exercise and mild haemolysis.
Pyruvate kinase deficiency|defect|pk|pep bpg23|pyr atp|Red blood cells lose ATP and break. 2,3-BPG increases, so oxygen goes to the tissues more easily.
G6PD deficiency|defect|g6pd|gssg h2o2|pgl6 gsh|Haemolysis after oxidant drugs, fava beans or infection. X-linked.
Hereditary fructose intolerance|defect|aldob|f1p|glc@b atp|Phosphate stays on fructose 1-phosphate. Thus ATP falls, and glucose falls after fruit.
Classic galactosaemia|defect|galt|gal1p gal galol|udpgal|Jaundice, cataracts and infection in a baby who drinks milk.
Pyruvate dehydrogenase deficiency|defect|pdh|pyr lac ala|accoa@m|Lactic acidosis and nerve damage. Treatment is a ketogenic diet, plus thiamine in some patients.
Thiamine deficiency|deficiency|pdh kgdh bckd tkt|pyr lac akg|accoa@m scoa|Beriberi and Wernicke encephalopathy. Glucose without thiamine can make it worse.
Arsenite poisoning|poison|pdh kgdh|pyr lac akg|accoa@m scoa|Arsenite binds lipoic acid.
Fluoroacetate poisoning|poison|aco|cit|icit akg|A rat poison. The body changes it to fluorocitrate.
Rotenone|poison|c1|nadh|coq atp|Complex I stops. Electrons from FADH₂ can still enter.
Cyanide or carbon monoxide|poison|c4|cytc nadh lac|atp h2o|Oxygen cannot accept electrons. Tissues use glycolysis and lactate increases. Badly processed cassava contains cyanide.
Oligomycin|poison|c5|nadh adp|atp|Protons cannot return, so the whole chain becomes slow.
2,4-Dinitrophenol|poison|ucp1||atp|Protons return without ATP synthesis. Oxygen use increases, and body temperature becomes dangerously high.
Carnitine or CPT-I deficiency|defect|cpt1|palmcoa|acac bhb accoa@m glc@b|Hypoglycaemia with low ketones during fasting.
MCAD deficiency|defect|acad|palmcoa palmcar|acac bhb glc@b|A child becomes very ill after a missed meal. Glucose and ketones are low.
Propionic acidaemia|defect|pcc|ppcoa gly nh3|dmmcoa|Vomiting, acidosis and high ammonia in a newborn.
Methylmalonic aciduria|defect|mut|lmmcoa ppcoa nh3|scoa|Occurs in enzyme deficiency or in vitamin B12 deficiency.
Statins|drug|hmgcr|hmgcoa|mva chl coq ldl|Cells make more LDL receptors, and blood LDL falls. Muscle pain is a possible effect.
Aspirin and other NSAIDs|drug|cox|aa|pgh2 pge2 pgi2 txa2|Less pain, fever and clotting. The stomach loses protection.
Corticosteroids|drug|pla2|pc|aa pgh2 lta4|They reduce prostaglandins and leukotrienes.
Familial hypercholesterolaemia|defect|ldlr|ldl||Xanthomas and early heart disease.
Lipoprotein lipase deficiency|defect|lpl lplv|cm vldl tag|ffa@b|Very high triacylglycerol, and pancreatitis.
21-Hydroxylase deficiency|defect|cyp21p cyp21o|ohprog prog adione testo|cortisol aldo doc|Salt loss and virilisation. The most common congenital adrenal hyperplasia.
11β-Hydroxylase deficiency|defect|cyp11b1 cyp11b1d|doc dcort testo|cortisol corticost|High blood pressure and virilisation.
OTC deficiency|defect|otc|nh3 cp@m oro gln|citr arg urea|High ammonia and high orotic acid. X-linked.
Citrullinaemia|defect|ass|citr nh3|argsuc arg|Citrulline is very high.
Argininosuccinic aciduria|defect|asl|argsuc nh3|arg fum|Brittle hair and high ammonia.
Phenylketonuria|defect|pah|phe ppyr paa|tyr dopa melanin|Mousy odour, fair skin, and intellectual disability without treatment.
Alkaptonuria|defect|hgd|hga|maa|Urine becomes dark on standing. Arthritis in adults.
Tyrosinaemia type I|defect|fah|faa maa ala5|fum acac|Liver and kidney failure. Nitisinone helps.
Maple syrup urine disease|defect|bckd|leu val ile kic kiv kmv|ivcoa|Sweet-smelling urine and encephalopathy in a newborn.
Homocystinuria|defect|cbs|hcy met|cysta cys|The lens moves down. Clots form.
Vitamin B12 deficiency|deficiency|mtr mut|hcy lmmcoa methf|met thf dtmp|Megaloblastic anaemia and spinal cord damage. Folate alone corrects the blood, but not the nerves.
Folate deficiency|deficiency|shmt mtr tymsd ftcd|hcy figlu dump|dtmp imp|Megaloblastic anaemia. Methylmalonic acid is normal, which separates it from B12 deficiency.
Methotrexate|drug|dhfr|dhf|thf dtmp imp|Stops DNA synthesis in cells that divide quickly. Folinic acid rescues normal cells.
5-Fluorouracil|drug|tymsd|dump|dtmp|Cancer cells cannot make thymidylate.
Allopurinol|drug|xo xo2|hyp xan|urate|Prevents gout.
Lesch-Nyhan syndrome|defect|hprt hprtg|hyp gua prpp urate|imp gmp|Gout, self-injury and movement disorder in a boy.
ADA deficiency (SCID)|defect|ada|ado dadp|ino|Severe infections from birth.
Hydroxyurea|drug|rnra rnrg rnru|adp|dadp dgdp dudp|Stops DNA synthesis. In sickle cell disease it increases fetal haemoglobin.
Orotic aciduria|defect|umps1 umps2|oro|ump ctp dtmp|Anaemia that does not respond to folate or B12. Uridine helps.
Lead poisoning|poison|alad fech|ala5 ppix|pbg haem|Abdominal pain, anaemia and basophilic stippling.
Acute intermittent porphyria|defect|hmbs|pbg ala5|hmb haem|Abdominal pain and mental symptoms. The skin is normal.
Porphyria cutanea tarda|defect|urod|uro3|copro3|Blisters on skin in sunlight.
Gilbert or Crigler-Najjar syndrome|defect|ugt1a1|bili|bdg|Unconjugated bilirubin increases.
Dubin-Johnson syndrome|defect|mrp2|bdg@e||Conjugated bilirubin increases. The liver is black.
Albinism|defect|tyrase||dopaq melanin|No pigment. The skin burns easily in the sun.
Disulfiram|drug|aldh2|acald|acetate|Alcohol then causes flushing and vomiting.
Paracetamol overdose|poison|gst|napqi|gsh|Glutathione is empty and liver cells die. N-acetylcysteine supplies cysteine for new glutathione.
Warfarin|drug|vkor vkorq|ko|kh2 glaf|Clotting factors stay inactive.
Organophosphate poisoning|poison|ache|ach|chol|Small pupils, saliva and paralysis.
Chronic granulomatous disease|defect|nox||so h2o2 hocl|Phagocytes cannot kill some bacteria and fungi.
`.trim().split('\n').map((l, i) => { const [name, kind, rx, up, down, note] = l.split('|'); return { id: 'b' + i, name, kind, rx: rx.split(' '), up: up ? up.split(' ') : [], down: down ? down.split(' ') : [], note }; });
