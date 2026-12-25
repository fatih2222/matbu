# Task: independent review of Matbu (read only)
You did not build this app. Judge it as a demanding outside reviewer: an expert in reading/language-learning products and phone UI, who also reads Ottoman print. Change NO file except your report and pictures in `shots/`.

The user: native Turkish speaker, knows the Arabic letters, does not know the digits, wants to read printed Ottoman prose (1900-1928) on a portrait phone (360-430 px). Wants a useful, professional app without very basic exercises. No green or teal. Meanings are AI-made and marked as such; that is known.

Look at it properly before judging: read the code of every screen and its texts, read a real sample of the content (at least 10 passages with their questions and translations, 40 sentences, 150 meanings, all 13 lessons, all Rehber pages) and take pictures with `node scripts/shots.mjs` (you may view all of them, light and dark). Walk in your head through: first opening, daily use after a month, meeting an unknown word, pasting an own text, returning after a week.

Report `.agy/reports/inceleme.md`, in Turkish, plain words:
1. **Beğendiklerim** (at most 10, one line each, with the reason).
2. **Beğenmediklerim**: numbered, at most 25, most harmful to the user first. Each: what the user sees and why it is bad; evidence (screen/picture, file:line, or the exact content id with the exact text); a concrete, small-as-possible fix; the files it touches; size S/M/L; certainty (kesin / muhtemel / zevk meselesi). Include wrong or awkward content, misleading texts, useless or duplicate features, clutter, missing things that reading really needs, visual flaws, accessibility and performance.
3. **Çıkarılabilecekler**: features that do not earn their place.
4. **İş bölümü**: group the fixes into 2 to 4 packages so that no file is touched by two packages.
Do not praise out of politeness and do not invent problems to fill the list. Mark what you could not check.
