# Matbu Osmanlıca yazımı: uygulamanın dayandığı kurallar

Ana kaynak derlemin kendisidir (`data/source`, 514 cümle, 7.645 kelime). Kurallar 2026-12-25'te derlemdeki gerçek yazımlar sayılarak çıkarıldı;
parantez içindeki sayılar oradan. Web kaynakları yalnız arama özeti düzeyinde görüldü, sayfalar açılmadı.

## Derlemin özellikleri
- Sağır kef ve gef ayrı yazılmamış: g, ğ, n, y, k hep `ك` (گ 6 kez, ڭ hiç). `اونك` onun, `كون` gün, `دكل` değil.
- Sondaki ye `ى`, başta/ortada `ي`. Kelime başındaki a sesi `اَ`, `اً`, `أ` ya da `آ` diye karışık işaretlenmiş; hepsi `آ` yapıldı.
- Ekler bazen boşluk, bazen U+200C ile ayrılmış (`ايده جك`, `ايده‌جك`). `ه`den sonra U+200C, bitişmeyen harften sonra hiçbir şey konur.
- 93 kelimenin Arapça yazımı yok; 218 kelimede yazım ile okunuş tutmuyor (kaymış hizalama, dizgi hatası). `plausible()` bunları bulur, derslere girmezler.
- Latin sütunu bugünkü okunuşa yakın: `دوروب` "durup", `درت` "dört".

## Ünlüler
- `ا` a/e, `و` o/ö/u/ü, `ى` ı/i, sondaki `ه` e/a. Baştaki ünlü elifle başlar: `او` o/ö/u/ü, `اي` ı/i, bazen e (`ايتمك` etmek).
- Kısa ünlü sık sık yazılmaz: `بر` bir (254), `بن` ben, `كلدى` geldi. Arapça kelimelerde yalnız uzun ünlü yazılır.

## Ekler: ses uyumu yazıya yansımaz
| Ek | Yazım | Örnek |
|---|---|---|
| -lar/-ler | `لر` | `اونلر` onlar |
| -da/-de/-ta/-te | `ده` | `يرده` yerde |
| -dan/-den/-tan/-ten | `دن` | `بوندن` bundan |
| -ın.../-nın... | `ك` / `نك` | `بونلرك` bunların |
| -dı/-di/-tı... | `دى`, 1. kişi `دم` | `ايتدى` etti |
| -mış/-miş... | `مش` | `اولمش` olmuş |
| -yor | `يور` | `ايدييور` ediyor |
| -sa/-se | `سه` | `اولسه` olsa |
| -dır/-dir/-tır... | `در` | `بودر` budur |
| -ıp/-ip/-up/-üp | `وب` | `دوروب` durup |
| -arak / -erek | `ه‌رق` / `ه‌رك` | `اوله‌رق` olarak |
| -acak / -ecek | `ه‌جق` / `ه‌جك` | `ايده‌جك` edecek |
| -mak / -mek | `مق` / `مك` | `اولمق` olmak |
| -dığı / -diği | `ديغى` / `ديكى` | `اولديغى` olduğu, `ايتديكى` ettiği |

Kalın/ince farkı yalnız `ق/ك` ve `غ/ك` ile görünür.

## Diğer
- İzafet -ı/-i çoğunlukla yazılmaz (`ادبيات حاضرة` edebiyat-ı hazıra); ünlüyle bitende bazen hemze ya da ye.
- Arapça kelimede ikiz ünsüz bir kez yazılır (`ملت` millet).
- `ط` bazen d okunur (`طوغرو` doğru). `sonra` = `صوكره` (16), `صكره`.

## Harf sırasının gerekçesi
Önce şekli değişmeyen (bitişmeyen) harfler, sonra metinde en çok kelime açanlar. Öğrenilen harflerle okunabilen kelime oranı:
ا د ر و %3 → ه ن %6 → ب ى %15 → ل م %21 → ك %29 → ت پ %34 → ز ژ %38 → س ش %50 → ج چ ح خ %62 → ق ف %75 → ع غ %82 → ص ض ط ظ %91 → kalanlar %96.

## Doğrulanmayanlar
- Ders anlatımlarındaki kurallar bir uzmanca denetlenmedi. Rakam ve noktalama bilgisi derlemden değil, genel bilgidendir.

## Kaynaklar (arama özeti, 2026-12-25)
- Ankara Üniversitesi Açık Ders, Osmanlı Türkçesi notları (ünlüler, geniz n'sini gösteren kef): https://acikders.ankara.edu.tr/mod/resource/view.php?id=88544
- Bitişen ve bitişmeyen harfler: https://www.turkedebiyati.org/osmanli-turkcesi-alfabesi/
- Kef, gef, nef ayrımı: https://www.wikipedia.org/wiki/Ottoman_alphabet
