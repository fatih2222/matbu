# Task: turn Matbu from a beginner's course into a useful reading tool
The user decided (2026-12-25): they already know the Arabic letters. Everything very basic goes, letter learning included. Digits stay, because they do NOT know the digits. The app must be useful for reading printed Ottoman texts. Read `CLAUDE.md`, `docs/PLAN.md`, `docs/tasarim.md` first, then the code.

## Remove completely (code, css, tests, routes, `sw.js` list, `shots.json`, PLAN text)
- Letter tracing (`trace.js`, `trace.css`) and matching (`match.js`, `match.css`).
- Letter lessons: `ilk-harfler, he-nun, be-ye, lam-mim, unluler, kef, te-pe, ze-je, sin-sin, cim-ailesi, kaf-fe, ayin-gayin, kalin-harfler, son-harfler`; the letter table, letter cards, "Hurufat kasası", letter exercises (`sound`, `glyph`), "Benzer harfler" and the letter-ordering exercise (`build`).
- Letter names on the word page, and spelling out the letters of an unknown word in "Kendi metnin" (say plainly that the word is not in the corpus).
- All locks: no sentence, passage, lesson, test or practice depends on finished lessons. The old `stage`/`reached` gating goes; easy texts still come first (order by difficulty).
## Keep
- Sentences, passages with questions, word card, listening, "Kendi metnin", Sözlük, word review, word meanings, "Satır okuma", typing the reading, Rehber, digits (Rehber page and "Rakamlar" practice), daily goal, progress, settings, backup, offline.
- Lessons `ekler-1, ekler-2, ekler-3, izafet, arapca-kelimeler, metne-gecis, eski-cogullar, yapan-yapilan, mim-ile, te-ile, elif-ile, farsca-ekler, kalip-tamlamalar`, in two groups with their tests: "Ekler ve tamlamalar" (first six) and "Eski kelime kalıpları" (last seven). Remove sentences in their texts that teach letters or refer to removed lessons; change nothing else in the wording. Their example words stay suitable: recompute the picks without letter stages, prefer frequent words, no word twice.
## New structure: four tabs
1. **Oku** (start screen, `#/`): first the text to continue with (the last opened unfinished passage or sentence, otherwise the easiest unread passage), then "Kendi metnin", the passages, and the sentences (switch as today). A slim line shows today's goal and leads to İlerleme. Ayarlar in the bar.
2. **Çalış**: due word review first; then Rakamlar, Kelime anlamları, Satır okuma, Yazma (typing only), Zorlandıkların. No empty promises: a practice without material yet says in one line how to fill it (for example "Okurken 'Tekrara ekle' de").
3. **Konular**: the two lesson groups, freely choosable, and below them the Rehber pages.
4. **Sözlük**.
Free practice for a new user without cards draws on frequent words, so it is useful from the first minute.
First visit: no welcome tour and no beginner talk; one sentence at most.
## Rules
- Old saved progress and old backups must load without error and lose nothing useful: word cards, read texts, days, settings, results of kept lessons stay. Data of removed letters or lessons is ignored, never counted, never shown, and not deleted from storage. Old addresses (`#/harfler`, `#/ciz`, `#/eslestir`, `#/dersler`, removed lessons) lead to a sensible screen.
- Word ids and `report.renamed` must not change. Rebuild with `node scripts/build-data.mjs`; never run `scripts/pipeline.mjs`. No changes in `data/glossary`, `data/sentences`, `data/corrections.json`, `data/source`.
- Keep the design (violet, neutral cards, star motif `--motif`, dock, sheet), portrait phone 360-430 px, no green or teal, targets at least 44 px, focus handling (`root.focus`, `keep`), `refresh()` on return, `moveCards`.
- Less code at the end than at the start: delete unused functions, styles and tests. Update `scripts/check.mjs` where it demands letters, update `demo.js` (`?demo=1` ordinary progress, `?demo=27` everything finished still works), `docs/PLAN.md`, `docs/tasarim.md`, `shots.json`. Do not edit `CLAUDE.md` or `AGENTS.md`.
- Tests: adapt; add tests for loading old progress with letter cards and removed lessons, for the start text, and that every text is open for an empty state.
- Finish: `node scripts/check.mjs --stamp`, then `node scripts/check.mjs` prints ok; `node scripts/shots.mjs`, look at the pictures (light and dark, also an empty start without `?demo` if the script allows), fix what looks wrong.
Report (Turkish, at most 60 lines): what is gone, what moved where, how old progress was tested, what you are unsure about.
