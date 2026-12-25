# Package 4: exercise screen, Konular, İlerleme, visual polish (findings 12, 15, 16, 17)
Read `docs/gorev/duzelt-ortak.md` first.
Files: `css/app.css`, `css/guide.css`, `js/ui/session.js`, `js/ui/practice.js`, `js/ui/guide.js`, `js/ui/learn.js`, `js/ui/progress.js`, `js/ui/settings.js`, `js/engine/router.js`, tests: none (say what should be tested).
- 12: remove the `find` step from the screen (package 2 removes it from the engine). AI mark at meaning questions, small, once per question. "Kontrol et" disabled while empty. The dock must not cover the input when the phone keyboard is open (think of `visualViewport` / `interactive-widget`; keep it simple). Leaving a unit test asks once.
- 15: one digits practice at `#/calis/rakam`; the old address leads there; short options in a centred grid.
- 16: the user WANTS the star motif. Keep it, but no running text lies on it: lesson text, guide text, word page and own-text introduction get a plain surface. No boxes inside boxes. Space above the progress steps.
- 17: as described ("girilmedi", legend of the calendar, "3 parça · 6 cümle", 44 px, first unfinished group open).
- Check both themes, text size 1.6 and 360 px width.
