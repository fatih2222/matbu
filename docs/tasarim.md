# Matbu — Tasarım yönü

Bu belge, matbu (basılı) Osmanlıca okumayı öğreten PWA'nın görsel ve etkileşim dilini tanımlar. Telefon (390×844) ve Android tablet
(1200×640, yatay) için yazılmıştır. Belgedeki adlar (CSS değişkenleri, sınıflar) İngilizcedir; arayüz metinleri Türkçedir.
Canlı örnek: [`docs/tasarim-ornek.html`](tasarim-ornek.html) — bileşenleri açık ve koyu temada yan yana gösterir, kontrast oranlarını
sayfada yeniden hesaplar ve yüklü yazı tiplerini sınar.

> Ders adları, ders sıraları ve sayılar (ör. "Ders 4 · Be, te, se", "14 kelime") yalnızca örnektir; asıl müfredat `docs/PLAN.md`'dedir.
> Örneklerdeki Osmanlıca kelime ve cümleler derlemden alınmıştır (`data/source`, cümle `meh_ah_12`).

---

## 1. Yön: "Dizgi masası"

Bir 1900'ler matbaasının sakin düzeni: krem kâğıt, koyu mürekkep, ince çizgiler (filet), geniş kenar boşlukları ve harfin kendisine
duyulan saygı. Süs yok; karakter, ölçülü tipografiden ve dikkatli boşluktan gelir. Ekran bir kitap sayfası gibi okunur, bir oyun
gibi değil.

**İlkeler**

1. **Harf önde.** Ekrandaki en büyük, en net şey her zaman Arapça harf ya da kelimedir. Arayüz geri çekilir.
2. **Her ekranda tek bir sonraki adım.** Bir birincil düğme; diğer her şey ikincil ya da metin bağlantısıdır.
3. **Renk anlam taşır ama tek başına değil.** Doğru/yanlış her zaman simge ve sözcükle de söylenir.
4. **Sakin geri bildirim.** Sallanma, konfeti, ses, puan, seri (streak), rozet, maskot yok. "Doğru." yeterlidir.
5. **Dürüst içerik.** Derlemden gelen yazım ile yapay zekânın yazdığı ya da kesin olmayan bilgi görsel olarak ayrılır (bkz. 5.9).
6. **Kitap ölçüsü.** Satır uzunluğu sınırlı, kenar boşlukları cömert; tablet geniş diye metin yayılmaz.

**İmza öğeleri** (az ve tutarlı kullanılır)

- **Çift filet:** Bölüm başlıklarının altındaki `3px double` çizgi — dönem kitaplarındaki başlık çizgisini anımsatır.
- **Ayraç:** Sıradaki dersin kartının sağ üst köşesindeki küçük çivit kurdele. "Kaldığın yer" anlamına gelir; başka hiçbir yerde kullanılmaz.
- **Hurufat kasası:** Öğrenilen harflerin, dizgicinin harf kasası gibi bir ızgarada durduğu ilerleme görünümü.
- **Kırmızı mürekkep (rubrik):** Eski baskılardaki kırmızı vurgu rengi; yalnız "yanlış" geri bildiriminde ve hata durumlarında.
- **Yaldız:** Derste üzerinde durulan harfi kelime içinde gösteren sıcak koyu sarı-kahve.

**Kaçınılacaklar:** sahte kâğıt dokusu, eskitme lekeleri, sepya filtre, tezhip/rumi motifleri, tuğra, mühür, el yazısı (rika/divani)
yazı tipleri, yuvarlak "oyuncak" düğmeler, büyük gölgeler, gradyanlar, kırmızı bildirim noktaları, yüzdeyle bağıran ilerleme halkaları,
**yeşil ve turkuaz/teal tonları (hiçbir yerde)**.

---

## 2. Renk

Tüm metin çiftleri en az **4.5:1** kontrastlıdır. Etkileşimli öğelerin kenarlıkları (`--rule-strong`) zemine karşı en az **3:1**'dir.
Oranlar WCAG 2.x göreli parlaklık formülüyle hesaplandı ve örnek sayfada tarayıcıda yeniden hesaplanır.

### 2.1 Açık tema — "gün ışığında kâğıt"

| Token | Değer | Kullanım |
| :--- | :--- | :--- |
| `--paper` | `#F5EFE3` | Sayfa zemini |
| `--surface` | `#FBF8F1` | Kart, seçenek, alt sayfa, sekme çubuğu |
| `--surface-sunk` | `#EDE5D4` | Basılı (pressed) durum, hurufat kasasında öğrenilmiş hücre, ayar grubu zemini |
| `--ink` | `#1F1A14` | Ana metin, Arapça metin |
| `--ink-muted` | `#5A4F43` | İkincil metin, etiketler, pasif sekmeler |
| `--ink-faint` | `#74685A` | Üçüncül metin (kaynak satırı, pasif öğe). **Yalnız `--paper` ve `--surface` üzerinde** |
| `--rule` | `#DDD2BF` | Süs niteliğindeki ince çizgiler, ayırıcılar (metin değil) |
| `--rule-strong` | `#8C7D69` | Seçenek/düğme kenarlığı, filet, ilerleme boş kısmı yerine geçmeyen sınırlar |
| `--accent` | `#27407A` | Çivit mavisi: birincil düğme, etkin sekme, **doğru** geri bildirimi, odak halkası, ayraç |
| `--accent-press` | `#1D3263` | Birincil düğme basılıyken |
| `--on-accent` | `#FBF8F1` | Çivit üzerindeki metin |
| `--accent-soft` | `#E3E6F0` | Seçili ve doğru seçenek zemini |
| `--rubric` | `#9A2E1F` | Kırmızı mürekkep: **yanlış** geri bildirimi, hata |
| `--on-rubric` | `#FBF8F1` | Rubrik üzerindeki metin |
| `--rubric-soft` | `#F4E1DA` | Yanlış seçenek zemini, hata kutusu zemini |
| `--gilt` | `#8A5300` | Yaldız: vurgulanan harf, "kesin değil" rozeti |
| `--mark` | `#F1E2B8` | Okuyucuda seçili kelimenin zemini |
| `--focus` | `#27407A` | Klavye/odak halkası |
| `--scrim` | `rgb(31 26 20 / .32)` | Alt sayfa arkasındaki karartma |

### 2.2 Koyu tema — "lamba ışığında kitap"

| Token | Değer | Kullanım |
| :--- | :--- | :--- |
| `--paper` | `#17140F` | Sayfa zemini |
| `--surface` | `#211D17` | Kart, seçenek, alt sayfa, sekme çubuğu |
| `--surface-sunk` | `#2C2720` | Basılı durum, öğrenilmiş hücre |
| `--ink` | `#EDE4D3` | Ana metin |
| `--ink-muted` | `#BDB09C` | İkincil metin |
| `--ink-faint` | `#968A78` | Üçüncül metin. **Yalnız `--paper` ve `--surface` üzerinde** |
| `--rule` | `#3A342B` | Süs çizgileri |
| `--rule-strong` | `#7A6E5E` | Etkileşimli kenarlıklar, filet |
| `--accent` | `#A9B8E8` | Açık çivit |
| `--accent-press` | `#C3CDF0` | Birincil düğme basılıyken |
| `--on-accent` | `#17140F` | Çivit üzerindeki metin |
| `--accent-soft` | `#27314D` | Seçili/doğru seçenek zemini |
| `--rubric` | `#EE9C88` | Açık kırmızı mürekkep |
| `--on-rubric` | `#17140F` | Rubrik üzerindeki metin |
| `--rubric-soft` | `#3E2420` | Yanlış seçenek zemini |
| `--gilt` | `#DDB062` | Yaldız |
| `--mark` | `#3D3320` | Seçili kelime zemini |
| `--focus` | `#A9B8E8` | Odak halkası |
| `--scrim` | `rgb(0 0 0 / .5)` | Karartma |

Tonlar: kâğıt ve mürekkepler sıcak kahve ekseninde (renk açısı ≈ 35–45°), vurgu çivit mavisi (≈ 225°), rubrik kiremit kırmızısı
(≈ 8–12°), yaldız koyu sarı-kahve (≈ 36–38°). Yeşil (≈ 75–165°) ve turkuaz (≈ 165–200°) aralığında hiçbir token yoktur.

### 2.3 Kontrast tablosu

| Metin / zemin | Açık | Koyu |
| :--- | ---: | ---: |
| `ink` / `paper` | 15.1 | 14.6 |
| `ink` / `surface` | 16.3 | 13.3 |
| `ink` / `surface-sunk` | 13.8 | 11.7 |
| `ink-muted` / `paper` | 7.0 | 8.6 |
| `ink-muted` / `surface` | 7.5 | 7.9 |
| `ink-muted` / `surface-sunk` | 6.4 | 6.9 |
| `ink-faint` / `paper` | 4.7 | 5.4 |
| `ink-faint` / `surface` | 5.1 | 5.0 |
| `accent` / `paper` | 8.7 | 9.4 |
| `accent` / `surface` | 9.4 | 8.5 |
| `on-accent` / `accent` | 9.4 | 9.4 |
| `accent` / `accent-soft` | 8.0 | 6.6 |
| `ink` / `accent-soft` | 13.9 | 10.2 |
| `rubric` / `paper` | 6.6 | 8.5 |
| `rubric` / `surface` | 7.1 | 7.8 |
| `on-rubric` / `rubric` | 7.1 | 8.5 |
| `rubric` / `rubric-soft` | 6.0 | 6.6 |
| `ink` / `rubric-soft` | 13.7 | 11.3 |
| `gilt` / `paper` | 5.5 | 9.1 |
| `gilt` / `surface` | 6.0 | 8.4 |
| `gilt` / `mark` | 4.9 | 6.2 |
| `ink` / `mark` | 13.4 | 9.8 |
| `ink-muted` / `mark` | 6.2 | 5.8 |
| **Kenarlık** `rule-strong` / `surface` (≥ 3:1) | 3.8 | 3.4 |
| **Kenarlık** `rule-strong` / `paper` (≥ 3:1) | 3.5 | 3.7 |

`ink-faint`, `surface-sunk` üzerinde 4.5'in altına düşer (4.3 / 4.4); orada kullanılmaz.

### 2.4 Renk kuralları

- **Doğru = çivit + ✓ + "Doğru."**, **yanlış = rubrik + × + "Bu değil."** Renk körlüğünde mavi/kiremit ayrımı kırmızı/yeşilden çok daha
  güvenlidir; yine de simge ve sözcük her zaman vardır.
- Rubrik, uyarı ya da süs için kullanılmaz; yalnız yanlış cevap ve hata. Yaldız yalnız vurgulanan harf ve "kesin değil" için.
- Çivit dolgu yalnız birincil düğmede ve ayraçta. Bir ekranda birden fazla çivit dolgulu düğme olmaz.
- Görsel yük düz renklerle taşınır: gradyan, doku, saydamlıkla renk üretme yok (karartma `--scrim` hariç).
- `<meta name="theme-color">`: açıkta `#F5EFE3`, koyuda `#17140F`.
- Tema seçimi: varsayılan `prefers-color-scheme`; Ayarlar'dan "Açık / Koyu / Sistem" ile `html[data-theme]` üzerine yazılır.

### 2.5 Yapıştırılabilir CSS

```css
:root, [data-theme="light"] {
  color-scheme: light;
  --paper: #F5EFE3; --surface: #FBF8F1; --surface-sunk: #EDE5D4;
  --ink: #1F1A14; --ink-muted: #5A4F43; --ink-faint: #74685A;
  --rule: #DDD2BF; --rule-strong: #8C7D69;
  --accent: #27407A; --accent-press: #1D3263; --on-accent: #FBF8F1; --accent-soft: #E3E6F0;
  --rubric: #9A2E1F; --on-rubric: #FBF8F1; --rubric-soft: #F4E1DA;
  --gilt: #8A5300; --mark: #F1E2B8; --focus: #27407A;
  --scrim: rgb(31 26 20 / .32);
  --shadow-sheet: 0 -6px 24px rgb(31 26 20 / .10);
}
[data-theme="dark"] {
  color-scheme: dark;
  --paper: #17140F; --surface: #211D17; --surface-sunk: #2C2720;
  --ink: #EDE4D3; --ink-muted: #BDB09C; --ink-faint: #968A78;
  --rule: #3A342B; --rule-strong: #7A6E5E;
  --accent: #A9B8E8; --accent-press: #C3CDF0; --on-accent: #17140F; --accent-soft: #27314D;
  --rubric: #EE9C88; --on-rubric: #17140F; --rubric-soft: #3E2420;
  --gilt: #DDB062; --mark: #3D3320; --focus: #A9B8E8;
  --scrim: rgb(0 0 0 / .5);
  --shadow-sheet: none;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* same values as [data-theme="dark"] */ }
}
```

---

## 3. Yazı

### 3.1 Yazı tipleri

| Rol | Yazı tipi | Lisans | Neden |
| :--- | :--- | :--- | :--- |
| Latin arayüz ve metin | **Literata** | SIL OFL 1.1 | Google Play Kitaplar için ekranda uzun okuma amacıyla çizilmiş kitap serifi; Türkçe harfleri (ç ğ ı İ ö ş ü) kapsar. Kitap hissini arayüze taşır. |
| Arapça okuma (Okuyucu, tekrar) | **Amiri** | SIL OFL 1.1 | 20. yüzyıl başı Bulak (Emîriye) matbaası nesih hurufatının canlandırması; 1900–1928 baskı dokusuna en yakın özgür yazı tipi. |
| Arapça öğrenme (dersler, harf tabloları, seçenekler) | **Scheherazade New** | SIL OFL 1.1 | Sade, açık nesih; noktalar ve harf sınırları yeni öğrenen için net. |
| Arapça yedek | **Noto Naskh Arabic** | SIL OFL 1.1 | Paketlenmez; sistemde varsa kullanılır. Android'de sistem Arapça yazı tipinin çoğunlukla Noto ailesinden olduğu biliniyor, ancak sürüme göre değişebilir (**doğrulanmadı**). |

Ayarlar'da **Okuma yazı tipi: Matbaa (Amiri) / Sade (Scheherazade New)** seçeneği vardır; Okuyucu ve tekrar ekranını etkiler.
Dersler her zaman Sade yazı tipini kullanır: öğrenci harfi önce net biçimiyle tanır, sonra Okuyucu'da dönem baskısının görünümüyle
karşılaşır.

**`پ چ ژ گ ڭ` doğrulaması (web araması, erişim 2026-12-25)**

| Yazı tipi | پ U+067E | چ U+0686 | ژ U+0698 | گ U+06AF | ڭ U+06AD | Not |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Scheherazade New | var | var | var | var | var | SIL'in genişletilmiş Arap yazısı kapsamı ve arama sonuçları beşini de doğruluyor. En güvenilir kayıt. |
| Amiri | var | var | var | var | **büyük olasılıkla** | Farsça harfler kesin. ڭ için arama özetleri "Arapça bloğun tamamı kapsanıyor" diyor, ama Amiri değişiklik günlüğünde (`NEWS`) U+06AD ile ilgili bir kayıt bulunamadı. **Kısmen doğrulandı.** |
| Noto Naskh Arabic | var | var | var | var | var | Arama özetlerine göre; dosya açılıp glif tablosu incelenmedi. |
| Literata | — | — | — | — | — | Latin; Türkçe karakter kapsamı arama özetleriyle doğrulandı. |

Hiçbir font dosyası indirilip glif tablosu açılarak incelenmedi (bu işçinin indirme izni yok). **Uygulamaya alınmadan önce**
`docs/tasarim-ornek.html` içindeki "Harf sınaması" bölümü, yazı tipleri yüklüyken Android Chrome'da açılmalı ve beş harfin yalın,
baş, orta ve son biçimleri gözle kontrol edilmelidir. Bir harf Amiri'de yoksa tarayıcı o harfi başka bir yazı tipinden alır ve
**o harfin bitişmesi kopar**; bu durumda Okuyucu'nun varsayılanı Scheherazade New yapılır.

### 3.2 Paketleme

- Çevrimdışı çalışma için yazı tipleri uygulamayla birlikte `.woff2` olarak paketlenir (ör. `assets/fonts/`, yer `PLAN.md`'de) ve
  her ailenin `OFL.txt` lisans metni yanına konur. Google Fonts CDN'i kullanılmaz (çevrimdışı + `unicode-range` alt kümeleri
  genişletilmiş harfleri ayırabilir).
- Alt küme (subset) yapılmaz; yapılırsa `پ چ ژ گ ڭ` ve tüm konum biçimleri korunmalıdır.
- Gerekli dosyalar: Literata Regular, Italic, SemiBold; Amiri Regular; Scheherazade New Regular. Dosya adları indirilen paketteki gibi
  kalır; aşağıdaki adlar örnektir.

```css
@font-face { font-family: "Literata"; src: url("../assets/fonts/Literata-Regular.woff2") format("woff2");
             font-weight: 400; font-style: normal; font-display: swap; }
@font-face { font-family: "Literata"; src: url("../assets/fonts/Literata-Italic.woff2") format("woff2");
             font-weight: 400; font-style: italic; font-display: swap; }
@font-face { font-family: "Literata"; src: url("../assets/fonts/Literata-SemiBold.woff2") format("woff2");
             font-weight: 600; font-style: normal; font-display: swap; }
@font-face { font-family: "Amiri"; src: url("../assets/fonts/Amiri-Regular.woff2") format("woff2");
             font-weight: 400; font-display: block; }
@font-face { font-family: "Scheherazade New"; src: url("../assets/fonts/ScheherazadeNew-Regular.woff2") format("woff2");
             font-weight: 400; font-display: block; }

:root {
  --font-latin: "Literata", Georgia, "Times New Roman", serif;
  --font-read:  "Amiri", "Scheherazade New", "Noto Naskh Arabic", serif;
  --font-learn: "Scheherazade New", "Noto Naskh Arabic", "Amiri", serif;
}
```

Arapça için `font-display: block`: yedek yazı tipiyle bir an görünüp sonra değişen Arapça metin öğrenciyi şaşırtır. Fontlar yerelde
olduğundan bekleme fark edilmez.

### 3.3 Latin ölçeği (Literata)

Telefon ve tablette aynıdır; tablet daha büyük harf değil, daha çok boşluk alır.

| Token | Boyut / satır | Ağırlık | Kullanım |
| :--- | :--- | :--- | :--- |
| `--fs-display` | 28 / 34 px | 600 | Ekran başlığı ("Sıradaki adımın hazır.", "Ders bitti.") |
| `--fs-title` | 21 / 28 px | 600 | Kart başlığı, geri bildirim başlığı, kelime kartında okunuş |
| `--fs-lead` | 19 / 29 px | 400 | Ders anlatımı paragrafı |
| `--fs-body` | 17 / 26 px | 400 | Genel metin, liste satırı, Okuyucu'da Latin okunuş (italik) |
| `--fs-label` | 16 / 20 px | 600 | Düğme, seçenek etiketi (Latin seçeneklerde 20 px) |
| `--fs-meta` | 14 / 20 px | 400 / 600 | Kaynak satırı, sayaçlar, form açıklamaları |
| `--fs-eyebrow` | 13 / 16 px | 600 | Büyük harfli küçük başlık ("SIRADAKİ DERS"), `letter-spacing: .08em`, CSS `text-transform: uppercase` |
| `--fs-tab` | 13 / 16 px | 600 | Sekme etiketleri |

- Latin okunuş (transliterasyon) her yerde **italik** dizilir: kitaplarda yabancı yazının okunuşu böyle gösterilir.
- Büyük harf yalnız CSS ile yapılır ve `html lang="tr"` olmalıdır; böylece "i" → "İ" doğru çevrilir, ekran okuyucu da kelimeyi harf harf okumaz.
- Rakamlar `font-variant-numeric: tabular-nums` ile sayaçlarda hizalanır.

### 3.4 Arapça ölçeği

Nesih yazı tiplerinde noktalar ve uzun harfler satırın üstüne ve altına taşar; bu yüzden satır yüksekliği Latin'den çok büyüktür.
Amiri ve Scheherazade New'de 1.8'in altında üst üste binme ve kırpılma riski vardır.

| Token | Telefon | Tablet | Satır yük. | Yazı tipi | Kullanım |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--ar-inline` | 1.4em | 1.4em | 1 (üst satır 1.7) | learn | Türkçe cümle içinde tek harf/kelime |
| `--ar-list` | 26 px | 28 px | 1.8 | read | Oku listesi, kelime listeleri |
| `--ar-choice` | 40 px | 44 px | 1.6 | learn | Arapça seçenekler |
| `--ar-read` | 32 px | 38 px | 2.1 | read | Okuyucu metni (Ayarlar: Küçük 28/34, Orta 32/38, Büyük 38/44) |
| `--ar-word` | 48 px | 64 px | 1.7 | read/learn | Alıştırma ve tekrar sorusundaki kelime, kelime kartı başlığı (kartta 44 px) |
| `--ar-letter` | 88 px | 120 px | 1.5 | learn | Tek harf sorusu, ders anlatımındaki harf |
| `--ar-form` | 40 px | 48 px | 1.6 | learn | Harfin dört biçimi tablosu (yalın, baş, orta, son) |
| `--ar-case` | 26 px | 28 px | 1 | learn | Hurufat kasası hücresi (hücre 44×44 / 48×48) |

### 3.5 Arapça dizgi kuralları

- Her Arapça öğe `lang="ota" dir="rtl"` taşır. Türkçe metin içinde `<span lang="ota" dir="rtl">` ya da `<bdi>` kullanılır.
- **Birleşik kelime asla ayrı kutulara bölünmez.** Bir harfi renklendirmek için kelimenin içinde yalnız `color` değiştiren bir `<span>`
  kullanılır; o span'a `padding`, `margin`, `border`, `display:inline-block`, yazı tipi ya da boyut değişikliği verilmez. Bitişmenin
  korunması için span sınırına ZWJ (U+200D) konur: `<span class="hl">ب&zwj;</span>&zwj;و`. Chrome'un renk sınırında bitişmeyi
  koruduğu bilinir, ancak Android Chrome'da **örnek sayfayla doğrulanmalıdır**.
- Derlemdeki ZWNJ (U+200C, ör. `صحيفه‌لرده`) olduğu gibi korunur; temizlenmez.
- Harf biçimleri tablosunda biçimler tatvil (U+0640 `ـ`) ile gösterilir: `بـ` baş, `ـبـ` orta, `ـب` son.
- Okuyucu'da kelimeler ayrı `<span>`'lardır (kelimeler zaten boşlukla ayrıdır); kelime span'ına yatay `padding` verilmez, seçim yalnız
  zemin rengi ve `border-radius: 3px` ile gösterilir (`box-decoration-break: clone`).
- Arapça metin iki yana yaslanmaz (`text-align: start`); kaşide/uzatma ile yaslama yapılmaz.
- Satır uzunluğu: Okuyucu sütunu en çok 720 px (tablet), telefonda kenar boşlukları 20 px.
- Noktalama derlemdeki gibi gösterilir; cümle sonu noktasının yeri veri hattında düzeltilir (`PLAN.md`), arayüzde değil.

---

## 4. Boşluk, ızgara, çizgi

| Token | Değer | | Token | Değer |
| :--- | :--- | --- | :--- | :--- |
| `--space-1` | 4 px | | `--radius-s` | 4 px (rozet, kasa hücresi) |
| `--space-2` | 8 px | | `--radius-m` | 6 px (düğme, kart, seçenek) |
| `--space-3` | 12 px | | `--radius-l` | 10 px (alt sayfanın üst köşeleri) |
| `--space-4` | 16 px | | `--hairline` | 1 px `--rule` |
| `--space-5` | 24 px | | `--rule-double` | `3px double var(--rule-strong)` (filet) |
| `--space-6` | 32 px | | `--tap` | 48 px (en küçük dokunma hedefi; kural 44) |
| `--space-7` | 48 px | | `--appbar-h` | 56 px |
| `--space-8` | 64 px | | `--tabbar-h` | 64 px + `env(safe-area-inset-bottom)` |

**Telefon (< 720 px):** yan kenar 20 px; kartlar arası 12 px; bölümler arası 32 px; kart iç boşluğu 16 px. Alt sekme çubuğu.

**Tablet (≥ 720 px):** solda 96 px'lik **yan ray** (sekme çubuğunun yerine); içerik iç boşluğu 32 px yatay, 24 px dikey; içerik en çok
1040 px ve ortalı. ≥ 1000 px'de iki sütun (7/5 oranı, 24 px ara). 640 px yükseklik kısadır: ekranlar dikey kaydırmaya mümkün olduğunca
ihtiyaç duymayacak biçimde yan yana dizilir.

**Gölge yok;** katmanlar çizgiyle ayrılır. Tek istisna alt sayfa (`--shadow-sheet`, koyuda yalnız üst çizgi).

**Simgeler:** 24 px, çizgi kalınlığı 1.75, yuvarlak uçlar, `currentColor`. Dolu simge ve emoji yok.

---

## 5. Bileşenler

### 5.1 Düğmeler

| Tür | Görünüm | Kullanım |
| :--- | :--- | :--- |
| Birincil | `--accent` zemin, `--on-accent` metin, 48 px yükseklik, `--radius-m`, yatay 20 px, `--fs-label` | Ekrandaki tek sonraki adım: "Devam et", "Başla", "Alıştırmaya geç" |
| İkincil | Saydam zemin, `--accent` metin, 1 px `--rule-strong` kenarlık | "Okunuşu göster", "Dışa aktar" |
| Sessiz | Saydam, `--accent` metin, kenarlıksız, 48 px dokunma alanı | "Kapat", "Atla" |
| Pasif | `--ink-faint` metin, 1 px `--rule` kenarlık, imleç normal | Henüz kullanılamayan eylem |

Basılı: birincilde `--accent-press`, diğerlerinde `--surface-sunk` zemin. Odak: 2 px `--focus` çizgi, 2 px boşluk. Telefonda birincil
düğme tam genişliktir; tablette içeriğin sütun genişliğindedir, en çok 360 px.

### 5.2 Ders kartı

- `--surface` zemin, 1 px `--rule` kenarlık, `--radius-m`, iç boşluk 16 px (tablet 20).
- Üst satır: `--fs-eyebrow` "DERS 4" (`--ink-muted`) ve sağda durum.
- Başlık `--fs-title` ("Be, te, se"); altında bir cümlelik özet `--fs-meta`/`--ink-muted` ("Noktalar harfi değiştirir.").
- Kartın sağında dersin harfleri, `--font-learn` 32 px, RTL, harfler arası 8 px.
- **Durumlar:**
  - *Sırada:* kenarlık `--accent`; sağ üstte **ayraç** (12×20 px çivit kurdele, alt ucu V kesik); kartın içinde birincil "Başla"/"Devam et".
    Bugün ekranındaki büyük sürüm aynı karttır.
  - *Tamamlandı:* durum metni "Tamamlandı" + ✓, `--ink-muted`. Kart açılabilir (tekrar çalışmak için).
  - *Başlanmadı:* durum metni yok. Kart açılabilir; kilit simgesi kullanılmaz (sıra önerilir, dayatılmaz).
  - *Yarım:* "8 adımdan 3'ü" + ince ilerleme çizgisi.
- Kartın tamamı tek dokunma hedefidir (`<a>`); içteki düğme aynı hedefe gider.

### 5.3 Alıştırma seçenekleri

- Izgara: 2 sütun, 12 px ara (Arapça harf/kelime ya da kısa Latin). Uzun Latin seçenekler tek sütun.
- Seçenek: `--surface`, 1 px `--rule-strong`, `--radius-m`, en az 64 px yükseklik (Latin 56 px), ortalı içerik.
  Latin etiket Literata 20/600; Arapça etiket `--ar-choice`.
- Dokunmak cevabı verir (ayrı "Kontrol et" adımı yok) — kelime kurma alıştırması hariç.
- **Durumlar:**

| Durum | Zemin | Kenarlık | Ek |
| :--- | :--- | :--- | :--- |
| Normal | `--surface` | 1 px `--rule-strong` | — |
| Basılı | `--surface-sunk` | 1 px `--rule-strong` | — |
| Odak | — | + 2 px `--focus` dış çizgi | — |
| Seçili (kelime kurmada) | `--accent-soft` | 2 px `--accent` | — |
| Doğru | `--accent-soft` | 2 px `--accent` | sağda ✓, gizli metin "doğru" |
| Yanlış (seçilen) | `--rubric-soft` | 2 px `--rubric` | sağda ×, gizli metin "yanlış" |
| Doğrusu gösterilen | `--accent-soft` | 2 px `--accent` | ✓ — öğrenci yanlış seçince doğru seçenek de işaretlenir |
| Cevaptan sonra diğerleri | `--surface` | 1 px `--rule` | metin `--ink-faint`, `aria-disabled` |

- Kenarlık 1 → 2 px olurken içerik kaymasın diye seçenekler her zaman 2 px kenarlık alanı ayırır (`outline` ya da iç `box-shadow`).
- **Kelime kurma:** üstte cevap çizgisi (alt kenarı 1 px `--rule-strong`, 64 px yükseklik, RTL dolar); altta harf taşları
  (48×56 px, `--surface`, `--ar-choice` boyutunda). Taş seçilince cevap çizgisine geçer, yerinde kesik çizgili boş yuva kalır.
  Cevap çizgisindeki harfler **tek bir metin olarak** gösterilir ki bitişsin; taşlar yalnız seçim içindir. "Kontrol et" birincil düğmedir.

### 5.4 Geri bildirim

- Seçeneklerin altında, telefonda ekranın altına yapışık panel: `--surface` zemin, üstte `--rule-double` çizgi (doğruda `--accent`,
  yanlışta `--rubric` renginde), iç boşluk 16 px.
- Başlık `--fs-title`, renkli: "✓ Doğru." / "× Bu değil." Altında bir açıklama satırı `--fs-body` `--ink`, Arapça satır içinde.
- Panelin altında birincil "Devam et". Panel açılınca odak bu düğmeye gider; panel `aria-live="polite"`.
- Metin örnekleri:
  - Doğru: "Doğru. Be: altında bir nokta var."
  - Yanlış: "Bu «te». Doğrusu «be»: altında bir nokta var."
  - Kelime: "Doğru. «bu» diye okunur."
- Övgü cümleleri ("Harika!", "Süpersin!"), ünlem yığınları, ses yok. Yanlış cevap cezalandırılmaz; soru oturumun sonunda yeniden gelir.

### 5.5 Kelime kartı

Okuyucu'da bir kelimeye dokununca açılır. **Telefonda alt sayfa** (en çok ekran yüksekliğinin %60'ı, üst köşeler `--radius-l`,
`--surface`, üstte 36×4 px tutamak, arkada `--scrim` yok — metin görünür kalsın diye; dışarı dokununca kapanır). **Tablette sağda
380 px'lik sabit panel**, karartma yok.

İçerik sırası:

1. Başlık satırı: sağda Arapça kelime (`--font-read`, 44 px), solda okunuş (Literata italik 21 px).
2. Tanım listesi (`<dl>`; `dt` `--fs-meta`/600 `--ink-muted`, `dd` `--fs-body`):
   "Sözlük biçimi", "Dil bilgisi" (ör. "isim · yalın · tekil"), "Anlamı", "Bugünkü yazımı" (varsa).
3. Her alanın yanında kaynak rozeti (5.9). Yapay zekâ ya da düşük güvenli alanların metni noktalı alt çizgili.
4. Eylemler: "Biliyorum" (geçişli düğme, `aria-pressed`; basılıyken `--accent-soft` zemin + `--accent` kenar + ✓ "Biliyorum"),
   "Kapat" (sessiz).
5. Alt satır `--fs-meta` `--ink-faint`: "Kaynak: UD_Ottoman_Turkish-BOUN · meh_ah_12 · CC BY-SA 4.0".

Kart açıkken seçili kelime görünür kalacak şekilde metin kaydırılır (telefonda seçili satır kartın üstündeki alanın ortasına).

### 5.6 Okuma satırı

- Arapça metin `--ar-read`, satır yüksekliği 2.1, sağa dayalı, `--ink`.
- Kelimeler dokunulabilir (`role="button"`, `tabindex="0"`); basılıyken `--surface-sunk`, seçiliyken `--mark` zemin, odakta 2 px
  `--focus` çizgi. Bilinen/bilinmeyen kelimeler varsayılan olarak ayrıştırılmaz (sayfa sakin kalsın); Ayarlar'da
  "Bilmediğim kelimeleri işaretle" açılırsa bilinmeyenler 1 px noktalı `--gilt` alt çizgi alır.
- **Okunuş** üç kipte:
  1. *Kapalı* (varsayılan, metin hedefe uygun).
  2. *Cümle:* Arapça bloğun altında, 1 px `--rule` ayırıcıdan sonra Latin okunuş, Literata italik `--fs-body` `--ink-muted`, LTR.
  3. *Kelime altı (satır arası):* her kelime bir sütun (üstte Arapça `--ar-read`'in %90'ı, altta Latin italik 14 px `--ink-muted`);
     sütunlar RTL `flex-wrap` ile dizilir, aralar 8 px yatay / 16 px dikey. Başta öğrenci için, sonra kapatılır.
- Üst çubukta "Okunuş" düğmesi bu kipler arasında geçer (etiket o anki kipi söyler: "Okunuş: kapalı").
- Altta "‹ Önceki" / "Sonraki ›" sessiz düğmeler ve kaynak satırı.

### 5.7 Sekme çubuğu ve yan ray

- **Telefon:** altta 64 px (+ güvenli alan), `--surface`, üstte 1 px `--rule`. Beş eşit sekme: **Bugün, Dersler, Tekrar, Oku, Ayarlar**.
  Simge 24 px üstte, etiket `--fs-tab` altta. Etkin: `--ink` + sekmenin üst kenarında 2 px × 32 px `--accent` çizgi + etiket 600;
  pasif: `--ink-muted`. `aria-current="page"`.
- **Tablet:** solda 96 px yan ray, `--surface`, sağda 1 px `--rule`; en üstte "Matbu" yazısı; sekmeler 64 px yüksekliğinde dikey;
  etkin sekmenin solunda 2 px × 32 px `--accent` çizgi.
- Sayı rozeti, kırmızı nokta, titreşim yok. Tekrar sayısı yalnız Bugün ekranında yazar.
- Ders (`#/ders/<id>`) ve Okuyucu (`#/oku/<id>`) **odak kipidir**: sekme çubuğu/yan ray gizlenir, üst çubukta × (ders) ya da ‹ (okuyucu) çıkar.

### 5.8 İlerleme

- **Ders içi adım çizgisi:** üst çubuğun altında 4 px yükseklikte, adım sayısı kadar parça, aralar 2 px. Bitmiş parçalar `--accent`,
  o anki parça `--ink-muted`, kalanlar `--rule`. Sağda `--fs-meta` "3 / 8". `role="progressbar"` + `aria-valuetext="8 adımdan 3."`.
- **Bölüm çizgisi:** Bugün ve Dersler'de 6 px yükseklik, `--rule` zemin üzerinde `--accent` dolgu, `--radius-s`; yanında metin
  "Bölüm 1 · 9 dersten 4'ü".
- **Hurufat kasası:** öğrenilen harfler ızgarası; RTL (ilk harf sağ üstte), telefonda 7 sütun × 44 px hücre, 6 px ara; tablette 7 × 48.
  Öğrenilmiş: `--surface-sunk` zemin, 1 px `--rule-strong`, harf `--ink`. Öğrenilmemiş: saydam, 1 px kesik `--rule`, harf `--ink-faint`.
  Her hücrede gizli metin ("be, öğrenildi"). Altında "12 harf öğrendin". Dokununca o harfin dersine gider.
- Yüzde halkası, seri sayacı, günlük hedef baskısı yok.

### 5.9 Kaynak rozetleri

`CLAUDE.md` gereği kaynaksız ya da yapay zekâ üretimi bilgi arayüzde belli edilir.

| Rozet | Metin | Görünüm | Ne zaman |
| :--- | :--- | :--- | :--- |
| Derlem | "Derlem" | `--ink-muted` metin, 1 px düz `--rule-strong`, `--radius-s`, 13/600 | Yazım ve okunuş derlemden |
| Kaynaklı | "Kaynak: …" | aynı | Güvenilir bir kaynaktan (kaynak adı yazılır) |
| Kesin değil | "Kesin değil" | `--gilt` metin, 1 px kesik `--gilt` | Veride güven düzeyi düşük |
| Yapay zekâ | "Yapay zekâ yazdı · doğrulanmadı" | `--ink-muted` metin, 1 px kesik `--rule-strong` | Anlam/örnek/açıklama yapay zekâ üretimi |

Rozetler 24 px yüksekliğinde metin etiketidir (dokunma hedefi değildir); dokunulabilir yapılırsa 48 px alan alır ve Kaynaklar ekranındaki
açıklamaya gider. Kesin olmayan metnin kendisi `text-decoration: underline dotted var(--ink-faint)` alır.

### 5.10 Üst çubuk

56 px, `--paper` zemin, altta 1 px `--rule`. Üst düzey ekranlarda solda ekran adı (Literata 21/600; Bugün'de "Matbu").
Odak kipinde solda × / ‹ (48×48 hedef), ortada bağlam ("Ders 4 · Be, te, se"), sağda sayaç ya da tek eylem.

---

## 6. Hareket

Hareket yalnız neyin değiştiğini göstermek içindir; hiçbir şey sekmez, sallanmaz, döngüde dönmez.

| Token | Değer |
| :--- | :--- |
| `--dur-fast` | 120 ms — basılma, renk/kenarlık değişimi |
| `--dur-base` | 200 ms — geri bildirim paneli, ekran içeriği girişi |
| `--dur-slow` | 320 ms — alt sayfa, ilerleme dolumu |
| `--ease-out` | `cubic-bezier(.2, .8, .2, 1)` |
| `--ease-in-out` | `cubic-bezier(.4, 0, .2, 1)` |

- **Ekran geçişi:** yeni içerik 160 ms'de opaklık 0 → 1 ve 4 px aşağıdan yerine; eski içerik anında gider. Yatay kaydırma yok.
- **Seçenek:** renk ve kenarlık 120 ms. Yanlışta sallanma yok.
- **Geri bildirim paneli:** 200 ms, 8 px aşağıdan + opaklık.
- **Alt sayfa:** 320 ms aşağıdan yukarı; kapanış 200 ms. Tablette panel içeriği 160 ms çapraz geçiş.
- **İlerleme:** parça/çizgi dolumu 320 ms.
- **Okunuş göster/gizle:** 160 ms opaklık; yükseklik canlandırılmaz.
- `prefers-reduced-motion: reduce`: tüm konum değişimleri kaldırılır, yalnız 120 ms'lik opaklık kalır.
- Yükleme göstergesi döngüsel değildir: 300 ms'den uzun süren yüklemede düz metin "Hazırlanıyor…" çıkar.

---

## 7. Durumlar

### 7.1 Etkileşim durumları (tüm dokunulabilir öğeler)

Normal · basılı (`--surface-sunk` / `--accent-press`) · odak (2 px `--focus`, 2 px boşluk; yalnız `:focus-visible`) · seçili ·
pasif (`--ink-faint`, `aria-disabled`) · doğru · yanlış. Fareli tablette `:hover` basılı durumla aynıdır ama yalnız
`@media (hover: hover)` içinde.

### 7.2 Ekran durumları ve metinleri

| Durum | Görünüm | Metin |
| :--- | :--- | :--- |
| Yükleniyor | Ortalı `--fs-body` `--ink-muted`, 300 ms gecikmeli | "Hazırlanıyor…" |
| Boş: tekrar yok | Ortalı, üstte çift filet; birincil düğme | "Bugün tekrar edecek kelime yok." / "Yeni bir derse geçebilir ya da okumaya başlayabilirsin." [Oku] |
| Boş: okunabilir cümle yok | Aynı | "Okumaya hazır cümle henüz yok. Birkaç ders daha bitirince burada cümleler çıkacak." [Derslere git] |
| Hata: veri yüklenemedi | `--rubric-soft` kutu, 1 px `--rubric` sol kenar 4 px, metin `--ink` | "Veriler yüklenemedi." / "Sayfayı yenilemeyi dene. Çalışman cihazında kayıtlı, kaybolmadı." [Yeniden dene] |
| Hata: yedek okunamadı | Aynı | "Bu dosya Matbu yedeği değil ya da bozuk. Mevcut ilerlemen değişmedi." |
| Onay: yedek içe aktarma | Alt sayfa, iki düğme | "Bu yedek mevcut ilerlemenin yerine geçecek. Devam edilsin mi?" [Yedeği yükle] [Vazgeç] |
| Güncelleme hazır | Üst çubuğun altında ince şerit, `--surface` | "Yeni sürüm hazır." [Yenile] |
| Demo (`?demo=1`) | Üst çubukta `--gilt` kesik kenarlı etiket | "Örnek veri — kaydedilmiyor" |
| Çevrimdışı | Gösterilmez; uygulama zaten çevrimdışı çalışır | — |

### 7.3 Arayüz dili

Sade, kısa, "sen" diliyle. Fiil başta: "Devam et", "Başla", "Okunuşu göster", "Biliyorum", "Dışa aktar", "İçe aktar".
Tekrar puanlaması: "Bilemedim / Zorlandım / Bildim". Teknik kelime yok ("veritabanı", "senkronizasyon" değil, "kayıt", "yedek").

---

## 8. Ekranlar: yerleşim taslakları

Ölçüler px'tir. Kutu içindeki `[Arapça …]` Arapça metnin yerini ve boyutunu gösterir (taslakta Arapça harf kullanılmadı, çünkü sağdan
sola metin düz yazı hizasını bozar). Telefonda sekme çubuğu altta, tablette yan ray solda.

### 8.1 Bugün — `#/`

**390×844**

```
┌────────────────────────────────────┐
│ Matbu                              │
├────────────────────────────────────┤
│ BUGÜN                              │
│ Sıradaki adımın hazır.             │
│ ┌────────────────────────────────┐ │
│ │ DERS 4 · SIRADA       [Arapça] │ │
│ │ Be, te, se                     │ │
│ │ Noktalar harfi değiştirir.     │ │
│ │ ┌────────────────────────────┐ │ │
│ │ │          Devam et          │ │ │
│ │ └────────────────────────────┘ │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ Tekrar · 14 kelime hazır     › │ │
│ ├────────────────────────────────┤ │
│ │ Oku · 3 cümle sana uygun     › │ │
│ └────────────────────────────────┘ │
│ ══════════════════════════════════ │
│ HURUFAT KASASI    12 harf öğrendin │
│ [ ][ ][ ][ ][ ][ ][ ]              │
│ [ ][ ][ ][ ][ ][ ][ ]              │
│ (kayar)                            │
├────────────────────────────────────┤
│ Bugün Dersler Tekrar  Oku  Ayarlar │
└────────────────────────────────────┘
```

- Üst çubuk 56; içerik 20 kenar; sıradaki ders kartı ≈ 232 (ayraçlı, Arapça harfler 40 px); Tekrar/Oku satırları 64'er.
- Sırada ders yoksa (hepsi bitti) kart "Okumaya devam et" der ve Okuyucu'ya gider. İlk açılışta kart "Ders 1"i önerir; üstte bir
  cümlelik karşılama: "Arap harflerini sıfırdan, basılı metinle öğreneceksin."
- Hurufat kasası ekranın altından taşar; kaydırınca görünür. Bölüm çizgisi kasanın üstünde.

**1200×640**

```
┌─────────┬──────────────────────────────────────────────────────────────────┐
│ Matbu   │ BUGÜN                                                            │
│         │ Sıradaki adımın hazır.                                           │
│> Bugün  │ ┌────────────────────────────────────┐ ┌───────────────────────┐ │
│  Dersler│ │ DERS 4 · SIRADA                    │ │ HURUFAT KASASI        │ │
│  Tekrar │ │ Be, te, se      [Arapça, 56 px]    │ │ [ ][ ][ ][ ][ ][ ][ ] │ │
│  Oku    │ │ Noktalar harfi değiştirir.         │ │ [ ][ ][ ][ ][ ][ ][ ] │ │
│  Ayarlar│ │                                    │ │ 12 harf öğrendin      │ │
│         │ │                                    │ └───────────────────────┘ │
│         │ │                                    │ ┌───────────────────────┐ │
│         │ │ ┌────────────────────────────────┐ │ │ Tekrar · 14 hazır   › │ │
│         │ │ │            Devam et            │ │ ├───────────────────────┤ │
│         │ │ └────────────────────────────────┘ │ │ Oku · 3 cümle uygun › │ │
│         │ └────────────────────────────────────┘ └───────────────────────┘ │
└─────────┴──────────────────────────────────────────────────────────────────┘
```

- Yan ray 96; içerik 7/5 iki sütun. Sol: büyük ders kartı (bölüm çizgisi kartın altında). Sağ: kasa (7 × 48 hücre) ve iki satır.
- Kasa üç satırı aşarsa kendi içinde değil, sayfa kayar.

### 8.2 Dersler — `#/dersler`

**390×844**

```
┌────────────────────────────────────┐
│ Dersler                            │
├────────────────────────────────────┤
│ BÖLÜM 1 · HARFLER                  │
│ ══════════════════════════════════ │
│ ┌────────────────────────────────┐ │
│ │ 3  Ders adı              Bitti │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ 4  Be, te, se           SIRADA │ │
│ │    [Arapça harfler]  [ Başla ] │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │ 5  Ders adı                    │ │
│ └────────────────────────────────┘ │
│ BÖLÜM 2 · BİTİŞME                  │
│ ══════════════════════════════════ │
│ ...                                │
├────────────────────────────────────┤
│ Bugün Dersler Tekrar  Oku  Ayarlar │
└────────────────────────────────────┘
```

- Bölüm başlığı `--fs-eyebrow` + çift filet + "9 dersten 4'ü" bölüm çizgisi. Kartlar 12 ara, kapalı kart 72, sıradaki kart 120.
- Açılışta sayfa sıradaki derse kaydırılır.

**1200×640**

```
┌─────────┬──────────────────────────────────────────────────────────────────┐
│ Matbu   │ Dersler                                                          │
│         │ BÖLÜM 1 · HARFLER                                                │
│         │ ════════════════════════════════════════════════════════════════ │
│  Bugün  │ ┌─────────────────────────────┐ ┌─────────────────────────────┐  │
│> Dersler│ │ 3  Ders adı           Bitti │ │ 4  Be, te, se        SIRADA │  │
│  Tekrar │ │    [Arapça harfler]         │ │    [Arapça harfler] [Başla] │  │
│  Oku    │ └─────────────────────────────┘ └─────────────────────────────┘  │
│  Ayarlar│ ┌─────────────────────────────┐ ┌─────────────────────────────┐  │
│         │ │ 5  Ders adı                 │ │ 6  Ders adı                 │  │
│         │ │    [Arapça harfler]         │ │    [Arapça harfler]         │  │
│         │ └─────────────────────────────┘ └─────────────────────────────┘  │
│         │ BÖLÜM 2 · BİTİŞME                                                │
│         │ ════════════════════════════════════════════════════════════════ │
│         │ ...                                                              │
└─────────┴──────────────────────────────────────────────────────────────────┘
```

- İki sütunlu kart ızgarası, kartlar eşit yükseklik (112). Sıra soldan sağa, yukarıdan aşağı (arayüz Türkçe, LTR).

### 8.3 Ders — anlatım — `#/ders/<id>` (ilk adım)

**390×844**

```
┌────────────────────────────────────┐
│ ×  Ders 4 · Be, te, se       1 / 8 │
│ ━━━━────────────────────────────── │
│                                    │
│          [3 harf, 88 px]           │
│                                    │
│   Son    Orta   Baş    Yalın       │
│   [ ]    [ ]    [ ]    [ ]         │
│                                    │
│ Üç harfin gövdesi aynı. Farkı      │
│ noktalar yapar: be altta bir,      │
│ te üstte iki, se üstte üç nokta.   │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ Örnek kelime: [Arapça] = bu    │ │
│ └────────────────────────────────┘ │
│                                    │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │        Alıştırmaya geç         │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

- Odak kipi: sekme çubuğu yok. Üst çubuk 56 + adım çizgisi 4 (16 dikey boşlukla).
- Harf(ler) `--ar-letter`; biçim tablosu `--ar-form`, başlıkları sağdan sola: Yalın, Baş, Orta, Son (taslakta soldan okunur).
- Anlatım `--fs-lead`, en çok 4 kısa cümle. Örnek kelimede incelenen harf `--gilt` ile vurgulu (bkz. 3.5).
- Alttaki birincil düğme ekrana yapışık (alt kenardan 16 + güvenli alan); üstünde 1 px `--rule`.

**1200×640**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ×  Ders 4 · Be, te, se                                               1 / 8 │
│ ━━━━━━━━━───────────────────────────────────────────────────────────────── │
│                                                                            │
│   ┌──────────────────────────────────┐   Üç harfin gövdesi aynı.           │
│   │                                  │   Farkı noktalar yapar:             │
│   │       [3 harf, 120 px]           │   be altta bir, te üstte iki,       │
│   │                                  │   se üstte üç nokta.                │
│   │  Son     Orta     Baş    Yalın   │                                     │
│   │  [ ]     [ ]      [ ]    [ ]     │   Örnek: [Arapça, 40 px] = bu       │
│   └──────────────────────────────────┘                                     │
│                                                                            │
│                                          ┌─────────────────────────────┐   │
│                                          │      Alıştırmaya geç        │   │
│                                          └─────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────────┘
```

- Sol: harf paneli (`--surface`, 1 px `--rule`), sağ: anlatım sütunu (en çok 420). Düğme anlatım sütununun altında.

### 8.4 Ders — alıştırma ve geri bildirim — `#/ders/<id>` (sonraki adımlar)

**390×844**

```
┌────────────────────────────────────┐
│ ×  Ders 4 · Be, te, se       3 / 8 │
│ ━━━━━━━━━━━━────────────────────── │
│                                    │
│ Bu harfin adı ne?                  │
│                                    │
│         [tek harf, 88 px]          │
│                                    │
│ ┌───────────────┐┌───────────────┐ │
│ │      be  ✓    ││      te       │ │
│ └───────────────┘└───────────────┘ │
│ ┌───────────────┐┌───────────────┐ │
│ │      se       ││      nun      │ │
│ └───────────────┘└───────────────┘ │
│                                    │
│ ══════════════════════════════════ │
│ ✓ Doğru.                           │
│ Be: altında bir nokta var.         │
│ ┌────────────────────────────────┐ │
│ │            Devam et            │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

- Soru `--fs-title`; soru öğesi ortalı, üstte 32 boşluk. Seçenekler 2 × 2, 64 yükseklik, 12 ara.
- Geri bildirim paneli cevaptan sonra alttan gelir (çift filet çivit ya da rubrik renginde); panel gelene kadar o alan boştur,
  seçenekler yer değiştirmez.
- Diğer alıştırma türleri aynı iskeleti kullanır: soru satırı → soru öğesi → cevap alanı → geri bildirim.
  Arapça → Latin okuma: soru öğesi `--ar-word`, seçenekler Latin, tek sütun. Kelime kurma: cevap çizgisi + harf taşları + "Kontrol et".
  Benzer harf ayırt etme: seçenekler Arapça (`--ar-choice`), 2 × 2.

**1200×640**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ×  Ders 4 · Be, te, se                                               3 / 8 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━────────────────────────────────────────────── │
│                                                                            │
│   Bu harfin adı ne?                                                        │
│   ┌──────────────────────────────────┐  ┌──────────────┐  ┌──────────────┐ │
│   │                                  │  │     be  ✓    │  │      te      │ │
│   │        [tek harf, 120 px]        │  └──────────────┘  └──────────────┘ │
│   │                                  │  ┌──────────────┐  ┌──────────────┐ │
│   │                                  │  │      se      │  │     nun      │ │
│   └──────────────────────────────────┘  └──────────────┘  └──────────────┘ │
│                                         ══════════════════════════════════ │
│                                         ✓ Doğru. Be: altında bir nokta.    │
│                                         ┌────────────────────────────────┐ │
│                                         │            Devam et            │ │
│                                         └────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

- Sol: soru öğesi paneli; sağ: seçenekler (2 × 2, 72 yükseklik) ve altında geri bildirim. Her şey 640 yüksekliğe kaydırmasız sığar.

### 8.5 Ders sonu

**390×844**

```
┌────────────────────────────────────┐
│ ×                                  │
│                                    │
│ DERS 4                             │
│ Ders bitti.                        │
│ ══════════════════════════════════ │
│ Öğrendiğin harfler                 │
│ [ ][ ][ ]                          │
│                                    │
│ İlk denemede doğru           7 / 8 │
│ Tekrara eklenen kelime           3 │
│                                    │
│ ┌────────────────────────────────┐ │
│ │      Sıradaki ders: Ders 5     │ │
│ └────────────────────────────────┘ │
│ ┌────────────────────────────────┐ │
│ │       Bugün ekranına dön       │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

- Öğrenilen harfler hurufat kasası hücreleriyle (48 px) gösterilir. Sayılar `tabular-nums`, sağa dayalı. Yıldız, puan, kutlama yok.
- Birincil: sıradaki ders; ikincil: Bugün.

**1200×640**

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ×                                                                          │
│                                                                            │
│   DERS 4                                 Öğrendiğin harfler                │
│   Ders bitti.                            [ ][ ][ ]                         │
│   ══════════════════════════════════                                       │
│   İlk denemede doğru            7 / 8    ┌────────────────────────────────┐ │
│   Tekrara eklenen kelime            3    │      Sıradaki ders: Ders 5     │ │
│                                          └────────────────────────────────┘ │
│                                          ┌────────────────────────────────┐ │
│                                          │       Bugün ekranına dön       │ │
│                                          └────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

### 8.6 Tekrar — `#/tekrar`

**390×844**

```
┌────────────────────────────────────┐
│ Tekrar                      4 / 14 │
├────────────────────────────────────┤
│                                    │
│ Bu kelimeyi oku.                   │
│                                    │
│       [Arapça kelime, 48 px]       │
│                                    │
│ ┌────────────────────────────────┐ │
│ │         Okunuşu göster         │ │
│ └────────────────────────────────┘ │
│ (açılınca) okunuşu: gece           │
│ ┌──────────┐┌──────────┐┌────────┐ │
│ │Bilemedim ││Zorlandım ││ Bildim │ │
│ └──────────┘└──────────┘└────────┘ │
├────────────────────────────────────┤
│ Bugün Dersler Tekrar  Oku  Ayarlar │
└────────────────────────────────────┘
```

- Önce yalnız kelime ve "Okunuşu göster" (ikincil). Dokununca okunuş (italik `--fs-title`), sözlük biçimi ve anlam (rozetleriyle)
  açılır; düğme yerini üç puan düğmesine bırakır (eşit genişlik, 48 yükseklik, ikincil stil; hiçbiri renkli değil).
- Kelime türü harf ise soru öğesi `--ar-letter` olur. Oturum bitince 7.2'deki boş durum.

**1200×640**

```
┌─────────┬──────────────────────────────────────────────────────────────────┐
│ Matbu   │ Tekrar                                                    4 / 14 │
│         │ ──────────────────────────────────────────────────────────────── │
│  Bugün  │                                                                  │
│  Dersler│ Bu kelimeyi oku.                                                 │
│> Tekrar │                                                                  │
│  Oku    │                    [Arapça kelime, 64 px]                        │
│  Ayarlar│                                                                  │
│         │                  okunuşu: gece · isim                            │
│         │                                                                  │
│         │       ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│         │       │  Bilemedim   │  │  Zorlandım   │  │    Bildim    │       │
│         │       └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────┴──────────────────────────────────────────────────────────────────┘
```

- Kart en çok 640 genişliğinde ortalı. Örnek kelime `كيجه` (gece), derlem `meh_ah_12`.

### 8.7 Oku — liste — `#/oku`

**390×844**

```
┌────────────────────────────────────┐
│ Oku                                │
├────────────────────────────────────┤
│ SANA UYGUN · kolaydan zora         │
│ ══════════════════════════════════ │
│       … [Arapça cümle başı, 26 px] │
│ 8 kelime · 7'sini biliyorsun       │
│ ────────────────────────────────── │
│       … [Arapça cümle başı, 26 px] │
│ 12 kelime · 9'unu biliyorsun       │
│ ────────────────────────────────── │
│       … [Arapça cümle başı, 26 px] │
│ 15 kelime · 10'unu biliyorsun      │
│ ...                                │
├────────────────────────────────────┤
│ Bugün Dersler Tekrar  Oku  Ayarlar │
└────────────────────────────────────┘
```

- Her satır bir dokunma hedefi (en az 72): üstte Arapça (`--ar-list`, en çok 2 satır, taşan kısım solda "…" ile kesilir), altta
  `--fs-meta` `--ink-muted` bilgi. Okunmuş cümlelerin bilgi satırının sonunda "· okundu".
- Listenin altında "TÜMÜ" bölümü: zorluk sırasına göre bütün cümleler.

**1200×640**

```
┌─────────┬──────────────────────────────────────────────────────────────────┐
│ Matbu   │ Oku                                                              │
│         │ SANA UYGUN · kolaydan zora                                       │
│  Bugün  │ ════════════════════════════════════════════════════════════════ │
│  Dersler│ 8 kelime · 7'sini biliyorsun        … [Arapça cümle başı, 26 px] │
│  Tekrar │ ──────────────────────────────────────────────────────────────── │
│> Oku    │ 12 kelime · 9'unu biliyorsun        … [Arapça cümle başı, 26 px] │
│  Ayarlar│ ──────────────────────────────────────────────────────────────── │
│         │ 15 kelime · 10'unu biliyorsun       … [Arapça cümle başı, 26 px] │
│         │ ──────────────────────────────────────────────────────────────── │
│         │ ...                                                              │
└─────────┴──────────────────────────────────────────────────────────────────┘
```

- Geniş ekranda bilgi solda, Arapça sağda aynı satırda (tek satır, 64 yükseklik).

### 8.8 Okuyucu ve kelime kartı — `#/oku/<id>`

**390×844** (kelime kartı açık)

```
┌────────────────────────────────────┐
│ ‹  Cümle 2 / 40           [Okunuş] │
├────────────────────────────────────┤
│                                    │
│    [Arapça satır 1, 32 px, sağdan] │
│  [satır 2 — seçili kelime vurgulu] │
│                                    │
│ İşte bu gece mehtab Ağustosun son  │
│ mehtabı.                           │
│                                    │
│      ‹ Önceki        Sonraki ›     │
├────────────────────────────────────┤
│               ━━━━                 │
│ mehtab       [Arapça kelime 48 px] │
│ Sözlük biçimi: mehtap · isim       │
│ Anlamı: ay ışığı  [Yapay zekâ]     │
│ Kaynak: BOUN · meh_ah_12           │
│ ┌───────────────┐┌───────────────┐ │
│ │   Biliyorum   ││     Kapat     │ │
│ └───────────────┘└───────────────┘ │
└────────────────────────────────────┘
```

- Odak kipi, sekme çubuğu yok. Metin `--ar-read`; okunuş "Cümle" kipinde açık gösterildi.
- Kelime kartı alt sayfa (≈ 360 yükseklik); seçili kelime `--mark` zeminde ve kartın üstünde kalan alanda görünür.
- Taslaktaki anlam alanı yapay zekâ rozetini göstermek için örnektir.

**1200×640**

```
┌──────────────────────────────────────────────┬─────────────────────────────┐
│ ‹  Cümle 2 / 40                    [Okunuş]  │ KELİME                      │
│                                              │ mehtab   [Arapça, 48 px]    │
│              [Arapça satır 1, 38 px, sağdan] │ Sözlük biçimi: mehtap       │
│            [satır 2 — seçili kelime vurgulu] │ Dil bilgisi: isim,          │
│                                              │ iyelik 3. tekil             │
│ İşte bu gece mehtab Ağustosun son mehtabı.   │ Anlamı: ay ışığı            │
│                                              │ [Yapay zekâ, doğrulanmadı]  │
│                                              │ Kaynak: BOUN · meh_ah_12    │
│                                              │ ┌─────────────────────────┐ │
│                                              │ │        Biliyorum        │ │
│                                              │ └─────────────────────────┘ │
│      ‹ Önceki                 Sonraki ›      │                             │
└──────────────────────────────────────────────┴─────────────────────────────┘
```

- Odak kipi, yan ray yok. Metin sütunu esnek (en çok 720), sağda 380 px kelime paneli, arada 1 px `--rule`.
- Kelime seçilmemişken panelde yardım metni: "Bir kelimeye dokun; okunuşu ve anlamı burada çıkar." ve cümlenin kaynak bilgisi.

### 8.9 Ayarlar — `#/ayarlar`

**390×844**

```
┌────────────────────────────────────┐
│ Ayarlar                            │
├────────────────────────────────────┤
│ GÖRÜNÜM                            │
│ ┌──────────┐┌──────────┐┌────────┐ │
│ │  Açık    ││  Koyu    ││ Sistem │ │
│ └──────────┘└──────────┘└────────┘ │
│ Arapça yazı boyutu                 │
│ ┌──────────┐┌──────────┐┌────────┐ │
│ │  Küçük   ││  Orta    ││ Büyük  │ │
│ └──────────┘└──────────┘└────────┘ │
│ [önizleme: Arapça satır]           │
│ Okuma yazı tipi: Matbaa · Sade     │
│ ══════════════════════════════════ │
│ YEDEK                              │
│ Dışa aktar (dosya indir)         › │
│ İçe aktar (dosya seç)            › │
│ ══════════════════════════════════ │
│ HAKKINDA                           │
│ Kaynaklar ve lisans              › │
│ Sürüm 0.1                          │
├────────────────────────────────────┤
│ Bugün Dersler Tekrar  Oku  Ayarlar │
└────────────────────────────────────┘
```

- Seçim grupları bölümlü düğme (segmented): seçili parça `--accent-soft` zemin + 2 px `--accent` kenar + ✓; `role="radiogroup"`.
- Önizleme satırı derlemden kısa bir cümleyi seçili boyut ve yazı tipiyle gösterir.
- "Kaynaklar ve lisans" ayrı bir sayfa açar: derlem adı, CC BY-SA 4.0, yazı tiplerinin OFL lisansları, yapay zekâ içeriğinin nasıl
  işaretlendiği (5.9'daki rozetlerin açıklaması).

**1200×640**

```
┌─────────┬──────────────────────────────────────────────────────────────────┐
│ Matbu   │ Ayarlar                                                          │
│         │                                                                  │
│  Bugün  │ GÖRÜNÜM                          YEDEK                           │
│  Dersler│ [ Açık ] [ Koyu ] [ Sistem ]     Dışa aktar (dosya indir)      › │
│  Tekrar │ Arapça yazı boyutu               İçe aktar (dosya seç)         › │
│  Oku    │ [ Küçük ] [ Orta ] [ Büyük ]     ──────────────────────────────  │
│> Ayarlar│ [önizleme: Arapça satır]         HAKKINDA                        │
│         │ Okuma yazı tipi                  Kaynaklar ve lisans           › │
│         │ [ Matbaa ] [ Sade ]              Sürüm 0.1                       │
└─────────┴──────────────────────────────────────────────────────────────────┘
```

---

## 9. Erişilebilirlik kontrol listesi

- Metin kontrastı ≥ 4.5:1, etkileşimli kenarlık ≥ 3:1 (bkz. 2.3).
- Dokunma hedefi ≥ 48 px (kural 44); bitişik hedefler arası ≥ 8 px.
- Doğru/yanlış renkle tek başına anlatılmaz (simge + sözcük + gizli metin).
- `html lang="tr"`, Arapça `lang="ota" dir="rtl"`.
- Geri bildirim `aria-live="polite"`; ilerleme `role="progressbar"`; sekmeler `aria-current="page"`; geçişli düğmeler `aria-pressed`.
- Odak sırası görsel sırayı izler; alt sayfa açılınca odak karta, kapanınca kelimeye döner.
- Sistem yazı boyutu büyütülünce (Chrome %130'a kadar) satırlar kırılır ama hiçbir şey üst üste binmez; sabit yükseklikli metin kutusu yok.
- `prefers-reduced-motion` desteklenir.

---

## 10. Doğrulanmayanlar ve açık noktalar

- **Amiri'de ڭ (U+06AD):** kısmen doğrulandı (bkz. 3.1). Örnek sayfadaki harf sınamasıyla Android Chrome'da kontrol edilmeli.
- **Font dosyaları:** hiçbiri indirilip açılmadı; glif kapsamları web araması özetlerine dayanıyor. Dosya boyutları ölçülmedi.
- **Renkli harfte bitişme:** Chrome'un `color` değişen span sınırında bitişmeyi koruduğu yaygın bilgi; hedef cihazda örnek sayfayla
  sınanmalı. Bozulursa harf vurgusu kelimenin altına çizgi ya da harfin ayrıca büyük gösterilmesiyle yapılır.
- **Android sistem Arapça yazı tipi:** Noto Naskh Arabic olduğu varsayıldı, sürüme göre değişebilir.
- Kontrast değerleri elle hesaplandı; örnek sayfa aynı formülle tarayıcıda yeniden hesaplar ve geçer/kalır gösterir.
- Hurufat kasasındaki harf listesi ve sırası müfredattan (`PLAN.md`) gelmelidir; örnek sayfadaki liste yalnız görünüm içindir.

## Kaynaklar (erişim: 2026-12-25)

- Amiri: https://fonts.google.com/specimen/Amiri · https://github.com/aliftype/amiri
- Scheherazade New: https://software.sil.org/scheherazade/ · https://fonts.google.com/specimen/Scheherazade+New
- Noto Naskh Arabic: https://fonts.google.com/specimen/Noto+Naskh+Arabic
- Literata: https://fonts.google.com/specimen/Literata
- SIL Open Font License: https://openfontlicense.org
- Unicode Arapça bloğu (U+0600–U+06FF): https://www.unicode.org/charts/PDF/U0600.pdf
- WCAG 2.1 kontrast ölçütü: https://www.w3.org/TR/WCAG21/#contrast-minimum
- Ayrıca proje içi: [`docs/arastirma-kaynaklar.md`](arastirma-kaynaklar.md), bölüm 4 (yazı tipi karşılaştırması).
