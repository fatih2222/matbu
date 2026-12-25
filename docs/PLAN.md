# Matbu: nasıl kurulu

- **Veri:** `scripts/corpus.mjs` derlemi okuyup temizler; `scripts/build-data.mjs` derlem + `data/curriculum.mjs` + `data/passages.mjs` + `data/glossary/*.json` + `data/sentences/modern.json`
  dosyalarından `data/app/*.json` üretir. `data/app` elle değiştirilmez. Kelime kimliği `okunuş~yazım`: kayıtlı ilerleme buna bağlı, biçimi değişmez.
- **Konular:** `data/curriculum.mjs` (13 konu, iki bölüm: *Ekler ve tamlamalar* ve *Eski kelime kalıpları*). Harf öğretimi yoktur; örnek kelimeler derlemden sık geçenler öncelikli, tekrarsız seçilir.
- **Motor (DOM'suz, testli):** `js/engine/` text (karşılaştırma, `plausible`), srs, store (kayıt, yedek, birleştirme), progress (kaldığın metin, zorluk, istatistik), exercises, lines (satır okuma), course (bölümler, sınav, hedef, takvim, serbest çalışma), dictionary (arama), guide (rehber, rakamlar, takvim çevirici), mytext (kendi metnin), router, data, demo.
- **Ekranlar (4 sekme):** `js/ui/` read (Oku başlangıç ekranı, parça, cümle, kelime kartı), mytext (Kendi metnin), practice (Çalış, serbest çalışma, sınav), learn (Konular, konu akışı, tekrar), guide (Rehber sayfaları), dictionary (Sözlük), progress (İlerleme), settings, session, speak. Görünüm: `css/app.css`, kuralları `docs/tasarim.md`.
- **Yollar:** `#/` (Oku), `#/oku/<id>`, `#/parca/<id>`, `#/metnim`, `#/calis`, `#/calis/<tür>`, `#/tekrar`, `#/konular`, `#/ders/<id>`, `#/sinav/<bölüm>`, `#/rehber/<konu>`, `#/sozluk`, `#/sozluk/<kelime>`, `#/ilerleme`, `#/ayarlar`, `#/kaynaklar`. Eski adresler (`#/harfler`, `#/ciz`, `#/eslestir`, `#/dersler`, kaldırılan konular) anlamlı bir ekrana gider. `?demo=1` olağan ilerleme, `?demo=27` bitmiş ilerleme (kaydetmez).
- **Yeni dosya eklenince** `sw.js` içindeki `FILES` listesine de eklenir; her değişiklikten sonra `node scripts/check.mjs --stamp` `CACHE` adını yeniler (yenilenmezse güncelleme telefona hiç gitmez). Uygulama hep kayıtlı kopyayla açılır; yeni sürüm arkada iner, bir sonraki açılışta başlar.

- **Yapay zekânın yazdıkları:** kelime anlamları (`data/glossary`, 3.405 kelime biçimi) ve bugünkü Türkçe karşılıklar (`modern.json`, 432 cümle; emin olunmayanlar `low`).
  Anlamı boş kalanlar çoğunlukla bugün de kullanılan kelimelerdir. Konularda yalnız `OLD` listesindeki eski kelimelerin anlamı gösterilir.
- **`scripts/pipeline.mjs`** kalan işleri bitmiş eski işçi akışıdır; yeniden çalıştırılmaz (sözlük dosyalarının üstüne yazar).

## Kabul ölçütleri
1. Bütün metinler, konular, sınavlar ve serbest çalışmalar kilitsiz, ilk dakikadan açıktır; kolay metinler önce gelir.
2. Her seçenekli soruda tek doğru vardır.
3. Eski kayıtlar ve yedekler hatasız açılır; kelime kartları, okunan metinler, günler, ayarlar ve kalan konular korunur, kaldırılan harf/ders verisi sayılmaz ve silinmez.
4. İlerleme kapanınca kaybolmaz, yedekle taşınır. 5. İnternetsiz açılır. 6. Kaynaktan gelmeyen bilgi işaretlidir. 7. 360 px telefonda taşma yoktur (yalnız dik telefon ekranı hedeflenir).

## Çalışma ve araçlar
- **Bölümler** `js/engine/course.js` içindeki `UNITS`: iki bölüm, her birinde 20 soruluk sınav (geçme %80; geçilen sınav o bölümdeki açık konuları da bitirir). Sonuç `state.exams`, en iyisi saklanır.
- **Günlük hedef** `settings.goal` (10/20/40). `state.days` her cevabı ve ilk kez okunan her cümleyi sayar.
- **Serbest çalışma** (`practiceSession`): rakam, anlam, satir, yaz (yalnız yazma), zor. Kartı olmayan yeni kullanıcı için sık geçen kelimelerden çeker. Doğru cevap zamanı gelmemiş kartı ilerletmez, yanlış cevap hemen işler (`practise`).
- **Satır okuma** (`lines.js`): derlemden 3-6 kelimelik satırlar; `find` kelimeyi satırda bul, `line` okunuşunu seç, `gap` eksik kelimeyi yaz.
- **Rehber** (`guide.js`): Konular ekranının altında; Rumi tarih kesin, Hicri yıl hesapla ve yaklaşık. Rakamlar sayfası ve çalışması burada da yer alır.
- **Kendi metnin** (`mytext.js`): derlemde arar, isim ve fiil eklerini tahmin eder, tahmini işaretler; derlemde olmayan kelime için açıkça derlemde olmadığını söyler. Metinler yalnız cihazda (`matbu.texts`).
- **Sesli okuma** (`js/ui/speak.js`): yalnız cihazdaki Türkçe ses; yoksa düğme gizli kalır.
