"""Gets database numbers and shapes for molecules and enzymes, and writes data/sources.js and data/structures/*.json.

  python tools/fetch-sources.py            only records that are new
  python tools/fetch-sources.py pe LDHA    these records again (a molecule id or a gene symbol)

Needs: node, and `pip install rdkit`. Sources: ChEBI and UniProt, through the public EMBL-EBI services.
The script accepts only an exact name or an exact CHEBI number. It prints all others, and does not guess.
"""
import json, re, subprocess, sys, time, urllib.parse, urllib.request
from datetime import date
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from rdkit import Chem, RDLogger
from rdkit.Chem import AllChem, rdDepictor
RDLogger.DisableLog('rdApp.*')
ROOT = Path(__file__).resolve().parent.parent
EBI = 'https://www.ebi.ac.uk'

def get(url):
    for i in range(4):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0'}), timeout=20))
        except Exception as e: err = e; time.sleep(1 + i)
    print('No answer:', url, err); return {}
plain = lambda s: re.sub('<[^>]+>', '', s or '').lower()

def gene(g):
    q = urllib.parse.quote(f'gene_primary_name:"{g}" AND organism_scientific_name:"Homo sapiens" AND status:reviewed')
    for e in get(f'{EBI}/ebisearch/ws/rest/uniprot?query={q}&size=15&format=json&fields=gene_primary_name,descRecName,EC,REACTOME').get('entries', []):
        f = e['fields']
        if f['gene_primary_name'] == [g]: return g, [e['acc'], (f['descRecName'] or [''])[0], f['EC'], f['REACTOME'][:1]]
    print('No human UniProt entry with this exact gene symbol:', g); return g, None

def molecule(a):
    k, name = a
    for r in get(f'{EBI}/chebi/backend/api/public/es_search/?size=15&term={urllib.parse.quote(name)}').get('results', []):
        s = r['_source']
        if s['chebi_accession'] == name or name.lower() in (plain(s.get('ascii_name')), plain(s.get('name'))): return k, s
    print('No exact name in ChEBI:', k, name); return k, None

def shapes(smiles):
    """The 2D drawing and the 3D shape. RDKit computes them from the ChEBI structure."""
    m = Chem.MolFromSmiles(smiles or '')
    if m is None or m.GetNumHeavyAtoms() < 2: return None, None
    order = lambda b: int(b.GetBondTypeAsDouble()) or 1
    rdDepictor.SetPreferCoordGen(True); d = Chem.Mol(m); Chem.Kekulize(d, clearAromaticFlags=True); rdDepictor.Compute2DCoords(d); Chem.WedgeMolBonds(d, d.GetConformer()); c = d.GetConformer()
    atoms = [[t.GetSymbol(), round(c.GetAtomPosition(t.GetIdx()).x, 2), round(-c.GetAtomPosition(t.GetIdx()).y, 2), 0 if t.GetSymbol() == 'C' else t.GetTotalNumHs(), t.GetFormalCharge()] for t in d.GetAtoms()]
    wedge = {Chem.BondDir.BEGINWEDGE: 1, Chem.BondDir.BEGINDASH: 2}
    flat = [atoms, [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), order(b), wedge.get(b.GetBondDir(), 0)] for b in d.GetBonds()]]
    h = Chem.AddHs(m)
    if AllChem.EmbedMolecule(h, randomSeed=7) != 0: AllChem.EmbedMolecule(h, randomSeed=11, useRandomCoords=True)
    if not h.GetNumConformers(): return flat, None
    try: AllChem.MMFFOptimizeMolecule(h, maxIters=400)
    except Exception: pass
    Chem.Kekulize(h, clearAromaticFlags=True); c = h.GetConformer(); a = []
    for t in h.GetAtoms(): p = c.GetAtomPosition(t.GetIdx()); a += [t.GetSymbol(), round(p.x, 2), round(p.y, 2), round(p.z, 2)]
    return flat, [a, [x for b in h.GetBonds() for x in (b.GetBeginAtomIdx(), b.GetEndAtomIdx(), order(b))]]

js = "const D=require('./tools/load.js')();console.log(JSON.stringify({m:Object.values(D.mols).filter(m=>m.chebi!='-').map(m=>[m.id,m.chebi]),g:[...new Set(D.rx.flatMap(e=>(e.g||'').split(' ').filter(Boolean)))]}))"
want = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
src = ROOT / 'data/sources.js'; text = src.read_text(); old = json.loads(text[text.index('const SOURCES = ') + 16:text.rindex('}') + 1])
files = {n: json.loads((ROOT / f'data/structures/{n}.json').read_text()) for n in ('flat', 'solid')}
again = sys.argv[1:]; todo = lambda k, have: k in again if again else k not in have
with ThreadPoolExecutor(6) as pool:
    genes = dict(pool.map(gene, [g for g in want['g'] if todo(g, old['genes'])])); mols = dict(pool.map(molecule, [m for m in want['m'] if todo(m[0], old['molecules'])]))
old['genes'].update({k: v for k, v in genes.items() if v})
for k, s in mols.items():
    if not s: continue
    old['molecules'][k] = [s['chebi_accession'].split(':')[-1], s.get('formula'), s.get('charge')]; flat, solid = shapes(s.get('smiles'))
    if flat: files['flat'][k] = flat
    if solid: files['solid'][k] = solid
    print(k, s['ascii_name'], s.get('formula'))
ids = {m[0] for m in want['m']}; old['molecules'] = {k: v for k, v in old['molecules'].items() if k in ids}; old['genes'] = {k: v for k, v in old['genes'].items() if k in want['g']}
c = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
src.write_text(f'// Written by tools/fetch-sources.py from ChEBI and UniProt (through the EMBL-EBI search service), {date.today()}.\n// molecules: ChEBI number, formula, charge. genes: UniProt entry, name, enzyme numbers, Reactome pathway.\nconst SOURCES = {{\n"molecules":{c(old["molecules"])},\n"genes":{c(old["genes"])}}};\n')
for n, d in files.items(): (ROOT / f'data/structures/{n}.json').write_text('{\n' + ',\n'.join(c(k) + ':' + c(v) for k, v in d.items()) + '\n}\n')
print(len(old['molecules']), 'molecules,', len(old['genes']), 'genes')
