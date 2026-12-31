# Progress

## Done
- All content sections of the brief (7.1 to 7.8): 40 pathways, 388 different steps.
- Search, pathway filter, reaction and molecule panels, vitamins, six states (all routes and five body states), whole body and eight tissues, trace, block, quiz, five journeys, 3D.
- Data checks and screen checks. See `CLAUDE.md`.

## Decisions that differ from the brief
- Plain HTML, CSS and JavaScript, with no build step. The owner knows these files, and GitHub Pages can serve them directly.
- One molecule has one record. The map can draw it in more than one pathway, because one dot for each molecule would make hundreds of lines cross. A ring marks these molecules, and a tap shows dashed lines to the other places.

## Next
- Check the draft notes against a textbook. Start with the rate-limiting steps and the "Block an enzyme" notes.
- Test on a real Samsung Galaxy A05.
- 41 reactions have a molecule without a fixed formula (for example, glycogen). The carbon check cannot count them.

## Changes
- 2026-12-31: shorter About text.
