# Osmanlıca (çalışma adı "Matbu") — proje notları

Kullanıcının **matbu (basılı) Osmanlıca metin okuyacağı** PWA. Kullanıcı Arap harflerini biliyor, rakamları bilmiyor (kendi sözü, 2026-12-25): harf öğretimi ve çok temel alıştırma eklenmez. Türkçe ana dili;
**telefonda, dikey** kullanacak; yatay ya da tablet için ayrı düzen yapılmaz (kullanıcı kararı, 2026-12-25). Hedef 1900-1928 basılı düzyazısı; el yazısı (rika) kapsam dışı.

- Sade Türkçe konuş; kullanıcı programlamada yeni. Arayüz Türkçe; kod, adlar, yorumlar, commit'ler İngilizce.
- Canlı: https://fatih2222.github.io/matbu/. Gönderme (push) ve silme yalnız kullanıcının açık onayıyla.
- **Doğruluk her şeyden önce:** Osmanlıca yazım derlemden (`data/source`) ya da güvenilir kaynaktan gelir. Kaynaksız ya da yapay zekâ üretimi
  anlam/örnek veride işaretlenir ve arayüzde belli edilir. Tahmin, kesin bilgi gibi gösterilmez.
- Metin kaynağı UD_Ottoman_Turkish-BOUN, CC BY-SA 4.0: uygulamada kaynak gösterilir, türetilen veri aynı lisansla paylaşılır.
- Yapı ve kabul ölçütleri: `docs/PLAN.md`. Yığın: bağımlılıksız HTML/CSS/ES modülleri, derleme adımı yok; veri `scripts/build-data.mjs` ile üretilir. API anahtarı ve ücretli servis yok.
- Yeşil renk kullanılmaz (kullanıcının tercihi). Dokunma hedefi en az 44 px.
- Kontrol: `node scripts/check.mjs` (söz dizimi, birim testleri, veri denetimi). Yerel açma: `node scripts/serve.mjs` (8766), örnek ilerleme `?demo=1` (`?demo=20`: bütün harfler, `?demo=27`: bütün dersler bitmiş). Telefon görüntüleri: `node scripts/shots.mjs` (`shots/`, git dışında).
- Model: küçük işler doğrudan, iyi tarif edilmiş büyük işler Antigravity'ye (kullanıcının terminalinde; Bash'te `agy` çalışmaz; işçi kuralları `AGENTS.md`). `scripts/pipeline.mjs` yeniden çalıştırılmaz: sözlüğün üstüne yazar.
