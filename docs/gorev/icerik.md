# Task: second opinion on the content. Change nothing; write only your report.
You are an Ottoman Turkish teacher and a strict editor. Check, in this order, and save the report after each part:
1. `data/curriculum.mjs`: every rule, letter value, tip and quiz. Is each statement true for printed Ottoman prose of 1900-1928? Is the quiz answer the only right one (the first option is marked right)?
2. `data/passages.mjs`: introductions, questions, explanations against the sentences in `data/app/sentences.json` (`tokens`: `l` reading, `a` Arabic; `modern` today's Turkish).
3. `data/corrections.json`: is each corrected reading right for the Arabic word in its sentence?
4. `data/sentences/modern.json` against the sentences: wrong meanings only, not style. Start with the entries that have `"confidence":"low"`, then the longest sentences.
6. `js/engine/guide.js` (reference guide): wrong rules, readings or senses.
5. `data/glossary/7.json`, `8.json`: wrong meanings only.
Report format, one line per finding, the surest first: `file | id or lemma | what is wrong | proposed text | why, with source if you looked it up | sure / fairly sure / unsure`. Report only real errors; no praise, no style remarks. At the end say which parts you did not finish.
