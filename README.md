# Metabolic map

One connected, interactive map of human metabolism for medical and biochemistry students: 40 pathways and 388 different steps. It has search, body states, tissues, routes, blocked enzymes, a quiz, guided journeys and 3D views. It works on a phone and on a laptop.

**Status of the facts:** a computer check compared genes and enzyme numbers with UniProt, and molecules with ChEBI. It also counted the carbon atoms. The notes on control, disease, drugs, food and exams are a **draft**. No one has checked them against a textbook yet. Do not use this map to treat a person.

## Open it on your computer

Install [Node.js](https://nodejs.org), open a terminal in this folder, and type:

    npx serve

Then open the address that it shows. (If you open `index.html` directly, the map works, but the browser can block the structures and the 3D views.)

## Put it on the internet with GitHub Pages

Open **Settings**, then **Pages**. Below **Build and deployment**, set **Source** to **Deploy from a branch**. Choose the branch **main** and the folder **/ (root)**, then **Save**. After the first visit, the website also works without a connection.

## One file that has everything

`dist/metabolic-map.html` is the full map in one file. It works without a connection, with all features. Send it to a person, and they open it in Chrome or a different browser. After each change, make it again with `node tools/build-single-file.js`.

## What is where

| Folder | Contents |
|---|---|
| `data/pathways/` | The reactions. This is the biochemistry. |
| `data/` | Molecules, vitamins, body states, blocks, routes, colours. `sources.js` and `layout.js` are made by the tools. |
| `src/` | The program that draws the map. It holds no biochemistry, except the rules for "Trace a route" in `trace.js`. |
| `tools/` | Checks and build tools. |
| `docs/` | The brief and the data format. |

To change a fact or add a reaction, read [docs/DATA_FORMAT.md](docs/DATA_FORMAT.md). To see what is done and what is next, read [PROGRESS.md](PROGRESS.md). For sources and licences, read [CREDITS.md](CREDITS.md).
