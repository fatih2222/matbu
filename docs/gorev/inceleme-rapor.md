# Matbu Bağımsız İnceleme Raporu

İnceleme kapsamı: Tüm ekran ve motor kodları (`js/`, `css/`, `index.html`, `sw.js`, `scripts/build-data.mjs`, `scripts/corpus.mjs`), 13 konunun tamamı, 8 Rehber sayfasının tamamı, 12'den fazla okuma parçası (cümleleri, bugünkü Türkçe karşılıkları ve soruları birlikte), 80'den fazla cümle, 250'den fazla sözlük anlamı ve `node scripts/shots.mjs` ile alınan 46 telefon görüntüsü (23 ekran, açık ve koyu tema).

---

## 1. Beğendiklerim

1. **İlk dakikadan kilitsiz yapı:** Harf öğretimi ya da zorunlu başlangıç dersi olmadan 35 parça, 13 konu ve tüm alıştırmalar hemen açılıyor; Arap harfi bilen kullanıcıyı oyalamıyor.
2. **Gerçek 1900–1928 matbu metinler ve uyarlanan sıralama:** Uydurma cümleler yerine Ahmet Haşim, Atatürk ve dönem hikâyelerinden kurulu parçalar, kullanıcının bildiği kelimelere göre kolaydan zora diziliyor.
3. **Yazı tipi ve satır aralığı seçimi:** Okumada `Amiri`, alıştırmada `Scheherazade New` ve geniş satır yüksekliği (`1.7–2.15`) sayesinde Arap harflerinin nokta ve kuyrukları kırpılmıyor.
4. **Rumi–Hicri takvim çevirici:** 1917 takvim reformu (15 Şubat 1332 → 1 Mart 1333) ve 1334 yılbaşı değişimi doğru hesaplanıyor; Hicri yılın yaklaşık olduğu açıkça söyleniyor.
5. **Yerel çalışan "Kendi metnin" aracı:** Yapıştırılan metin cihazdan çıkmıyor; derlemdeki kalıp tamlamaları birleştiriyor, ek çözümleyip tahmin edilen kelimeleri kesikli çizgi ve "Tahmin" etiketiyle ayırıyor.
6. **Kaynak ve yapay zekâ şeffaflığı:** CC BY-SA 4.0 derlem kaynağı, yapılan yazım düzeltmeleri ve yapay zekâ üretimi anlam/çeviriler kullanıcıdan gizlenmiyor.
7. **Çevrimdışı mimari ve sağlam yedekleme:** Dış bağımlılık yok; `sw.js` içerik özetine göre önbellek yeniliyor, `store.js` önceki sağlam kaydı saklıyor ve yedek yüklerken ilerlemeyi silmeden birleştiriyor.
8. **Açık ve koyu tema tutarlılığı:** Yeşil/turkuaz hiç kullanılmamış; koyu tema ters çevirme yerine ayrı yüzey katmanlarıyla kurulmuş ve dokunsal düğme dili tüm ekranlarda tutarlı.

---

## 2. Beğenmediklerim

### 1. Ders anlatımının öğrettiği yazımı alıştırmanın yanlış sayması
- **Kullanıcı ne görüyor, neden kötü:** Konu anlatımı bir kelimenin bugünkü Türkçe okunuşunu gösteriyor (`esbap`, `ispat`, `kıymettar`), birkaç adım sonra aynı kelimenin yazma sorusu geliyor; kullanıcı dersin öğrettiği yazımı yazdığında uygulama **"Bu değil."** diyor. Çünkü derlemdeki eski transkripsiyon (`esbâb`, `isbat`, `kıymetdar`, `müfid`, `beşeriyyet`, `sanai-i`) ile harf harf eşleşme aranıyor. Kullanıcı doğru bildiği kelimede haksız yere cezalandırılıyor.
- **Kanıt:** `data/curriculum.mjs:51` (`"esbap"`) vs `data/curriculum.mjs:49` (`esbâb`); `data/curriculum.mjs:75` (`"ispat"`) vs `data/curriculum.mjs:73` (`isbat`); `data/curriculum.mjs:83` (`"kıymettar"`) vs `data/curriculum.mjs:81` (`kıymetdar`); `data/app/lessons.json` Konu 4 (`alamı_beşeriyyet~آلام بشريت`), Konu 9 (`müfid~مفيد`), Konu 13 (`sanaii_nefiseyi~صنايع نفيسه‌يى`); `js/engine/text.js:9-14` (`compareReading` yalnız şapka ve Türkçe harfleri esnetiyor, `b/p`, `d/t`, `yy/y` farkını yanlış sayıyor).
- **Somut düzeltme:** `compareReading()` içinde sözcük sonu ve ünsüz benzeşmelerinde `b/p`, `d/t`, `c/ç` ve ikiz `yy/y` (`beşeriyet`/`beşeriyyet`) eşdeğerliğini en azından `"near"` (hatta `"right"`) say; ders kartlarındaki Latin örnekleri `curriculum.mjs` kelime listesiyle uyumlu hâle getir.
- **Değişecek dosyalar:** `js/engine/text.js`, `data/curriculum.mjs`
- **Boyut:** S · **Kesinlik:** kesin

### 2. Derlemdeki dizgi ve okuma hatalarının "doğru Osmanlıca" diye metin ve sözlüğe girmesi
- **Kullanıcı ne görüyor, neden kötü:** Uygulama doğruluğu temel ilke olarak koyuyor ama `plausible()` fazla gevşek olduğu için bariz bozuk Osmanlıca yazımlar ve yanlış okumalar uyarı olmadan normal kelime gibi gösteriliyor, sözlüğe ve alıştırmalara giriyor. Özellikle Gençliğe Hitabe gibi herkesin bildiği bir metinde `emelleriyle` için `عامللريله` (âmilleriyle) ve `tevhit` için `توحد` (tevahhüd) normal yazım gibi geçiyor.
- **Kanıt:** `data/app/sentences.json` ve `data/app/words.json`:
  - `gen_mk_11`: `emelleriyle~عامللريله` (`امللريله` yerine) ve `tevhit~توحد` (`توحيد` yerine)
  - `meh_ah_33`: `otursak~وطورسه‌ق` (baştaki `ا` düşmüş)
  - `meh_ah_109` ve `nes_tn_24`: `olduğu~ولديغى`, `olduklarını~ولدقلرينى` (baştaki `ا` düşmüş)
  - `meh_ah_69`: `onlara~اونلر` (yönelme eki `ه` eksik)
  - `nes_tn_37`: `meseleye~مسئله` (yönelme eki `يه` eksik)
  - `jan_ae_4`: `havalisinde~حوليسنده` — Osmanlıca metin `حوليسنده` ("avlusunda") diyor, derlem `havâlîsinde` diye yanlış okumuş, yapay zekâ çevirisi de bunu `"dar çevresinde"` diye yanlış sürdürmüş
  - `nes_tn_83`: `nefise~نفسيه` (`نفيسه` yerine) ve `eserlerini~اثرلرينه` (`اثرلرينى` yerine)
  - `nes_tn_24`: `el-müsâra’a~المسار` (kırpılmış yazım); `nes_tn_16`: `bol~باول`; `nes_tn_19`: `zannederim~ظن ايدييورم`
  - Kök neden: `js/engine/text.js:21-43` (`ا`, `ع`, `ي`, `ه` harflerinin boş eşleşmesi ve sondaki `y/n/ı/i` atlaması).
- **Somut düzeltme:** Bu bozuk yazımları `data/corrections.json` içindeki `misprints` / `readings` listelerine ekle (`jan_ae_4` çevirisini de `data/sentences/modern.json` içinde `"dar avlusunda"` diye düzelt); `plausible()` içinde kelime başında düşen elifi ve sondaki eksik yönelme/belirtme ekini (`ه`/`ى`) yakalayacak sıkılaştırma yap.
- **Değişecek dosyalar:** `js/engine/text.js`, `data/corrections.json`, `data/sentences/modern.json`
- **Boyut:** M · **Kesinlik:** kesin

### 3. Kelime kartında bozuk "Dil bilgisi" ve "Sözlük biçimi" bilgileri; "Tekrardan çıkar" yolunun olmaması ve odak hatası
- **Kullanıcı ne görüyor, neden kötü:** Okurken bir kelimeye dokunulduğunda alt sayfada güven sarsan dil bilgisi ve kök hataları çıkıyor. Üstelik ana dili Türkçe olan kullanıcıya `çocuğun` kelimesinin ilgi eki aldığını söylemek zaten gereksiz. Ayrıca "Biliyorum" düğmesine basınca yanındaki düğme kilitlenip `"Tekrar listende"` yazıyor, bir kelime tekrar listesine girince de uygulama içinde hiçbir yerden çıkarılamıyor. Alt sayfa açılınca klavye/ekran okuyucu odağı arkadaki kelime düğmesinde kalıyor.
- **Kanıt:**
  - Yanlış UD etiketleri (`data/app/sentences.json` → `js/ui/read.js:10-11,82`): `jan_ae_48` `lakırdı` (`Tense=Past` → **"geçmiş zaman"**), `meh_ah_94` `demekti` (`Polarity=Neg` → **"olumsuz"**), `jan_ae_54` `başlayabildi` ve `meh_ah_86` `sönüverecek` (`Voice=Pass` → **"edilgen"**), `jan_ae_119` `kalkıvermişim` (`Tense=Fut` → **"gelecek zaman"**), `meh_ah_1` `ateşin` (`Case=Gen` → **"ilgi (-in)"**, oysa 2. kişi iyelik), `nut_mk_51` `milliye` (`Case=Dat` → **"yönelme (-e)"**), `jan_ae_18` `tâbende` (`Case=Loc` → **"bulunma (-de)"**), `jan_ae_50` `ederken` (`Mood=Imp` → **"emir"**).
  - Bozuk "Sözlük biçimi" (`js/ui/read.js:15,85`, `js/ui/dictionary.js:36`): `idi~ايدى` → **`y`**, `ise~ايسه` → **`i`**, `efendiler~افنديلر` → **`_`**, `yok~يوق` (`pos: "VERB"`) → **`yokmak`**, `vardı~واردى` (`pos: "VERB"`) → **`varmak`**, `donanmaları~دونانمالرى` (`pos: "VERB"`) → **`donanmak`**, `olarak~اوله‌رق` (`pos: "AUX"`) → **`ol`**.
  - `js/ui/read.js:86,91-94` ve `js/ui/dictionary.js:40,46`: `Biliyorum`a basınca `Tekrara ekle` düğmesi `"Tekrar listende"` (pasif) oluyor; geri basınca kart silinmiyor, `box: 0, due: Date.now()` yapılarak hemen tekrara düşüyor; `word.open` açılınca odak `word` düğmesinde kalıyor.
- **Somut düzeltme:** Kelime kartından gürültülü `FEATS` listesini kaldır; `dictionaryForm` için geçersiz/tek harfli kökleri (`_`, `y`, `i`) ve `var`/`yok` gibi hatalı fiil etiketlerini gizle; tekrar listesindeki kelimeler için pasif yazı yerine `"Tekrardan çıkar"` düğmesi koy ve alt sayfa açılınca odağı `.word.open` içine taşı (`aria-modal="true"` ekle).
- **Değişecek dosyalar:** `js/ui/read.js`, `js/ui/dictionary.js`
- **Boyut:** M · **Kesinlik:** kesin

### 4. "Biliyorum" denen kelimelerin 7 gün sonra tekrara dönmesi; ders/sınav bitirince tekrarın temel kelimelerle dolması
- **Kullanıcı ne görüyor, neden kötü:** Kullanıcı bildiği bir kelimeye "Biliyorum" diyor ama 7 gün sonra o kelime `Tekrar` kuyruğunda yazma sorusu olarak karşısına çıkıyor. Daha kötüsü, 1–6. konulardan biri bitince (`bir, bu, o, de, ne, için, geldi, içinde` gibi) 12 günlük Türkçe kelime 10 dakika sonra tekrar edilecek şekilde kuyruğa atılıyor. İlk bölüm sınavını doğrudan geçip bitiren bir kullanıcının tekrar listesine bir anda 72 kelime yığılıyor. Bir ay sonra tekrar ekranı gerçekten unutulan eski kelimeler yerine bildik Türkçe kelimelerle doluyor.
- **Kanıt:** `js/engine/progress.js:25-29` (`finishLesson` tüm `l.words` için `due: now + 10 * 60e3` ekliyor; `markKnown` `box: 3, due: now + 7 * 86400e3` koyuyor); `js/engine/course.js:35-42` (`finishExam` bölümdeki tüm açık dersler için `finishLesson` çağırıyor); `shots/sozluk-acik.png` (`içinde, onun, altında, üstünde, erkeklerden` çalışılan kelimelerde).
- **Somut düzeltme:** `markKnown` kartı tekrar kuyruğundan çıkarsın (ör. `due: Infinity` ya da ayrı `known` işareti); `removeWord` yardımcı işlevi ekle. `finishLesson` yalnız `w.old` olan (veya anlamlı eski) kelimeleri tekrara eklesin; `finishExam` geçildiğinde 72 kartı birden 10 dakika sonrasına yığmasın.
- **Değişecek dosyalar:** `js/engine/progress.js`, `js/engine/course.js`
- **Boyut:** S · **Kesinlik:** kesin

### 5. "Zorlandıkların" çalışmasının doğru yapılan kelimeleri temizlememesi
- **Kullanıcı ne görüyor, neden kötü:** Kullanıcı `Çalış → Zorlandıkların` (veya `İlerleme → Bunları çalış`) açıp yanlış yaptığı kelimeleri çalışıyor, hepsini doğru biliyor ama çıkınca `Zorlandıkların` sayısı hiç azalmıyor. "Bir daha" dediğinde aynı kelimeler aynı sırayla tekrar geliyor.
- **Kanıt:** `js/engine/course.js:47-50` (`practise` içinde `c.due > now` ise doğru cevap karta hiç yazılmıyor, yalnız `countWork` çalışıyor; oysa hata yapılınca `due` 10 dakika ileriye, 1–2 kutulu kartlarda günlerce ileriye ayarlı); `js/engine/course.js:67-69,97` (`weakCards` karıştırılmıyor ve `seen`/`wrong` güncellenmediği için kart listeden çıkamıyor).
- **Somut düzeltme:** `Zorlandıkların` oturumunda doğru cevap en azından kartın `seen` sayısını artırıp `wrong / seen` oranını düşürsün (veya ardışık doğrularda zayıf listeden çıkarsın) ve oturumdaki kelimeleri karıştırsın.
- **Değişecek dosyalar:** `js/engine/course.js`
- **Boyut:** S · **Kesinlik:** kesin

### 6. Sözlükte "Jean" sorusu, yanlış/gereksiz tanımlar ve eski kelimelerin çoğunun anlam çalışmasına girmemesi
- **Kullanıcı ne görüyor, neden kötü:**
  1. `Çalış → Kelime anlamları` oturumunda `ژان "jân" ne demektir?` diye özel isim soruluyor (doğru cevap: `Jean`).
  2. Bazı kelimelerin anlamı yanlış veya yanıltıcı: `bence~بنجه` için `"birinci tekil kişi zamiri"`, `beyin~بكك` ("bey-in", yani "kocan") için `"düşünme organı; bey (efendi, koca)"` yazıyor (`بكك` hiçbir zaman "beyin" organı olamaz).
  3. Ana dili Türkçe olan kullanıcıya `ve` → `"ve"`, `güneş` → `"güneş"`, `dudak` → `"dudak"`, `işte` → `"işte, bak, burada"` gibi tanımların yanında `"Yapay zekâ yazdı"` etiketi göstermek ekranı gürültüyle dolduruyor (`shots/kelime-karti-acik.png`).
  4. Buna karşılık `OLD` listesi yalnız 39 kelime olduğu için metinlerdeki yüzlerce gerçek eski kelime (`muttasıl, nüzûl, mütareke, bedhah, bedbaht, tahattur, şitaban, giriftar, taâm, müteezzi, muavenet, denî, mütereddi, müstevli, izmihlâl, şetaret, irşad, halâs, rehakâr, deruhde...`) `Kelime anlamları` çalışmasına hiç girmiyor.
- **Kanıt:** `scripts/build-data.mjs:53` (`OLD` listesinde `jân`, `devâm`, `mühim`, `nihayet` var); `data/app/words.json` (`jan~ژان` `"pos":"NOUN","old":true,"meaning":"Jean (çocuğun adı)"`; `bence~بنجه`; `beyin~بكك`; `ve~و`; `güneş~كونش`); `data/glossary/1.json`, `2.json`, `9.json`; `shots/kelime-karti-acik.png`.
- **Somut düzeltme:** `jân` kelimesini `OLD` listesinden çıkarıp `PROPN` yap; `bence` ve `beyin~بكك` gibi hatalı eşleşmeleri düzelt; `build-data.mjs` içinde `old` işaretini el yapımı 39 kelimelik liste yerine sözlükteki Arapça/Farsça kökenli ve bugünkü Türkçede az kullanılan kelimelere yay; `meaning === lemma` olan totolojik ve temel Türkçe kelimelerin gereksiz tanımlarını temizle.
- **Değişecek dosyalar:** `scripts/build-data.mjs`, `data/glossary/*.json`
- **Boyut:** M · **Kesinlik:** kesin

### 7. Okuyucuda noktalama satır başına kopuyor, "kelime altı" kipinde noktalamalar siliniyor ve bazı şüpheli yazımların açıklaması çıkmıyor
- **Kullanıcı ne görüyor, neden kötü:**
  1. Okuyucuda virgül veya nokta kelimeden ayrılıp bir sonraki satırın başında tek başına kalıyor (`shots/parca-acik.png`, 6. satır başı: `، آرقه‌مزده`).
  2. `Okunuş: kelime altı` kipine geçince nokta, virgül, soru işareti ve konuşma çizgilerinin tamamı kayboluyor; özellikle konuşmalı parçalarda (`Bu akşam nasılsın?`) kimin nerede durduğu ve sorunun nerede bittiği anlaşılmıyor.
  3. `Muhtaç olduğun kudret` parçasında (`gen_mk_13`) `استيقبالينك` kelimesinin altı turuncu noktalı çizili ama metnin altında bunun ne anlama geldiğini söyleyen `"Altı noktalı kelimelerin yazımı kaynakta şüpheli."` notu görünmüyor (çünkü `misprints` kelimeleri `s.doubtful` sayımından çıkarılmış).
- **Kanıt:** `shots/parca-acik.png` ve `shots/parca-koyu.png` (6. satır başındaki `،`); `js/ui/read.js:67` (`&NoBreak;` yok, oysa `js/ui/mytext.js:34` kullanıyor); `js/ui/read.js:68` (`t.p ? '' : ...`); `js/ui/read.js:77` (`parts.some((s) => s.doubtful)`) ve `data/app/sentences.json` `gen_mk_13` (`"doubtful":0` ama `"bad":true`).
- **Somut düzeltme:** `read.js` içinde bitişik noktalama öncesi `&NoBreak;` ekle; `under()` kipinde noktalama işaretlerini küçük öğeler olarak koru; `doubt()` denetimini `parts.some((s) => s.tokens.some((t) => t.bad))` yap.
- **Değişecek dosyalar:** `js/ui/read.js`
- **Boyut:** S · **Kesinlik:** kesin

### 8. Okuyucuda izafet tamlamaları tek parça tanınmıyor ve "Sözlükte aç" okunan metne geri dönemiyor
- **Kullanıcı ne görüyor, neden kötü:** Uygulama `words.json` içinde 180'den fazla izafet tamlaması (`manzara-i umumiye`, `kabil-i tenâvül`, `ayn-ı riâyet`, `hukuk-ı milliye`...) ve bunların temiz anlamlarını barındırıyor. Ama okuyucuda `منظره ء` kelimesine dokununca yalnız tek kelime (`manzara-i: görünüş`) açılıyor; tamlamanın bütün anlamı (`genel görünüş`) hiç gösterilmiyor. Kullanıcı merak edip `"Sözlükte aç"` dediğinde ise sözlük sayfasının `<` geri oku onu okuduğu parçaya değil `#/sozluk` ekranına atıyor; okuduğu yeri kaybediyor. Aynı kopukluk `Sözlük → Geçtiği cümleler` geçişinde de var (geri oku `#/` ekranına atıyor).
- **Kanıt:** `js/ui/read.js:81-87` (yalnız `t.w` aranıyor, komşu tokenla oluşan `PHRASE` kontrol edilmiyor); `js/ui/dictionary.js:32` (`left = <a href="#/sozluk">`); `js/ui/read.js:101` (`back = <a href="#/">`).
- **Somut düzeltme:** Kelime kartında bir önceki veya sonraki tokenla birleşen bir `PHRASE` varsa kartta `"Tamlama: ..."` satırını da göster. `Sözlük` veya `Cümle` ekranına başka bir ekrandan gelindiyse (ör. kısa bir `history` / dönüş adresiyle) geri düğmesi geldiği ekrana dönsün.
- **Değişecek dosyalar:** `js/ui/read.js`, `js/ui/dictionary.js`
- **Boyut:** M · **Kesinlik:** kesin

### 9. Derslerin örnek kelimeleri anlatılan kuralla örtüşmüyor; anlatım örneklerinin okunuşu yok
- **Kullanıcı ne görüyor, neden kötü:**
  - Konu 1 (`Ekler: çoğul ve hâl`) ilk kartında `-lar/-ler` anlatıyor ama seçilen 12 kelimeden yalnız **1 tanesi** (`erkeklerden`) çoğul eki taşıyor.
  - Konu 2 (`Ekler: fiiller`) 3. kartı tamamen `-sa/-se` şart ekini anlatıyor ama 12 kelimede **0 tane** `-sa/-se` var.
  - Konu 3 (`Ekler: bağlayan ekler`) 2. kartı `-ıp` (`وب`) anlatıyor ama 12 kelimede **0 tane** `-ıp` var; buna karşılık kartlarda hiç anlatılmayan `-dığı`, `-mek` ve `midir` soruluyor.
  - Konu 4 (`İzafet`) tüm tekil tamlamalar eşit sıklıkta (`count: 1`) olduğu için alfabetik sırayla yalnız **A harfiyle başlayan** 12 nadir tamlamayı (`âsâr-ı havf`, `âsâr-ı edebiye`, `âsâr-ı hazıra`, `âlûde-i hata`, `âlâm-ı beşeriyyet`, `nasb-ı nigâh`...) seçmiş; aynı kelimeden (`âsâr-ı`) üç tane var.
  - Konu 6 (`Metne geçiş`) 1–5. derslerden sonra en son ders olmasına rağmen `bir, bu, o, de, ne, en` gibi 2 harfli kelimeleri çalıştırıyor.
  - Ayrıca Konu 1'in anlatım kartlarında büyük kutuda gösterilen `اونلر بونلر`, `يرده بوندن`, `بونلرك` örneklerinin okunuşu kartta hiç yazmıyor (`shots/ders-anlatim-acik.png`).
- **Kanıt:** `data/app/lessons.json` Konu 1, 2, 3, 4, 6; `data/curriculum.mjs:9-45`; `scripts/build-data.mjs:74-80`; `shots/ders-anlatim-acik.png`.
- **Somut düzeltme:** Konu 1–4 için otomatik kural seçiminde her kartta anlatılan ekten en az 2–3 örnek garanti et (ya da Konu 4'teki gibi elle sık/anlaşılır 12 örnek seç); anlatım kartlarında `.show` kutusundaki örneklerin Latin okunuşunu metin içinde veya hemen altında ver.
- **Değişecek dosyalar:** `data/curriculum.mjs`, `scripts/build-data.mjs`
- **Boyut:** M · **Kesinlik:** kesin

### 10. Çoktan seçmeli çeldiriciler ve Satır okuma "kelime bul" soruları Arap harfi bilen biri için fazla kolay; satırlar edatla başlayabiliyor
- **Kullanıcı ne görüyor, neden kötü:**
  1. `ايچنده` (`içinde`) sorulduğunda seçenekler `edilen / orada / içinde / edebiyata` çıkıyor (`shots/ders-soru-acik.png`). Arap harfi bilen biri ilk iki harften (`ايچ`) doğruyu düşünmeden seçiyor; bu bir Osmanlıca okuma alıştırması olmuyor.
  2. `Satır okuma` ilk üç soruda `istiyordum` ya da `erkeklerden` yazıp 5–6 kelime içinden ona dokunmayı istiyor (`shots/satir-acik.png`, `shots/satir-koyu.png`). Harfleri bilen biri için yalnız ilk/son harfe bakıp tıklamak yetiyor.
  3. Bazı satırlar bağlamı kopuk biçimde son takıyla başlıyor: `shots/satir-acik.png` içinde **`kadar`** `harekât ve sekenâtını görmek istiyordum`.
- **Kanıt:** `shots/ders-soru-acik.png`, `shots/ders-soru-koyu.png`, `shots/satir-acik.png`; `js/engine/exercises.js:12-23` (`alike` harf sırasını ve nokta benzerliğini bilmiyor, oysa `js/engine/lines.js:40` zaten `lookDistance` içeriyor); `js/engine/lines.js:13` (`NO_START` içinde `kadar, gibi, için, sonra, evvel, göre, karşı, doğru, beri, dolayı, rağmen` yok).
- **Somut düzeltme:** `wordOptions()` içinde `alike()` yerine `lookDistance()` kullanıp şeklen gerçekten benzeyen çeldiriciler seç; `lines.js` `NO_START` listesine temel son takıları ekle; `Satır okuma`da `find` payını azalt veya yalnız harf şekli birbirine benzeyen kelimelerin bulunduğu satırlarda sor.
- **Değişecek dosyalar:** `js/engine/exercises.js`, `js/engine/lines.js`
- **Boyut:** M · **Kesinlik:** kesin

### 11. Oku ekranında okunan parçalar ayrılmıyor, açılışta ilk parça iki kez çıkıyor, parça okuyunca cümleleri okundu sayılmıyor
- **Kullanıcı ne görüyor, neden kötü:**
  1. İlk açılışta (`shots/bos-acilis-acik.png`) `"Bu akşam nasılsın?"` hem üstteki büyük başla kartında hem de birkaç santim aşağıda Parçalar listesinin ilk satırında iki kez görünüyor.
  2. Bir ay sonra 20 parça okuyan kullanıcı `Parçalar` listesinde en üstte hâlâ okuduğu 20 parçayı görüyor (`shots/oku-parcalar-acik.png`); okunacaklara ulaşmak için aşağı kaydırması gerekiyor (oysa `Cümleler` sekmesi `Okunacaklar / Okudukların` diye ayırıyor).
  3. Bir parçayı bitirmek içindeki cümleleri `state.read` içinde okundu işaretlemiyor; `Cümleler` sekmesine geçince aynı cümleler okunmamış gibi tekrar geliyor.
  4. Okuyucunun altında `Kaynak: UD_Ottoman_Turkish-BOUN · meh_ah_12 · CC BY-SA 4.0` gibi iç dosya kimlikleri (`meh_ah_12`, `ay_ah_7 – ay_ah_12`) görünüyor (`shots/cumle-acik.png`).
  5. Parçada `"Bugünkü Türkçesini göster"` düğmesine basınca 5–12 cümlenin çevirisi tek blok paragraf olarak açılıyor ve tekrar gizlenemiyor.
- **Kanıt:** `shots/bos-acilis-acik.png`, `shots/oku-parcalar-acik.png`, `shots/cumle-acik.png`; `js/ui/read.js:33,44-47,102,139,146`.
- **Somut düzeltme:** `Parçalar` listesini `Okunacaklar` ve `Okudukların` diye ayır (üst karttaki parçayı listenin ilk sırasında yineleme); parça bitince içindeki cümleleri de okundu say; alt kaynak satırında ham `meh_ah_12` kimliği yerine eser adını göster; `"Bugünkü Türkçesini göster"` düğmesini aç/kapa yap.
- **Değişecek dosyalar:** `js/ui/read.js`
- **Boyut:** S · **Kesinlik:** kesin

### 12. Alıştırma ekranında erişilebilirlik ve akış açıkları
- **Kullanıcı ne görüyor, neden kötü:**
  1. `Satır okuma` kelime seçme ekranında (`.spots`) doğru/yanlış geri bildirimi yalnız renkle veriliyor; `✓` / `×` simgesi ve ekran okuyucu metni yok (`shots/satir-acik.png`, `docs/tasarim.md` kuralına aykırı).
  2. `Kelime anlamları` alıştırmasında ve geri bildirim satırında yapay zekâ üretimi anlamlar `"Yapay zekâ yazdı"` etiketi olmadan kesin bilgi gibi gösteriliyor.
  3. `Yazma` ekranında (`shots/yazma-acik.png`) kutu boşken `"Kontrol et"` düğmesi etkin görünüyor ama basınca hiçbir şey olmuyor. Ayrıca sabit `.dock` telefon klavyesi açıldığında yazma kutusunun üstünü kapatabilir.
  4. 20 soruluk bölüm sınavında sol üstteki `×` işaretine yanlışlıkla dokununca hiçbir onay sormadan tüm sınav sıfırlanıyor.
- **Kanıt:** `shots/satir-acik.png`, `shots/yazma-acik.png`; `js/ui/session.js:15,18,27,40,56,61`; `js/ui/practice.js:64`.
- **Somut düzeltme:** `.spots` doğru/yanlış durumuna `✓` / `×` simgesi ve `.sr` metni ekle; anlam sorularına ve geri bildirimine `badge.ai` koy; kutu boşken `Kontrol et` düğmesini `disabled` yap; sınavda (`repeat === false` ve `asked > 0`) kapatma düğmesine basit bir onay ekle.
- **Değişecek dosyalar:** `js/ui/session.js`, `js/ui/practice.js`, `css/app.css`
- **Boyut:** S · **Kesinlik:** kesin

### 13. Sözlükte Arap harfleriyle arama yapılabildiği gizli ve 4.426 çekimli biçim sonuçları şişiriyor
- **Kullanıcı ne görüyor, neden kötü:** Sözlük aslında Arap harfiyle aramayı destekliyor ama arama kutusu yalnız `"Okunuş ya da anlam ara"` diyor (`shots/sozluk-acik.png`). Daha önemlisi, sözlük her çekimli biçimi (`etmek, ediyor, etti, edecek, ettiği, eden...` veya `göz, gözü, gözleri, gözlerini...`) ayrı madde gibi listeliyor; bir kelime arandığında ilk 40 sonuç aynı kökün ekli biçimleriyle doluyor.
- **Kanıt:** `shots/sozluk-acik.png`; `js/ui/dictionary.js:19,23`; `js/engine/dictionary.js:8-15`.
- **Somut düzeltme:** Yer tutucuyu `"Okunuş, Arap harfleri ya da anlam ara"` yap; arama sonuçlarında aynı `lemma` + `pos` grubundan en sık (ya da yalın) biçimi öne çıkarıp öteki çekimleri kelime sayfasındaki `"Öteki biçimleri"` altında tut (veya aynı kökten en çok 2 biçim göster).
- **Değişecek dosyalar:** `js/ui/dictionary.js`, `js/engine/dictionary.js`
- **Boyut:** M · **Kesinlik:** kesin

### 14. "Kendi metnin" okuyucusunda dinleme, toplu okunuş ve ana ekrana doğrudan dönüş yok; tahmin kartı rastgele çekimli gövde gösteriyor
- **Kullanıcı ne görüyor, neden kötü:** Kullanıcı kendi metnini yapıştırıp okuduğunda normal okuyucudaki sesli okuma düğmesi ve `kelime altı` okunuş kipi burada yok; her kelimeye tek tek dokunmak zorunda. Sol üst `<` düğmesi metin düzenleme ekranına dönüyor, doğrudan `Oku` ekranına çıkış yok. Ayrıca ek tahmin edilen bir kelimenin kartında `"Dayandığı kelime"` olarak kök yerine derlemde geçen rastgele çekimli bir biçim (ör. `kitabı` veya `gelmemişti`) gösteriliyor.
- **Kanıt:** `js/ui/mytext.js:40-62` (`speakButton` yok, `mode` yok, `left` düğmesi `data-do="edit"`, `g.stem` tek bir çekimli `word` kaydı); `js/engine/mytext.js:176-184`.
- **Somut düzeltme:** Kelime kartına `speakButton` ekle; üst çubuğa tanınan/tahmin edilen kelimeler için basit bir `Okunuş: kapalı / kelime altı` geçişi koy; `verbIndex`/`nounIndex` tahmininde `g.stem` yanında yalın sözlük biçimini (`lemma`) göster.
- **Değişecek dosyalar:** `js/ui/mytext.js`, `js/engine/mytext.js`
- **Boyut:** M · **Kesinlik:** kesin

### 15. Rakamlar çalışması iki farklı adreste kopyalanmış ve ekran yerleşimi bozuk
- **Kullanıcı ne görüyor, neden kötü:** Tek basamaklı bir rakam sorusu (`٦ hangi sayıdır?` veya `7 hangisidir?`) dev bir kutuda sola yaslanmış duruyor; 3 rakam seçeneği (`6`, `2`, `7` ya da `٧`, `٩`, `٨`) ise tam ekran genişliğinde boş dikdörtgen kutuların en sol kenarına sıkışmış (`shots/rakamlar-acik.png`, `shots/rakamlar-koyu.png`). Ayrıca aynı rakam çalışması hem `#/calis/rakam` hem `#/rehber/sayi-calis` altında iki ayrı kod bloğuyla kopyalanmış.
- **Kanıt:** `shots/rakamlar-acik.png`, `shots/rakamlar-koyu.png`; `js/ui/guide.js:9,20,38-47` (`PRACTICE = 'sayi-calis'`); `js/ui/session.js:51-54` (`quiz` her zaman `.options.one` ve sola yaslı `.thing .ask` kullanıyor).
- **Somut düzeltme:** `Rehber → Rakamlar` sayfasındaki `"Sayıları çalış"` düğmesini doğrudan `#/calis/rakam` adresine bağlayıp `guide.js` içindeki kopya `practice()` işlevini sil; kısa (≤ 6 karakterlik) seçenekli `quiz` sorularında seçenekleri ortalı ızgara (veya ortalı metin) ile göster.
- **Değişecek dosyalar:** `js/ui/guide.js`, `js/ui/session.js`, `css/app.css`
- **Boyut:** S · **Kesinlik:** kesin

### 16. Arka plan yıldız motifi okuma/açıklama metinlerinin altında kalıyor ve üst ilerleme çubuğu çizgiye yapışık
- **Kullanıcı ne görüyor, neden kötü:** Tasarım belgesi (`docs/tasarim.md`) açıkça *"metin motifin üstüne yazılmaz"* dediği hâlde konu anlatımı paragrafları, tüm Rehber metinleri, sözlük kelime tanımı ve `Kendi metnin` açıklaması doğrudan sekiz köşeli yıldız deseninin üstünde duruyor; özellikle açık temada okunaklılığı düşürüyor. Ayrıca alıştırma ve ders ekranlarındaki üst ilerleme çubuğu (`.steps`) üst çubuğun alt çizgisine sıfır yapışık duruyor.
- **Kanıt:** `shots/ders-anlatim-acik.png`, `shots/rehber-rakam-acik.png`, `shots/rehber-takvim-acik.png`, `shots/sozluk-kelime-acik.png`, `shots/metnim-acik.png`, `shots/satir-acik.png`; `css/app.css:9,51,115,546-552`; `css/guide.css:2-3`.
- **Somut düzeltme:** Yıldız motifini ya yalnız çok hafif bir zemin dokusuna indir (veya tamamen düz `--paper` zeminine dön) ya da anlatım/rehber/sözlük metinlerini düz `.card` içine al; `.steps` çubuğuna üstten `8–10 px` boşluk ver.
- **Değişecek dosyalar:** `css/app.css`, `css/guide.css`
- **Boyut:** S · **Kesinlik:** kesin

### 17. Konular ekranında iki bölüm de kapalı açılıyor; İlerleme ekranında "sınav yok" yanıltıcı, takvimde açıklama yok ve dokunma hedefi küçük
- **Kullanıcı ne görüyor, neden kötü:**
  1. `Konular` sekmesine girince iki konu bölümü de kapalı (`shots/konular-acik.png`); kullanıcı 13 konuyu görmek için fazladan dokunmak zorunda, ekranın çoğunu Rehber kaplıyor.
  2. `İlerleme` ekranında (`shots/ilerleme-acik.png`) henüz girilmemiş sınavların yanında **`sınav yok`** yazıyor — bu ifade sanki o bölümde sınav bulunmuyormuş gibi anlaşılıyor.
  3. 5 haftalık takvimde koyu mor, açık mor ve kesikli günlerin ne anlama geldiğini açıklayan tek satırlık bir açıklama yok.
  4. `9 metin okudun` kutusu tek bir 3 kelimelik cümleyi de 120 kelimelik bir parçayı da aynı `"1 metin"` diye topluyor.
  5. `"Hedefi değiştir"` bağlantısının yüksekliği yaklaşık 30 px (en az 44 px dokunma hedefi kuralının altında).
- **Kanıt:** `shots/konular-acik.png`, `shots/ilerleme-acik.png`; `js/ui/learn.js:16`; `js/ui/progress.js:15-21`; `css/app.css:235`.
- **Somut düzeltme:** `Konular`da henüz bitmemiş ilk `<details class="unit">` bölümünü `open` aç; `İlerleme`de `"sınav yok"` yerine `"girilmedi"` yaz, takvim altına kısa renk açıklaması ekle, parça ve cümle sayısını ayır (ör. `3 parça · 6 cümle`), `.section a.meta` yüksekliğini `min-height: 44px` yap.
- **Değişecek dosyalar:** `js/ui/learn.js`, `js/ui/progress.js`, `css/app.css`
- **Boyut:** S · **Kesinlik:** kesin

### 18. İzafet hemzesi boşlukla ayrı basılıyor; Rehber'de `-an` eki ve Rumi ay adlarının Osmanlıca yazımı eksik
- **Kullanıcı ne görüyor, neden kötü:** `نقطه ء نظرندن`, `منظره ء عموميه`, `مداوله ء افكار` gibi tamlamalarda hemze `ه` üstünde değil, boşluktan sonra ayrı bir karakter gibi duruyor. `Rehber → Ekler` sayfasında `-an, -en` sıfat-fiil eki yalnız `ن` olarak verilmiş, metinlerde çok sık geçen kalın `ان` (`اولان`, `ياشايان`) yazılmamış. `Rehber → Takvimler` sayfasında Rumi ay adları yalnız Latin harfleriyle verilmiş; matbu metin okuyan kullanıcıya asıl gereken Osmanlıca yazımları (`تشرين اول`, `تشرين ثانى`, `كانون اول`, `كانون ثانى`) yok.
- **Kanıt:** `data/app/lessons.json` Konu 13 (`نقطه ء نظرندن`); `js/engine/guide.js:35,48,122`; `scripts/corpus.mjs:18`.
- **Somut düzeltme:** `corpus.mjs` içinde `ه` + boşluk + `ء` dizisini izafet içeren kelimelerde de `هٔ` biçimine birleştir; `Rehber → Ekler` satırını `ان، ن` yap; `Takvimler`deki ay listesine Osmanlıca yazımları ekle.
- **Değişecek dosyalar:** `scripts/corpus.mjs`, `js/engine/guide.js`
- **Boyut:** S · **Kesinlik:** kesin

### 19. İlk açılışta 1,55 MB ham JSON tek seferde yükleniyor ve ayrıştırılıyor
- **Kullanıcı ne görüyor, neden kötü:** Uygulama her açılışta `words.json` (817 KB) ve `sentences.json` (698 KB) dosyalarını tek seferde okuyup belleğe çözümlüyor. `words.json` aynı anlam metnini her çekimde 30–40 kez tekrarlıyor (`"etmek, yapmak (yardımcı fiil)"`) ve uygulamada hiç kullanılmayan `sid` alanını taşıyor; `sentences.json` ise okuyucunun yarısını bile kullanmadığı uzun UD etiket dizelerini her kelimede tekrar ediyor. Eski bir telefonda ilk açılışı gereksiz yere geciktirir.
- **Kanıt:** `js/engine/data.js:2`; `scripts/build-data.mjs:39,89,109`; `data/app/words.json` (816.787 bayt), `data/app/sentences.json` (698.104 bayt).
- **Somut düzeltme:** Kullanılmayan `sid` alanını ve gürültülü `f` etiketlerini derleme çıktısından çıkar; sözlük anlamlarını ayrı bir `lemmas` tablosunda tekilleştirip `loadData()` içinde bağla.
- **Değişecek dosyalar:** `scripts/build-data.mjs`, `js/engine/data.js`
- **Boyut:** M · **Kesinlik:** muhtemel

---

## 3. Çıkarılabilecekler

1. **`Rehber → Sayıları çalış` kopya yolu (`#/rehber/sayi-calis`, `js/ui/guide.js`):** Aynı çalışma `Çalış → Rakamlar` (`#/calis/rakam`) altında zaten var. Rehberdeki düğme doğrudan oraya yönlenebilir; ikinci ekran kodu gereksiz.
2. **Kelime kartındaki `Dil bilgisi` (`FEATS`) satırı (`js/ui/read.js`):** Ana dili Türkçe olan okuyucuya Türkçe çekim eki açıklamaya gerek yok; üstelik derlemin otomatik etiketleri sıkça yanlış (`lakırdı: geçmiş zaman`, `başlayabildi: edilgen`, `ateşin: ilgi`). Kaldırılması kartı hem sadeleştirir hem daha doğru kılar.
3. **Günlük modern Türkçe kelimelerin yapay zekâ tanımları (`ve`, `bir`, `bu`, `işte`, `güneş`, `dudak`, `el`, `erkek`...):** Okuyucu bunların anlamını zaten biliyor; kelime kartında yalnız okunuşunu görmek istiyor. Bu tanımları kaldırmak hem ekran gürültüsünü hem de veri boyutunu ciddi biçimde azaltır.
4. **Konu 6 (`Metne geçiş` — `bir, bu, o, de, ne, en...`):** Rakam ve noktalama kartları zaten Rehber'de; 12 örneği ise 2 harfli temel Türkçe kelimeler. Arap harfi bilen biri için 1–5. derslerden sonra en basit kelimelere dönmek anlamlı değil. Kaldırılıp rakam/noktalama yönlendirmesi Rehber'e bırakılabilir.
5. **Bölüm sınavları (`#/sinav/<bölüm>`):** Konular artık kilitsiz olduğuna göre, "sınavı geçince açık dersler bitmiş sayılır" mekaniği eski kilitli kurs mantığının artığı. Üstelik geçince 72 kelimeyi birden tekrara yığarak zarar veriyor. Serbest okuma ve tekrar odaklı bir uygulamada yerini hak etmiyor.
6. **`Satır okuma` içindeki `find` (kelimeyi satırda bul) adımı:** Harfleri zaten bilen kullanıcıya `istiyordum` yazıp `ايستيوردم` düğmesine dokundurmak temel harf eşleştirme düzeyinde kalıyor; aynı alıştırmadaki okunuş seçme (`line`) ve boşluk doldurma (`gap`) çok daha verimli.
7. **`Oku` ekranındaki ham `Cümleler` sekmesi (tartışmalı — karar kullanıcıya ait):** Bağlamsız 2–3 kelimelik kopuk cümleler (`İşte o kadar.`, `Nasıl bıraktın?`) derlem dökümü gibi duruyor ve parçalarla çakışıyor. Kalan iyi metinler parçalara dönüştürülüp `Oku` ekranı yalnız `Parçalar` + `Kendi metnin` olarak sadeleştirilebilir (kısa tek cümle okumak isteniyorsa en azından parçalardaki cümleler ayrılıp eser adı gösterilmeli).

---

## 4. İş bölümü

Aşağıdaki 4 paket arasında **hiçbir dosya ortak değildir**; dört iş paralel yürütülebilir. Tüm paketler tamamlandıktan sonra tek seferde `node scripts/build-data.mjs` ve `node scripts/check.mjs --stamp` çalıştırılır.

### Paket 1 — Veri derleme, yazım doğruluğu ve ders/rehber içeriği
- **Kapsadığı maddeler:** #1, #2, #6, #9, #18, #19
- **Dokunduğu dosyalar:**
  - `scripts/build-data.mjs`
  - `scripts/corpus.mjs`
  - `data/corrections.json`
  - `data/curriculum.mjs`
  - `data/glossary/*.json`
  - `data/sentences/modern.json`
  - `js/engine/text.js`
  - `js/engine/data.js`
  - `js/engine/guide.js`

### Paket 2 — Çalışma, tekrar (SRS) ve alıştırma motoru
- **Kapsadığı maddeler:** #4, #5, #10
- **Dokunduğu dosyalar:**
  - `js/engine/progress.js`
  - `js/engine/course.js`
  - `js/engine/exercises.js`
  - `js/engine/lines.js`

### Paket 3 — Okuyucu, Sözlük ve Kendi Metnin ekranları
- **Kapsadığı maddeler:** #3, #7, #8, #11, #13, #14
- **Dokunduğu dosyalar:**
  - `js/ui/read.js`
  - `js/ui/dictionary.js`
  - `js/engine/dictionary.js`
  - `js/ui/mytext.js`
  - `js/engine/mytext.js`

### Paket 4 — Arayüz kabuğu, alıştırma oturumu, Konular, İlerleme ve görsel cila
- **Kapsadığı maddeler:** #12, #15, #16, #17
- **Dokunduğu dosyalar:**
  - `css/app.css`
  - `css/guide.css`
  - `js/ui/session.js`
  - `js/ui/practice.js`
  - `js/ui/guide.js`
  - `js/ui/learn.js`
  - `js/ui/progress.js`

---

## Kontrol edemediklerim

- **Gerçek telefon ve sanal klavye davranışı:** Ekran görüntüleri 390×844 başsız Edge ile alındı; 360 px dar ekran, gerçek iOS/Android dokunma hissi, `safe-area-inset-bottom` boşlukları ve `Yazma` / `Kendi metnin` ekranlarında telefon klavyesi açılınca sabit `.dock` çubuğunun davranışı doğrudan denenemedi.
- **Sesli okuma (`js/ui/speak.js`):** Başsız ortamda yerel Türkçe ses (`speechSynthesis`) çıkışı ve telaffuz kalitesi dinlenemedi.
- **Çevrimdışı PWA kurulumu ve önbellek güncellemesi:** `sw.js` kodu okundu ancak gerçek bir telefonda uçak modunda açılış ve sürüm geçişi test edilmedi.
- **Düşük donanımlı telefon başarımı:** İlk açılıştaki 1,55 MB JSON ayrıştırma süresi ve `Kendi metnin` ekranında `verbIndex`/`nounIndex` kurulumunun bekleme süresi gerçek cihazda ölçülmedi.
- **Derlemin tam taraması:** 13 konunun ve 8 Rehber sayfasının tamamı incelendi; ancak 4.426 kelime biçimi ve 432 cümlenin tamamı tek tek değil, 12+ parça, 80+ cümle ve 250+ anlam örneklemi üzerinden denetlendi.
