# Matbu — Tasarım Sistemi (Yön B: Net Ürün)

Bu belge, Matbu'nun dikey telefon odaklı (360–430 px; geniş pencerelerde ortalı en fazla 480 px sütun) tasarım sistemini özetler. Hedef; temiz nötr yüzeyler, yüksek okunaklılık, dokunsal alıştırma düğmeleri ve matbu Osmanlıca metni her ekranda başrole koyan modern bir okuma aracı dilidir. Yeşil, turkuaz ve teal hiçbir yerde kullanılmaz.

## 1. Renkler ve Kontrast

Tüm metin çiftleri en az 4.5:1, etkileşimli kenarlıklar (`--rule-strong`) en az 3:1 kontrastlıdır. Koyu tema, açık temanın ters çevrilmesi değil; ayrı tasarlanmış derin nötr katmanlardır.

| Token | Açık | Koyu | Kullanım |
| :--- | :--- | :--- | :--- |
| `--paper` | `#F4F5F7` | `#111216` | Sayfa zemini, `<meta name="theme-color">` |
| `--surface` | `#FFFFFF` | `#1A1C23` | Kartlar, alt sayfa, alt çubuk |
| `--surface-sunk` | `#EAECEF` | `#252833` | Basılı durum, rozet zemini, ikincil yüzey |
| `--surface-subtle` | `#F8F9FB` | `#15171D` | İkincil kart içi, kapalı öğeler |
| `--seg-track` / `--seg-thumb` | `#EAECEF` / `#FFFFFF` | `#0E1015` / `#2A2E3B` | Segmentli seçiciler (`.seg`, `.switch`) |
| `--ink` / `--ink-muted` / `--ink-faint` | `#111318` / `#525866` / `#676E7E` | `#F2F4F8` / `#A4AAB8` / `#868D9E` | Ana, ikincil ve üçüncül metin |
| `--rule` / `--rule-strong` | `#E2E5EC` / `#7E8596` | `#2A2E3A` / `#6A7185` | İnce ayırıcılar ve etkileşimli kenarlıklar |
| `--accent` / `--accent-press` | `#4E34D4` / `#3C24B8` | `#A99BFF` / `#BFB4FF` | Ana vurgu (elektrik menekşe): birincil eylem, doğru cevap, ilerleme |
| `--accent-soft` / `--on-accent` | `#EFEBFD` / `#FFFFFF` | `#272247` / `#111216` | Seçili/doğru zemin ve vurgu üstü metin |
| `--rubric` / `--rubric-soft` | `#C8283B` / `#FDECEF` | `#FF8593` / `#3B1D24` | Yanlış cevap, hata, sıfırlama onayı |
| `--gilt` / `--gilt-soft` | `#9B5500` / `#FEF4E4` | `#F4B95A` / `#342613` | Şüpheli yazım, örnek veri etiketi, tahmin vurgusu |
| `--mark` | `#E7E0FE` | `#332B5E` | Okuyucuda seçili kelime vurgusu |

Doğru/yanlış geri bildirimi her zaman renk + simge (`✓` / `×`) + metinle verilir.

## 2. Tipografi

- **Arayüz (`--ui`):** Sistem sans-serif (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, ...`). Sayılar ve ilerleme değerleri `tabular-nums`.
- **Okuma metni (`--latin`):** `Literata` yalnızca okunan metinlerde (konu anlatımları, okuyucu girişi/çevirisi, Latin okunuşlar, rehber ve kaynak metinleri) kullanılır.
- **Arapça okuma (`--read`):** `Amiri` (`Matbu Read`) — okuyucu, satır şeritleri, kendi metnin.
- **Arapça alıştırma (`--learn`):** `Scheherazade New` (`Matbu Learn`) — kelime gösterimi, seçenekler, rehber satırları.
- **Satır boşluğu:** Tek satırlık Arapça kutularda en az `1.7`, akış metinlerinde `2.0–2.15`; nokta ve kuyruklar asla kırpılmaz. Her Arapça blok `lang="ota" dir="rtl"` taşır.

Ölçek (4 px ızgara): Ekran başlığı `25/31`, üst çubuk `20/26`, kart başlığı `18/24`, arayüz gövdesi `15/22`, okuma gövdesi `17/28`, meta `13/18`, küçük üst başlık `12/16` (büyük harf), sekme etiketi `11/14`.

## 3. Yerleşim ve Kabuk

- **Yalnız dikey telefon:** Yan kenar `16 px`, kart içi `14–18 px`, köşe yarıçapları `--r-s: 8px`, `--r-m: 14px`, `--r-l: 18px`, alt sayfa `--r-sheet: 22px`.
- **Dokunma hedefleri:** Düğmeler en az `48 px` yüksekliğinde, en az `44 px` genişliğinde; güvenli alan (`env(safe-area-inset-bottom)`) alt sekme ve alt aksiyon çubuklarına uygulanır.
- **Alt sekme çubuğu (`#tabs`):** 4 sekme (`Oku`, `Çalış`, `Konular`, `Sözlük`); etkin sekme yumuşak vurgu kapsülü (`.tab-i`) ile ayrılır. Konu, alıştırma ve okuyucu ekranları odak kipindedir (`body.focus`).
- **Sabit alt aksiyon alanı (`.dock`):** Konu anlatımları, yazma alıştırmaları, okuyucu (cümle/parça), kendi metnin ve bitiş ekranlarında birincil eylem başparmak erişiminde sabitlenir.

## 4. Temel Bileşenler ve Ekranlar

- **Dokunsal düğmeler:** Birincil düğmeler, alıştırma seçenekleri (`.opt`) ve satır kelimeleri (`.spots`) alt kenar gölgesiyle fiziksel basılma hissi verir; basıldığında `translateY(1–2px)` ile iner.
- **Oku (başlangıç ekranı):** Üst çubukta Ayarlar; üst vurgulu devam kartı (kaldığın bitmemiş parça/cümle, yoksa en kolay okunmamış parça), İlerleme'ye giden ince günlük hedef satırı (`.goal-slim`), "Kendi metnin" kartı ve `Parçalar / Cümleler` segmentli geçişi.
- **Çalış:** Zamanı gelen kelime tekrarı üstte; altında sırayla Rakamlar, Kelime anlamları, Satır okuma, Yazma ve Zorlandıkların. Malzemesi olmayan çalışma boş vaat vermez, nasıl dolacağını tek satırda söyler.
- **Konular:** İki açılır-kapanır konu bölümü (`Ekler ve tamlamalar`, `Eski kelime kalıpları`, serbestçe seçilebilir) ve sınavları; altında Rehber sayfaları.
- **Alıştırmalar ve Geri Bildirim:** Satır sorularında (`.thing.print-strip`, `.spots`) sağdan dikey vurgu çizgili baskı şeridi; cevap sonrası alttan açılan `.feedback` çekmecesi.
- **Okuyucu ve Kelime Kartı:** Çerçeveli okuma sayfası (`.reader-page`); kelimeye dokununca karartmalı arka plan (`.sheet-backdrop`), üst tutamaklı (`.sheet-handle`) alt sayfa (`.word.open`), dışarı dokunma veya `Escape` ile kapanır.
- **Sözlük, Rehber, Kendi Metnin, İlerleme, Ayarlar:** Simgeli arama kutusu, sade kelime sayfası, kartlı rehber ve takvim çevirici, kendi metninde aynı alt sayfa kelime kartı, 3 özet kartlı ve 5 haftalık takvimli ilerleme, gruplu ve segmentli ayarlar.

## 5. Hareket ve Erişilebilirlik

- Yalnız `transform` ve `opacity` kullanılır (`120–240 ms`, `cubic-bezier(.2, .8, .2, 1)`).
- `prefers-reduced-motion: reduce` tüm geçiş ve animasyonları `0.01s` yapar.
- Yapay zekâ ve kesin olmayan içerik etiketleri (`.badge.ai`, `.badge.unsure`) sakin kapsül görünümüyle korunur.
- **Arka plan motifi:** Soluk sekiz köşeli yıldız (`--motif`, `css/app.css`), açık ve koyu temada ayrı; kartlar düz kalır, metin motifin üstüne yazılmaz.
