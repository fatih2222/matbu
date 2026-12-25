# Fixing the review: rules for all four workers
The independent review is `docs/gorev/inceleme-rapor.md`. You fix one package. Three other workers fix the others at the same time in their own copies, so touch ONLY the files of your package (plus the test file named there). Everything will be merged afterwards.
- Check each finding against the code first. If the proposed fix is wrong or too big, do the smaller correct one, or skip it and say why.
- Keep: old saved progress and backups loading without loss, word ids (except as said in package 1), four tabs, violet look, star motif (the user asked for it), portrait phone 360-430 px, no green or teal, targets at least 44 px, `refresh()`, `moveCards`, offline.
- Decided by the main session: unit tests (`sinav`) and the "Cümleler" list STAY for now (the user will decide). Everyday Turkish words need no AI meaning on screen. The step `find` in Satır okuma goes. The lesson `metne-gecis` goes.
- Interfaces: `removeWord(draft, wordId)` is exported by `js/engine/progress.js` already. `w.old` marks a word worth asking for its meaning. `w.meaning` may be missing. Token field `f` and word field `sid` disappear.
- Turkish UI text, plain words; English code and comments; smallest edits; no new dependency; less code where possible.
- Do not run `--stamp`; do not edit `sw.js`, `shots.json`, `CLAUDE.md`, `AGENTS.md`, `docs/`. `node scripts/check.mjs` may complain only about the stamp; everything else must pass. `node scripts/shots.mjs` pictures: look at the screens you changed, light and dark.
Report (Turkish, at most 40 lines): per finding done / differently / skipped with reason; what is uncertain; what another package must know.
