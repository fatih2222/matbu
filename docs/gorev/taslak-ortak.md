# Task: a new visual direction for Matbu, as a mock-up (the app itself does not change)

Matbu is a phone app with which a Turkish reader who already knows the Arabic letters reads printed Ottoman Turkish (1900-1928 books and newspapers): texts, a tap-a-word card,
short exercises, topics, a dictionary. The owner likes the present product but wants to choose among **clearly different** logos and looks. You are the lead designer of one direction.
Several designers work in parallel; stay inside your own direction so the results do not look alike.

## Output: one file, `shots/taslak/<name>.html` (the name is in your task)
- A static, self-contained HTML page: all CSS and SVG inline, no scripts except the three-line theme switch below, no remote files. Use the app's fonts with `@font-face`:
  `/fonts/Amiri-Regular.ttf` (reading text), `/fonts/ScheherazadeNew-Regular.ttf` (single words), `/fonts/Literata.ttf` (Latin text; variable weight 200-900). System sans-serif is allowed.
- `<body>` holds exactly six phone screens in this order: `<section class="phone" id="s1">` ... `id="s6"`, each exactly **390x844 px**, `position:relative; overflow:hidden; box-sizing:border-box`.
  Body: `margin:0; display:grid; grid-template-columns:repeat(3,390px); gap:24px; padding:24px; background:#8a8a8a`.
- Light and dark theme through CSS variables on `:root` and `:root[data-theme=dark]`. Last line of the body:
  `<script>if(new URLSearchParams(location.search).get('t')==='dark')document.documentElement.dataset.theme='dark'</script>`

## The six screens (content must be real)
1. **Oku** (home): title "Matbu" with your own small logo mark, settings icon; the "Kaldığın yer" card with "Git, bu gece git", "Bir mehtap hikâyesinden · 7 cümle, 51 kelime" and the button "Devam et"; "Bugün 12 / 20" with progress and the link "İlerleme"; "Kendi metnin: Arap harfli metin yapıştır, kelime kelime oku"; switch "Parçalar / Cümleler"; list "Okunacaklar" with "Masa hazırlanıyor", "İhtiyar geliyor"; bottom tabs Oku, Çalış, Konular, Sözlük.
2. **Reader**: passage "Ay doğarken" (Ahmet Haşim, "Ay"), its Arabic-script sentences, a selected word, and the button "Okudum, soruları çöz".
3. **Word card** open over the reader: the word افكار, "efkâr", "düşünceler, fikirler", listen icon, buttons "Biliyorum" and "Tekrara ekle", links "Sözlükte aç" and "Kapat".
4. **Exercise after a wrong answer**: "Nasıl okunur?", the word قادينلر, options kanlar (picked, wrong), kadının, kayalar, kadınlar (right); feedback "Bu değil." and "Devam et"; step progress 4 / 16.
5. **Konular**: unit "Ekler ve tamlamalar 4/5" open with "Ekler: çoğul ve hâl", "Ekler: fiiller", "Ekler: bağlayan ekler", "İzafet: “-i” ile bağlanan kelimeler" (done), "Arapça kökenli kelimeler" (next); unit "Eski kelime kalıpları 0/7" closed; "Rehber" with Rakamlar and Takvimler; bottom tabs.
6. **Brand screen**: your logo as a phone icon (large, about 200 px, rounded square), the same icon at 64, 40 and 24 px, the word mark "Matbu", and the palette as five named colour samples.
Copy the Arabic-script text exactly from `data/app/passages.json` and `data/app/sentences.json` (find "Ay doğarken"). Never type or invent Ottoman spellings, except the words given above.

## Hard limits
- Portrait phone. **No green, teal or turquoise.** No emoji, mascots, confetti, tughra, fake paper photo texture.
- The owner likes the eight-pointed star motif: use it once, in your own way, quietly, never behind running text.
- Arabic script is the hero: `lang="ota" dir="rtl"`, line-height at least 1.7 for one line and 2.0 for running text, never clipped, reading text at least 28 px.
- Text contrast at least 4.5:1, buttons at least 48 px high, nothing cut off at the right or bottom edge: every screen must fit in 844 px. Dark theme designed on its own, not inverted.
- Plain natural Turkish, exactly the texts above; do not invent features.
- "Clearly different" means layout, type, shape and colour together, not only another accent colour. Avoid the default look of generated designs: rows of identical rounded cards, purple gradients, pills everywhere, a tiny capital label above every heading.

## How to work
Look only at `css/app.css` (tokens) and `docs/tasarim.md` for the present look, so that you can leave it behind. Write a complete valid file early, then improve it in two critical passes: alignment, spacing rhythm, hierarchy, Arabic size, dark theme.
Do not run any command: this folder is in use by others. Write only your own file and your report (Turkish, at most 15 lines: the idea in three sentences, strengths, weak points).
