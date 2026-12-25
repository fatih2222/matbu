# Task: give Matbu the look and feel of a professionally designed phone app

Matbu teaches a Turkish speaker to read printed Ottoman Turkish from zero. It works; its screens look plain and unfinished. You are the lead product designer
and front-end engineer. Redesign **every** screen so it could stand next to the best language and reading apps, then build it.

## Hard limits
- **Portrait phone only**: 360 to 430 px wide, 640 to 930 px high. No landscape, tablet or two-column layout. Remove the wide-screen rules (`min-width: 720px` and `900px`);
  on a wider window show the same phone column, at most 480 px, centred.
- Files you may write: `css/*.css`, `js/ui/*.js`, `index.html`, `js/app.js` (tab bar and shell only), `icons/icon.svg`, `docs/tasarim.md` (rewrite it short, at most 150 lines, as the description of what you built).
  Nothing in `js/engine/`, `data/`, `tests/`, `scripts/`, `fonts/`. No new dependencies, no web fonts, no remote files. New JS files only under `js/ui/` and then also listed in `sw.js`.
- Keep behaviour: routes, `data-do`, `data-i`, `data-tab`, `data-key` attributes, the classes `.bar`, `.opt`, `.type`, `.tiles`, `.word`, `.word.open`, `.passages`, `.badge`, `.spots`, `.speak`, `.trace-pad canvas`, `.trace-steps`, `.trace-say`, `.match-item`, `.steps`, `.stage`, focus handling, `aria-*`, the keyboard keys, everything in `js/ui/` that reads or writes progress. Do not remove information or change the lesson texts.
- **No green, teal or turquoise anywhere**, light or dark. Text contrast at least 4.5:1, control borders 3:1. Touch targets at least 48 px high, at least 44 px wide.
- Arabic script needs air: line-height at least 1.7 in one-line boxes and 2.0 in running text; never clip dots or tails; `lang="ota"`, `dir="rtl"`. The Arabic word or letter is always the hero of its screen.
- No points, streak pressure, confetti, mascots, fake paper texture or Ottoman ornament clichés (tughra, tiles, calligraphy). No emoji. AI-written content keeps its label ("Yapay zekâ yazdı", "Kesin değil"), quieter is fine.
- UI text: plain natural Turkish, short. Respect `prefers-reduced-motion` and `prefers-color-scheme`, and the theme setting (`data-theme`).

## What "professional" means here
- One clear idea per screen, one primary action within thumb reach (a fixed bottom action area in lessons, exercises and passages, with safe-area padding).
- A real type scale and spacing system (4 px grid), consistent radii, borders and elevation; strong hierarchy instead of same-looking bordered boxes.
- Screens: Bugün (next step, daily goal with the week, links, letter case), Dersler (five collapsible units, each ending in a test), Çalış (review and five practices), Oku, Sözlük (search, word page),
  plus İlerleme (goal, calendar, letter and word strength, units, weak spots), unit test start and result, Ayarlar, Harfler. Also Rehber (reference pages, from Sözlük), Kendi metnin (own text, from Oku), Harf çizme (finger tracing on a canvas) and Eşleştirme (matching pairs), both from Çalış. The newest ones (`js/ui/practice.js`, `dictionary.js`, `progress.js`, `guide.js`, `mytext.js`, `trace.js`, `match.js`) have only basic styling: give them full attention.
- Home shows at a glance: what is next, how far I am, which letters I own. Units and lessons read as a path with done, current and later states. The line exercises (`find`, `line`, `gap`) show a strip of real print. Exercises feel tactile: pressed, right, wrong and disabled states.
- The reader looks like a beautiful book page; the word card is a well-made bottom sheet (grab handle, backdrop, slide-in, close by tapping outside or Escape).
- Purposeful motion of 120 to 280 ms with transform and opacity only.
- Dark theme designed on its own, not inverted. Polish the empty states, finish screens, settings (grouped list, segmented controls) and the letter table.

## How to work
1. Read `CLAUDE.md`, `css/app.css`, `js/ui/*.js`, `js/app.js`, `index.html`. Skim `docs/tasarim.md`.
2. Run `node scripts/shots.mjs` and **look at** the pictures in `shots/` (light: `*-acik.png`, dark: `*-koyu.png`). `node scripts/shots.mjs cumle parca` takes only some.
3. Settle the direction and tokens, then build screen by screen. Save working states early: the quota can end at any moment.
4. After each group of screens take new pictures, look at them critically (alignment, clipping, crowding, dark theme, long Turkish words) and fix what you see. At least two full rounds.
5. Finish with `node scripts/check.mjs` passing. Report: the idea in three sentences, what changed per screen, what you are unsure about.
