# Matbu: tasarım sistemi ("Gece okuması")

Kullanıcı dört taslak arasından seçti (2026-12-25). Fikir: gece, lamba ışığında kitap okumak. Koyu tema derin gece laciverti ve pirinç ışığıdır; açık tema onun soluk, serin sabahıdır (ters çevrilmiş hâli değil). Işık, okunan şeyin çevresinde durur. Yalnız dikey telefon (360-430 px; geniş pencerede ortada 480 px sütun). Yeşil, turkuaz ve teal yoktur.

## Renkler (`css/app.css`, `:root`)

| Değişken | Açık | Koyu | Nerede |
| :--- | :--- | :--- | :--- |
| `--paper` | `#EEF2F7` | `#0B1120` | Sayfa zemini, `theme-color` |
| `--surface` / `--sunk` | `#F8FAFC` / `#E1E7F0` | `#121A2F` / `#18223C` | Kart, kelime kartı, seçenek / ilerleme çizgisinin yatağı |
| `--ink`, `--ink-2`, `--ink-3` | `#121C33`, `#3A4865`, `#515F7B` | `#F4EFE4`, `#B8C1D1`, `#8F9BB1` | Ana, ikincil, üçüncül metin |
| `--gold` / `--gold-bright` | `#7A500E` / `#B8862D` | `#E2B765` / `#F0CB7D` | Vurgu metni, simge, doğru cevap / yalnız ışık noktaları |
| `--gold-soft`, `--gold-line`, `--gold-edge` | saydam pirinç | saydam pirinç | Seçili zemin, ince çizgi, belirgin çizgi |
| `--cta` / `--on-cta` | `#121C33` / `#F5E3BC` | `#E2B765` / `#0B1120` | Ana düğme |
| `--edge` | `#78849B` | `#64718E` | Yazı alanı ve seçenek kenarı (en az 3:1) |
| `--wrong`, `--wrong-bg`, `--right-bg` | kırmızı, pembe, krem | mercan, koyu kiraz, koyu pirinç | Yanlış ve doğru |

Metin kontrastı en az 4.5:1; ölçerken arkadaki ışık (`--glow-1`) da hesaba katılır. Koyu renkler iki yerde yazılıdır (`data-theme="dark"` ve `prefers-color-scheme`): birlikte değiştir.

## Işık, çizgi, yıldız

- `--lamp`: sayfanın tepesinden düşen ışık. Üst çubuk aynı ışığı taşır, bu yüzden arada ek yeri görünmez. `--halo`: dört sekme ekranında sağ üstteki ince yay; akan metnin arkasına gelmez.
- `--orb`: okunan kelimenin ya da metnin arkasındaki yumuşak ışık. `--thread`: iki ucu sönen ince altın çizgi.
- Kullanıcı görünümü "Kuran uygulaması gibi" buldu (2026-12-25): hilal, büyük yıldız ve kelime çevresinde altın halka kullanılmaz.
- `.node`: ışık noktası. Boş halka: henüz değil; dolu ve onaylı: bitti; parlayan halka: sıradaki.
- `star` (`js/ui/dom.js`): sekiz köşeli yıldız, iki ince çizgi arasında metni ya da ekranı kapatır, yalnız küçük hâliyle. Bitiş ekranında açık kitap durur. Metnin arkasına konmaz.

## Yazı

- Başlıklar, liste adları, okunuşlar ve okunan Türkçe metin: `Literata` (`--latin`), 500 ağırlık. Düğme, açıklama ve ayarlar: sistem yazısı (`--ui`).
- Arap harfli akan metin: Amiri (`--read`), satır aralığı en az 2.0. Tek kelime: Scheherazade New (`--learn`), en az 1.7. Cümle içinde geçen tek kelime satırı bozmasın diye istisnadır; kırpılmaz.
- Büyük harfli küçük üst başlık kullanılmaz.

## Parçalar

- Listeler kutu değil, ince çizgiyle ayrılan satırlardır. Kart yalnız öne çıkan şey içindir: devam kartı, takvim, Rehber karoları.
- Düğme: tam yuvarlak uçlu, en az 50 px yüksek; ekranda tek ana düğme (`.primary`). Dokunma hedefi en az 44 px.
- `.dock`: alttaki eylemler; sayfa onların altında söner. `.feedback`: cevap sonrası alttan açılır; doğru ve yanlış renk, simge ve sözle ayrılır.
- `.plate`: büyük kelime, okunuşu, anlamı; kelime kartı ve sözlük sayfası bunu paylaşır.
- Alıştırmada başlığın yerini ışıklı ilerleme çizgisi alır; başlık ekran okuyucuda durur.

## Simge

`icons/icon.svg`: gece laciverti üstünde üç şekil: baskı silindiri, altından çıkan kâğıt, üstünde چ harfi (Arapçada olmayan bir Osmanlı harfi; kullanıcının isteği). 24 px'te de okunur. `icon-192`, `icon-512`: köşeleri yuvarlak; `icon-180` (iPhone) ve `icon-maskable-512` (Android): zemin kenara kadar, şekiller yuvarlak maskenin içinde.

## Hareket

Kısa geçişler (120-240 ms). `prefers-reduced-motion` açıksa hepsi kapanır.
