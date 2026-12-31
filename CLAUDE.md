# Rules for this repository

- Read `docs/METABOLIC_MAP_BRIEF.md` for the purpose, `docs/DATA_FORMAT.md` for the data, and `PROGRESS.md` for the state. Update `PROGRESS.md` after each change.
- Plain HTML, CSS and JavaScript. No build step. The owner is a student who is new to GitHub: explain steps in simple English (near ASD-STE100), without em dashes.
- Biochemistry goes in `data/`, never in `src/` (the only exception: the route rules in `src/trace.js`).
- Never invent a source, a gene or a database number. `tools/fetch-sources.py` gets them. Facts without a check stay marked as a draft.
- Do not add the course atlas, textbook text or KEGG material. This repository is public.
- Labels: at most 24 characters. Nothing may overlap. Colour is never the only sign.
- Target devices: Samsung Galaxy A05 (slow phone, 360 px wide) and an HP EliteBook.
- If you add or remove a file that the website uses, change `index.html` and the list and number in `sw.js`.

After a change in the data:

    python tools/fetch-sources.py      # only for new molecules or genes
    node tools/build-layout.js         # new positions
    node tools/build-single-file.js    # makes dist/metabolic-map.html again (after each change)
    node tools/check-data.js           # must say "No problems."
    node tools/check-screen.js         # needs Playwright. Must say "No problems."

Then look at the map at 360, 768 and 1440 px, in light and dark.
