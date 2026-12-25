# Matbu 0.1: nasıl kurulu

- **Veri:** `scripts/corpus.mjs` derlemi okuyup temizler; `scripts/build-data.mjs` derlem + `data/curriculum.mjs` + `data/glossary/*.json` + `data/sentences/modern.json`
  dosyalarından `data/app/*.json` üretir. `data/app` elle değiştirilmez. Kelime kimliği `okunuş~yazım`: kayıtlı ilerleme buna bağlı, biçimi değişmez.
- **Dersler:** `data/curriculum.mjs`. Örnek kelimeler yazılmaz, derlemden seçilir: yalnız o derse kadar öğretilen harfler. `pick` kural derslerinde seçimi daraltır.
- **Motor (DOM'suz, testli):** `js/engine/` text (karşılaştırma, `plausible`), srs, store (kayıt, yedek, birleştirme), progress (sıradaki adım, zorluk), exercises, router, data, demo.
- **Ekranlar:** `js/ui/` session (ders ve tekrar akışı), learn (bugün, dersler, ders, tekrar, harfler), read (liste, cümle, kelime kartı), settings. Görünüm: `css/app.css`, kuralları `docs/tasarim.md`.
- **Yollar:** `#/`, `#/dersler`, `#/ders/<id>`, `#/tekrar`, `#/oku`, `#/oku/<id>`, `#/harfler`, `#/ayarlar`, `#/kaynaklar`. `?demo=1` örnek ilerleme, kaydetmez.
- **Yeni dosya eklenince** `sw.js` içindeki `FILES` listesine de eklenir; önbellek düzeni değişirse `CACHE` adı artar.

- **Yapay zekânın yazdıkları:** kelime anlamları (`data/glossary`, 3.405 kelime biçimi) ve bugünkü Türkçe karşılıklar (`modern.json`, 432 cümle; emin olunmayanlar `low`).
  Anlamı boş kalanlar çoğunlukla bugün de kullanılan kelimelerdir. Derslerde yalnız `OLD` listesindeki eski kelimelerin anlamı gösterilir.
- **`scripts/pipeline.mjs`** kalan işleri bitmiş eski işçi akışıdır; yeniden çalıştırılmaz (sözlük dosyalarının üstüne yazar).

## 0.1 için kabul ölçütleri
1. Harf bilmeyen biri ilk dersten başlayıp hiç yönlendirme almadan 20 dersi bitirebilir. 2. Derste öğretilmemiş harf sorulmaz. 3. Her seçenekli soruda tek doğru vardır.
4. İlerleme kapanınca kaybolmaz, yedekle taşınır. 5. İnternetsiz açılır. 6. Kaynaktan gelmeyen bilgi işaretlidir. 7. 360 px telefonda ve 1200x640 tablette taşma yoktur.
