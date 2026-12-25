# Matbu 0.1: nasıl kurulu

- **Veri:** `scripts/corpus.mjs` derlemi okuyup temizler; `scripts/build-data.mjs` derlem + `data/curriculum.mjs` + `data/glossary/*.json` + `data/sentences/modern.json`
  dosyalarından `data/app/*.json` üretir. `data/app` elle değiştirilmez. Kelime kimliği `okunuş~yazım`: kayıtlı ilerleme buna bağlı, biçimi değişmez.
- **Dersler:** `data/curriculum.mjs`. Örnek kelimeler yazılmaz, derlemden seçilir: yalnız o derse kadar öğretilen harfler. `pick` kural derslerinde seçimi daraltır.
- **Motor (DOM'suz, testli):** `js/engine/` text (karşılaştırma, `plausible`), srs, store (kayıt, yedek, birleştirme), progress (sıradaki adım, zorluk), exercises, lines (satır okuma), course (üniteler, sınav, hedef, takvim, serbest çalışma), dictionary (arama), router, data, demo.
- **Ekranlar:** `js/ui/` session (ders ve tekrar akışı), learn (bugün, dersler, ders, tekrar, harfler), read (liste, cümle, kelime kartı), practice (Çalış, sınav), dictionary (sözlük), progress (ilerleme), settings. Görünüm: `css/app.css`, kuralları `docs/tasarim.md`.
- **Yollar:** `#/`, `#/dersler`, `#/ders/<id>`, `#/tekrar`, `#/oku`, `#/oku/<id>`, `#/harfler`, `#/calis`, `#/calis/<tür>`, `#/sinav/<ünite>`, `#/sozluk`, `#/sozluk/<kelime>`, `#/ilerleme`, `#/ayarlar`, `#/kaynaklar`. `?demo=1` örnek ilerleme, kaydetmez.
- **Yeni dosya eklenince** `sw.js` içindeki `FILES` listesine de eklenir; her değişiklikten sonra `node scripts/check.mjs --stamp` `CACHE` adını yeniler (yenilenmezse güncelleme telefona hiç gitmez). Uygulama hep kayıtlı kopyayla açılır; yeni sürüm arkada iner, bir sonraki açılışta başlar.

- **Yapay zekânın yazdıkları:** kelime anlamları (`data/glossary`, 3.405 kelime biçimi) ve bugünkü Türkçe karşılıklar (`modern.json`, 432 cümle; emin olunmayanlar `low`).
  Anlamı boş kalanlar çoğunlukla bugün de kullanılan kelimelerdir. Derslerde yalnız `OLD` listesindeki eski kelimelerin anlamı gösterilir.
- **`scripts/pipeline.mjs`** kalan işleri bitmiş eski işçi akışıdır; yeniden çalıştırılmaz (sözlük dosyalarının üstüne yazar).

## 0.1 için kabul ölçütleri
1. Harf bilmeyen biri ilk dersten başlayıp hiç yönlendirme almadan 27 dersi bitirebilir (20 harf ve ek, 7 kelime kalıbı). 2. Derste öğretilmemiş harf sorulmaz. 3. Her seçenekli soruda tek doğru vardır.
4. İlerleme kapanınca kaybolmaz, yedekle taşınır. 5. İnternetsiz açılır. 6. Kaynaktan gelmeyen bilgi işaretlidir. 7. 360 px telefonda taşma yoktur (yalnız dik telefon ekranı hedeflenir).

## Derslerin çevresi
- **Üniteler** `js/engine/course.js` içindeki `UNITS`: her ünite ilk dersinin kimliğiyle başlar. Sınav 20 soru, geçme %80; önceki üniteler bitmişse
  geçilen sınav o ünitenin açık derslerini de bitirir (bilenler atlasın diye). Sonuç `state.exams`, en iyisi saklanır.
- **Günlük hedef** `settings.goal` (10/20/40). `state.days` her cevabı ve ilk kez okunan her cümleyi sayar.
- **Serbest çalışma** (`practiceSession`): satir, harf, anlam, yaz, zor. Doğru cevap zamanı gelmemiş kartı ilerletmez, yanlış cevap hemen işler (`practise`).
- **Satır okuma** (`lines.js`): derlemden 3-6 kelimelik satırlar; `find` kelimeyi satırda bul, `line` okunuşunu seç, `gap` eksik kelimeyi yaz.
- **Rehber** (`guide.js`): konular düz veri; Rumi tarih kesin, Hicri yıl hesapla ve yaklaşık. **Kendi metnin** (`mytext.js`): derlemde arar, isim eklerini tahmin eder,
  tahmini işaretler; metinler yalnız cihazda (`matbu.texts`). **Harf çizme** (`trace.js`): çizimi harfin maskesiyle karşılaştırır, `TOLERANCE` tek ayar. **Eşleştirme** (`match.js`).
- **Sesli okuma** (`js/ui/speak.js`): yalnız cihazdaki Türkçe ses; yoksa düğme gizli kalır.
