# Data format

## Reactions: `data/pathways/*.js`

    zone('id', 'Name', { fam: 'carb', comp: 'c', at: 'BCH 208, page 227' },
    `glc 1 1; g6p 1 2; glc@b 1 0`, [
    ['hk', 'glc > g6p', 'Hexokinase', { ec: '2.7.1.1', g: 'HK1', c: 'ATP > ADP', one: 'Adds a phosphate.' }],
    ]);

- `fam`: the colour family, from `data/look.js`. `comp`: the main place, from `COMP` in `data/core.js`.
- Molecules: `molecule@place#copy column row`. Without `@place`, the main place of the zone is used.
- Reactions: `[id, 'substrates > products', 'label', facts]`.

| Fact | Meaning |
|---|---|
| `f` | Full name, if the label is short |
| `ec`, `g` | Enzyme number, and human gene symbols with spaces between them |
| `c` | Side substrates and products, for example `2 ATP + H2O > 2 ADP` |
| `k` | The full equation, if the map line shows only a part of it |
| `cf` | Cofactors, with the codes from `COFACTOR` in `data/cofactors.js` |
| `r`, `rl`, `t`, `ne`, `multi`, `absent` | 1 = reversible, rate-limiting, transport, no enzyme, several steps in one, not in humans |
| `one`, `act`, `inh`, `clin`, `ex` | Summary, activators, inhibitors, clinical note, exam note |
| `at` | Place in the course atlas |
| `nb` | The reason why the carbon atoms do not balance |
| `same` | This is a copy of a different reaction. It takes all facts from that record |
| `b`, `arc`, `via`, `lp` | Shape of the line, and a fixed place for the label |

## Molecules: `data/molecules.js`

`id|label|exact ChEBI name or CHEBI:number, or - for a mixture|other names|note`

## Other files

- `cofactors.js`: vitamins and minerals.
- `body.js`: groups of reactions, then `[faster, slower, sentence]` for each tissue and state. A group with `-` at the end goes in reverse.
- `blocks.js`: `name|defect, poison or drug|reactions|rises|falls|note`.
- `routes.js`: links between pathways, membrane crossings for "Trace a route", and the journeys.
