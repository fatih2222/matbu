# Package 3: reader, dictionary, own text (findings 3, 7, 8, 11, 13, 14)
Read `docs/gorev/duzelt-ortak.md` first.
Files: `js/ui/read.js`, `js/ui/dictionary.js`, `js/engine/dictionary.js`, `js/ui/mytext.js`, `js/engine/mytext.js`, `css/reader.css` (create it only if you need new styles; the main session links it), tests: `tests/mytext.test.mjs`, new `tests/dictionary.test.mjs`.
- 3: remove the grammar line; dictionary form only when it is a real word; "Tekrardan çıkar" for listed words (`removeWord`); after "Biliyorum" show that state plainly with a way back; focus moves into the opened sheet and returns to the word on closing.
- The word card must be good without `w.meaning`: reading, listening, nothing empty.
- 7, 11: as described. Finishing a passage also marks its sentences as read, but must not count them again toward the daily goal. The source line names the work, not the file id; the licence stays reachable (Kaynaklar).
- 8: whole izafet phrase with its meaning on the card when the tapped word belongs to one. Back returns to where the reader came from, also after reload (fallback: the tab).
- 13: search placeholder; at most 2 forms per root in results, the others on the word page.
- 14: listening, "Okunuş: kapalı / kelime altı" (guesses stay marked as guesses), way back to Oku, the root as plain dictionary form.
