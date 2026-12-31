# Interactive Metabolic Map: Project Brief

**Builder:** Claude Code
**Syllabus source:** First MB Course Atlas (a private file, not in this repository), Biochemistry, pages 201 to 257
**First user:** the owner, for revision. Coursemates come second.

---

## 1. Summary in simple terms

We build **one website** that shows **one connected map** of metabolism.

- The user sees the full map and zooms in, as on a phone map.
- The user taps a reaction. A panel shows the enzyme, cofactor, regulation, energy and clinical link.
- The user searches "biotin". Every reaction that uses biotin lights up.
- The user selects "Fasting". Active routes light up and inactive routes fade.
- A few parts have a 3D view, for example adenosine triphosphate (ATP) synthase.

We store the biochemistry in **data files**. The website reads the files and draws the map. Claude Code never draws a pathway by hand.

> **Add data, and the map grows. The code stays the same.**

---

## 2. Decisions already made

| Question | Decision | Reason |
|---|---|---|
| Website or app? | Website that can be installed on a phone | One link for all devices, no app store |
| Must it work offline? | Yes, after the first visit | Mobile data is not always available |
| Server or login? | None in version 1 | Free to host, less to break |
| 2D or 3D? | Map in 2D, selected structures in 3D | Depth hides connections on a map |
| Separate pathway pages? | No. One map with filters | Integration is the purpose of the project |
| All at once? | One design, content added in phases | Each phase can be tested |

**Suggested tools:** TypeScript, Vite, React, Cytoscape.js (map), Mol* or Three.js (3D), Vitest (data tests), Playwright (screen tests). Claude Code can propose a different tool if it gives a clear reason.

---

## 3. How the connection works

### 3.1 Rules for molecules

1. **One molecule, one record.** Pyruvate has one record. All pathways point to it.
2. **One node for each compartment.** Mitochondrial acetyl coenzyme A (acetyl-CoA) and cytosolic acetyl-CoA are two nodes that share one record. This is essential: acetyl-CoA cannot cross the inner mitochondrial membrane, so the citrate shuttle must be visible.
3. **Common carriers are not hubs.** ATP, ADP, NAD+, NADH, NADP+, NADPH, FAD, FADH2, water, carbon dioxide, phosphate and free coenzyme A appear as small labels beside each reaction. If they were single nodes, every line would meet there and the map would be unreadable.
4. **A pathway is a list of reactions.** One reaction can belong to many pathways.
5. **Transport is also a reaction.** Shuttles and carriers have their own records.

```mermaid
flowchart LR
  subgraph Cytosol
    GLC[Glucose] --> G6P[Glucose 6-phosphate]
    G6P --> PPP[Pentose phosphate pathway]
    G6P --> GLY[Glycogen]
    G6P --> PYRc[Pyruvate]
    CITc[Citrate] --> ACc[Acetyl-CoA, cytosol]
    ACc --> FAS[Fatty acids and cholesterol]
  end
  subgraph Mitochondrion
    PYRm[Pyruvate] --> ACm[Acetyl-CoA, mitochondrion]
    ACm --> CITm[Citrate]
    CITm --> TCA[Rest of citric acid cycle]
    ACm --> KB[Ketone bodies]
  end
  PYRc -->|carrier| PYRm
  CITm -->|citrate shuttle| CITc
```

### 3.2 Example reaction record

```json
{
  "id": "pfk1",
  "name": "Phosphofructokinase-1 reaction",
  "enzyme": { "name": "Phosphofructokinase-1", "ec": "2.7.1.11" },
  "substrates": ["fructose-6-phosphate@cytosol"],
  "products": ["fructose-1,6-bisphosphate@cytosol"],
  "carriersIn": ["ATP"],
  "carriersOut": ["ADP"],
  "cofactors": ["Mg2+"],
  "vitamins": [],
  "reversible": false,
  "rateLimiting": true,
  "activators": ["AMP", "fructose-2,6-bisphosphate"],
  "inhibitors": ["ATP", "citrate", "H+"],
  "pathways": ["glycolysis"],
  "tissues": ["all"],
  "states": { "liver": { "fed": "up", "fasting": "down" } },
  "clinical": ["tarui-disease"],
  "atlas": [{ "code": "BCH 208", "topic": "1.2.1", "page": 227 }],
  "sources": [],
  "reviewStatus": "draft"
}
```

The builder must add at least one real source to each record. It must never invent a source or a database number. If it cannot find one, it leaves the field empty and keeps `reviewStatus` as `draft`.

---

## 4. Screens and functions

1. **Map:** pan, zoom and tap. Far zoom shows pathway names. Middle zoom shows molecules. Near zoom shows enzymes and carriers.
2. **Search:** molecule, enzyme, cofactor, vitamin, drug, disease or course code. It accepts abbreviations and small spelling errors.
3. **Reaction panel, in layers:**
   - Layer 1: one-line summary, enzyme, cofactor.
   - Layer 2: mechanism, regulation, energy, compartment.
   - Layer 3: clinical link, drugs and poisons, name origin, exam note, atlas page.
4. **Molecule panel:** structure, plus everything that enters and leaves it.
5. **Pathway filter:** highlight one or more pathways while the others fade.
6. **State switch:** fed, fasting, starvation, exercise, uncontrolled diabetes.
7. **Tissue switch:** liver, muscle, heart, brain, adipose tissue, red blood cell, kidney, intestine.
8. **Trace a route:** select a start and an end, for example alanine to glucose. The map shows the steps. It must obey direction and must not connect molecules through common carriers.
9. **Block an enzyme:** select an enzyme defect or poison. The map shows what rises before the block and what falls after it. Use reviewed data, not a guess.
10. **Quiz mode:** hide enzyme or cofactor names and ask the user to supply them.

---

## 5. Rules that prevent broken diagrams

1. Pathway positions are fixed and saved in a layout file. No random layout at run time.
2. Map labels have a maximum of 24 characters. Longer names go in the panel.
3. Labels must not overlap each other or cover arrows at the standard zoom levels.
4. Panel text is real page text. It is never inside an image.
5. Subscripts, superscripts and Greek letters display correctly.
6. Colour is never the only signal. Use line style or an icon also.
7. Test at 360, 768 and 1440 pixels wide, in light and dark mode.
8. The builder must take screenshots, look at them, and correct faults before it reports a phase as complete.

---

## 6. Automatic data checks

The build must fail when:

- a reaction points to a molecule, pathway or disease that does not exist
- two records describe the same molecule
- a reaction has no enzyme and is not marked as non-enzymatic or as transport
- a molecule on the map has no connection
- a vitamin link does not agree with the coenzyme (for example, thiamine must link to thiamine pyrophosphate)
- a complete reaction does not balance for carbon, where formulas are available

These checks find structural errors. They cannot prove that a fact is correct. For that reason each record has a status: `draft`, `source-checked` or `owner-approved`. The website shows a small mark on draft records.

---

## 7. Content from the course atlas

### 7.1 Central energy pathways
| Content | Course | Atlas page |
|---|---|---|
| Glucose transporters, glycolysis, lactate, Cori cycle, 2,3-bisphosphoglycerate shunt | BCH 208 | 227 to 228 |
| Pyruvate dehydrogenase complex | BCH 208 | 227 |
| Citric acid cycle, anaplerosis | BCH 208 | 228 |
| Electron transport chain, ATP synthase, shuttles, inhibitors, uncouplers | BCH 204 | 221 to 222 |

### 7.2 Other carbohydrate pathways
| Content | Course | Atlas page |
|---|---|---|
| Gluconeogenesis, glucose-alanine cycle | BCH 208 | 228 to 229 |
| Glycogen synthesis and breakdown, storage diseases | BCH 208 | 228 to 229 |
| Pentose phosphate pathway (HMP shunt), glucose-6-phosphate dehydrogenase deficiency | BCH 208 | 230 |
| Fructose, sorbitol, uronic acid, mannose and hexosamine pathways | BCH 208 | 230 to 231 |
| Galactose | BCH 208 | 231 |

### 7.3 Lipids
| Content | Course | Atlas page |
|---|---|---|
| Eicosanoid synthesis | BCH 209 | 212 |
| Digestion, absorption, lipoproteins | BCH 209 | 213 |
| Lipolysis, carnitine shuttle, beta-oxidation, other oxidation routes | BCH 209 | 213 to 214 |
| Fatty acid synthesis, citrate shuttle, triacylglycerol synthesis | BCH 209 | 213 |
| Phospholipids, ketone bodies, cholesterol, bile acids | BCH 209 | 213 to 214 |

### 7.4 Amino acids and nitrogen
| Content | Course | Atlas page |
|---|---|---|
| Transamination, deamination, decarboxylation, ammonia transport | BCH 206 | 223 to 224 |
| Urea cycle and its link to the citric acid cycle | BCH 206 | 224 |
| Inborn errors | BCH 206 | 224 to 225 |
| Carbon skeleton entry points | BCH 206, BCH 301 | 223, 236 |
| Non-essential amino acid synthesis | BCH 202, BCH 301 | 218, 236 |
| One-carbon metabolism, methionine cycle | BCH 206, BCH 301 | 225, 236 |

### 7.5 Nucleotides
| Content | Course | Atlas page |
|---|---|---|
| Purine and pyrimidine synthesis, salvage, breakdown | BCH 202, BCH 301 | 217, 237 |
| Deoxyribonucleotides, thymidylate, folate cycle, drug targets | BCH 202, BCH 301 | 217, 237 |

### 7.6 Special products
| Content | Course | Atlas page |
|---|---|---|
| Haem synthesis, porphyrias, bilirubin | BCH 303 | 240 to 241 |
| Catecholamines, serotonin, melatonin, histamine, thyroid hormones, melanin | BCH 206, BCH 301 | 225 to 226, 237 |
| Nitric oxide, creatine, glutathione, polyamines, carnitine | BCH 301 | 236 to 237 |
| Steroid hormones | BCH 309 | 253 |
| Drug detoxification and alcohol metabolism | BCH 309 | 253 to 254 |
| Other neurotransmitters | BCH 309 | 255 |

### 7.7 Micronutrients
| Content | Course | Atlas page |
|---|---|---|
| Vitamin to coenzyme links | BCH 204 | 220 |
| Iron | BCH 305 | 245 |
| Trace elements, calcium, phosphorus | BCH 305 | 246 |
| Fat-soluble and water-soluble vitamins | BCH 305 | 247 |

Most micronutrients are not fuel pathways. Show them as a **layer over the map**: select thiamine, and every enzyme that needs it lights up. Iron and vitamins A, D and K also need small pathways of their own.

### 7.8 Integration
| Content | Course | Atlas page |
|---|---|---|
| Junction molecules and compartments | BCH 301 | 235 |
| Fuel use by organ | BCH 303 | 239 |
| Fed, fasting, starvation, diabetes, exercise | BCH 303 | 239 to 240 |

**Not in the map, version 1:** protein synthesis, gene cloning, immunoassays, forensic biochemistry and research methods. They are not metabolic pathways. Enzyme kinetics can be a later addition.

---

## 8. Connections the map must show

1. **Glucose 6-phosphate** to glycolysis, glycogen, pentose phosphate pathway and uronic acid pathway.
2. **Pyruvate** to lactate, alanine, oxaloacetate and acetyl-CoA.
3. **Mitochondrial acetyl-CoA** to the citric acid cycle and ketone bodies. It has no route to net glucose in humans.
4. **Citrate** out to the cytosol for fatty acid and cholesterol synthesis.
5. **NADPH** from the pentose phosphate pathway to fatty acid synthesis and glutathione reduction.
6. **Ribose 5-phosphate** to nucleotide synthesis.
7. **Glycerol** from lipolysis to dihydroxyacetone phosphate, then to glucose in the liver.
8. **Odd-chain fatty acids** through propionyl-CoA to succinyl-CoA (biotin and vitamin B12).
9. **Amino acids** to the seven entry products.
10. **Fumarate and aspartate** between the urea cycle and the citric acid cycle.
11. **Succinyl-CoA and glycine** to haem.
12. **Folate and vitamin B12** between the methionine cycle and thymidylate synthesis.
13. **Malonyl-CoA** blocks carnitine palmitoyltransferase I, so synthesis and oxidation of fat do not run together.
14. **NADH and FADH2** to the electron transport chain.

---

## 9. External resources

| Resource | Use | Terms to follow |
|---|---|---|
| Reactome | Check human reactions and connections | Data: Creative Commons CC0. Illustrations: CC BY 4.0, credit needed |
| Rhea | Check balanced reactions | CC BY 4.0, credit needed |
| KEGG (Kyoto Encyclopedia of Genes and Genomes) | Look only | Do not copy its data or diagrams without a licence |
| Harper, Lippincott, Lehninger | Owner checks facts | Do not copy text or figures |
| RCSB Protein Data Bank | 3D protein structures | Check and record the terms for each file |

Write all explanations in original words. Add a Credits page. If the build environment blocks a site, say so. Do not fill the gap with an invented reference.

---

## 10. Build phases

| Phase | Build | Complete when |
|---|---|---|
| **0. Plan** | Read this brief, write the plan and data design | Owner approves the plan |
| **1. Engine** | Map, panel, search, data checks, with glycolysis only | Ten reactions work on a phone, all checks pass |
| **2. Core** | Pyruvate dehydrogenase, citric acid cycle, electron transport chain, shuttles | Glucose can be traced to carbon dioxide and ATP |
| **3. Carbohydrates** | Section 7.2 | Liver and muscle glycogen differ correctly |
| **4. Lipids** | Section 7.3 | Citrate shuttle and carnitine shuttle are both visible |
| **5. Nitrogen** | Section 7.4 | All amino acids reach the correct entry products |
| **6. Integration** | State and tissue switches | Overnight fasting shows the correct routes |
| **7. Nucleotides and special products** | Sections 7.5 and 7.6 | Pentose phosphate pathway connects to purines |
| **8. Micronutrients** | Section 7.7 | Each vitamin search shows its enzymes |
| **9. 3D and quiz** | ATP synthase, electron transport chain, quiz mode | 3D loads only on request, and the map stays fast |

**Rule:** use one new Claude Code session for each phase. Do not start a phase until the owner approves the last one.

---

## 11. Working rules for Claude Code

1. Read this brief at the start of each session.
2. Put the short, permanent rules in `CLAUDE.md`. Keep progress in `PROGRESS.md`.
3. Add pathways as data. Change the engine only when the data cannot express something.
4. Before you add a molecule, search for it. Use the current record if it exists.
5. When you add a pathway, connect it to all current pathways that share a molecule.
6. Run all checks and look at the screenshots before you say that work is complete.
7. At the end of each phase, report in simple words: what works, what is uncertain, and which ten facts the owner should check first.
8. Ask before you delete data, add a paid service or change a decision in section 2.
9. Write interface text in simple English. Write each abbreviation in full at first use. Do not use em dashes.

---

## 12. Starting folder structure

```text
metabolic-map/
  CLAUDE.md
  PROGRESS.md
  docs/
    METABOLIC_MAP_BRIEF.md
    atlas.pdf
  data/
    molecules/
    reactions/
    pathways/
    cofactors/
    clinical/
    layout/
  src/
  tests/
```
