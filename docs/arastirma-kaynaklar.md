# Kaynak, Veri, Uygulama ve Yazı Tipi Araştırması ("Matbu" PWA)

Bu belge, Arap harflerini hiç bilmeyen ve ana dili Türkçe olan bir kullanıcının **1900–1928 dönemi matbu (basılı) Osmanlıca düzyazı** okumayı kendi başına öğreneceği çevrimdışı PWA uygulaması için yapılan web araştırmasını özetler.

> **Yöntem ve doğrulama notu (Erişim: 2026-12-25):** Bu araştırma yalnızca web arama özetleri üzerinden yapılmıştır; hiçbir dosya indirilmemiş, dış web sayfaları doğrudan açılıp ham içerikleri (lisans dosyaları, CSV sütunları, font glif tabloları vb.) tek tek incelenememiştir. Doğrudan açılamayan ayrıntılar ilgili yerde **`doğrulanmadı`** olarak açıkça işaretlenmiştir. Herhangi bir kaynağı uygulamaya eklemeden önce belirtilen URL elle açılıp lisans ve veri kalitesi doğrulanmalıdır.

---

## 1. Çevrimdışı Kullanılabilir Açık Lisanslı Veriler

Projenin ana metin kaynağı olan `UD_Ottoman_Turkish-BOUN` **CC BY-SA 4.0** lisanslıdır; bu nedenle türetilen uygulama verilerinin serbestçe yeniden dağıtılabilmesi için **Kamu Malı (Public Domain)**, **CC0**, **CC BY 4.0** veya **CC BY-SA 4.0** lisanslı kaynaklar uyumludur. **CC BY-NC 4.0** (ticari olmayan) lisanslı veri kümeleri yalnızca kişisel/ticari olmayan kullanımda değerlendirilebilir; CC BY-SA 4.0 ile tek pakette birleştirilip serbestçe yeniden dağıtılması lisans uyumsuzluğu yaratır.

### 1.1 Hizalanmış Arap Harfli / Latin Harfli Metinler

| Kaynak | Lisans | Boyut | Biçim | Kalite Sorunları / Notlar | Yeniden Dağıtım | URL ve Erişim |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UD_Ottoman_Turkish-BOUN (v1.0)** | CC BY-SA 4.0 | 514 cümle, ~8.850+ sözcük birimi (1900–1928, 7 yazar, 10 edebî metin) | CoNLL-U (`.conllu`), çift alfabe (Arap-Fars harfli + Latin çeviriyazı), lemma ve POS/bağımlılık etiketli | Yüksek kaliteli, elle doğrulanmış; ancak 514 cümle tek başına geniş okuma derlemi için küçüktür. Ham dosya satır düzeyinde yeniden incelenmedi (doğrudan `data/source` değiştirilmedi). | **İzinli** (CC BY-SA 4.0 atıf ve aynı lisansla paylaşım şartıyla) | https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN (Erişim: 2026-12-25) |
| **OTA-BOUN v2.0 (`BUCOLIN/ud-ota_boun`)** | Arama kayıtlarında LREC bildirisi/v2.0 için **CC BY-NC 4.0** geçmektedir; Hugging Face kartındaki kesin lisans **`doğrulanmadı`** | 1.742 elle doğrulanmış cümle (~25.000 sözcük birimi, 1880–1928) | CoNLL-U / Hugging Face veri kümesi, sözcük düzeyinde hizalı Arap harfli + Latin çeviriyazı (`doğrulanmadı`) | Ayrıntı Bölüm 2'dedir. 1880–1900 arası metinler de içerdiği için 1900–1928 kapsamına göre süzme gerekebilir (`doğrulanmadı`). | **Koşullu / belirsiz** — CC BY-NC 4.0 ise ticari kullanıma kapalı ve CC BY-SA 4.0 ile uyumsuz; depo lisansı **`doğrulanmadı`** | https://aclanthology.org/2026.lrec-1.551/ ve https://huggingface.co/datasets/BUCOLIN/ud-ota_boun (Erişim: 2026-12-25) |
| **OttomanNLP — `ottoman-turkish-printed-pages`** | CC BY-NC 4.0 (katalog özetine göre; veri kartının kendisi **`doğrulanmadı`**) | ~25.400 satır/kayıt (taranmış basılı sayfa görüntüleri + OCR/metin eşlemesi) | Hugging Face Dataset / Parquet + sayfa görselleri | OCR/HTR ve görme-dil modelleri için hazırlanmıştır; sayfa görselleri çevrimdışı PWA için çok ağırdır ve metin katmanının elle mi yoksa otomatik OCR ile mi üretildiği **`doğrulanmadı`**. | **Kısıtlı** (CC BY-NC 4.0: ticari olmayan, atıflı; ham arşiv görsellerinin telif/kurum koşulları ayrıca **`doğrulanmadı`**) | https://huggingface.co/OttomanNLP (Erişim: 2026-12-25) |
| **OttomanNLP — `OpenITI-MAKHZAN-Ottoman Lines`** | Kesin lisans **`doğrulanmadı`** (OpenITI MAKHZAN üst deposunun lisansı doğrudan açılmadı) | Satır düzeyinde görsel–metin çiftleri; kesin satır sayısı **`doğrulanmadı`** | Hugging Face Dataset (satır görselleri + nesih metin) | Ağırlıklı olarak nesih hattı satır görselleri içerir; Latin çeviriyazı sütunu bulunup bulunmadığı **`doğrulanmadı`**. | **`doğrulanmadı`** | https://huggingface.co/OttomanNLP (Erişim: 2026-12-25) |
| **OttomanNLP — `Akis-Ottoman-Dataset`** | Veri kartındaki kesin lisans **`doğrulanmadı`** | 8.037 satır görsel–çeviriyazı çifti | Parquet / Hugging Face Dataset ve ZIP | **El yazısı** tarihî belgelerden oluşur; projenin "yalnızca matbu" kapsamı dışındadır. | **`doğrulanmadı`** | https://huggingface.co/OttomanNLP (Erişim: 2026-12-25) |

#### Arap Harfi İçermeyen (Yalnızca Latin Harfli) Derlemler — Neden Doğrudan Kullanılamaz?
Aşağıdaki açık derlemler Osmanlı Türkçesi araştırmalarında öne çıkmakla birlikte **Arap harfli karşılık içermedikleri** için harf/yazım öğretiminde doğrudan hizalanmış metin kaynağı olarak kullanılamaz; yalnızca kelime sıklığı veya ek/tamlama incelemesi için referans olabilirler:
- **`UD_Ottoman_Turkish-DUDU`**: 2.246+ cümle, 14–20. yüzyıllar, **CC BY-SA 4.0**, CoNLL-U biçimi; ancak **yalnızca IJMES Latin transkripsiyonu** kullanır, Arap harfli metin içermez (https://github.com/UniversalDependencies/UD_Ottoman_Turkish-DUDU, Erişim: 2026-12-25).
- **`BUCOLIN/OTC-Corpus`**: 15–20. yüzyıllardan ~800 bin–1,2 milyon satır (~14 milyon sözcük birimi), Hugging Face Parquet; yalnızca **Latin harfli çeviriyazı** içerir, Arap harfli orijinal metin yoktur. Kesin lisans bilgisi veri kartı açılamadığı için **`doğrulanmadı`** (https://huggingface.co/BUCOLIN ve https://arxiv.org/abs/2501.04828, Erişim: 2026-12-25).
- **LATOC (Zenodo)**: 15–20. yüzyıllardan 143 kitap, 13 milyon+ sözcük; yalnızca Latin harfli çeviriyazı ve telif kısıtları nedeniyle tam metin yerine çoğunlukla işleme hattı/üstveri sunar, kesin lisans **`doğrulanmadı`** (Zenodo kaydı arama özetinde görüldü, doğrudan URL **`doğrulanmadı`**, Erişim: 2026-12-25).
- **OTAP (Ottoman Text Archive Project — Univ. of Washington & Bilkent)**: Transkripsiyonlu metinler; kullanım koşulu *"atıfla ticari olmayan kullanıma izin verilir, diğer tüm kullanımlar yasaktır"* — açık yeniden dağıtıma uygun değil ve Arap harfli paralel metin kapsamı **`doğrulanmadı`** (Bilkent OTAP sayfaları arama özetinde görüldü, doğrudan URL **`doğrulanmadı`**, Erişim: 2026-12-25).
- **Tatoeba (`ota`)**: ISO 639-3 `ota` kodu tanımlı olsa da doğrulanmış Osmanlı Türkçesi cümle sayısı çok düşüktür; güncel tam sayı ve lisans dağılımı **`doğrulanmadı`** (Erişim: 2026-12-25).

---

### 1.2 Osmanlıca Sözlükler

| Kaynak | Lisans | Boyut | Biçim | Kalite Sorunları / Notlar | Yeniden Dağıtım | URL ve Erişim |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Kaikki.org — Osmanlı Türkçesi Sözlüğü (Wiktextract / `enwiktionary`)** | **CC BY-SA** (Vikisözlük çift lisansı: CC BY-SA + GFDL; kesin sürüm numarası 3.0/4.0 dosya üstverisinden **`doğrulanmadı`**) | ~15.251 anlam (sense), ~8.848 farklı sözcük biçimi; işlenmiş dosya ~32,8 MB | JSON Lines (`.jsonl`): Arap harfli başlık, Latin çeviriyazı, söz türü, İngilizce tanım, köken (etimoloji), çekim biçimleri | **İki temel sınırlama:** (1) Tanımlar **İngilizcedir** (`enwiktionary` kaynaklı) — Türkçe arayüz için doğrudan sözlük anlamı olarak kullanılamaz, ancak **Arap harfi ↔ Latin yazım + köken + çekim** eşlemesi için çok değerlidir. (2) Gönüllü düzenlemelere dayandığından tutarsız hareke/imla veya eksik 1900–1928 sözcükleri bulunabilir; alan kalitesi doğrudan incelenmedi (**`doğrulanmadı`**). | **İzinli** (CC BY-SA + Vikisözlük atıfı ve aynı lisansla paylaşım şartıyla; akademik atıf için Ylonen, LREC 2022 önerilir) | https://kaikki.org/dictionary/Ottoman%20Turkish/ ve https://kaikki.org/dictionary/raw.html (Erişim: 2026-12-25) |
| **Türkçe Vikisözlük (`tr.wiktionary.org`, `Kategori:Osmanlı Türkçesi`)** | CC BY-SA 4.0 + GFDL (Wikimedia standart lisansı; kategori sayfası doğrudan açılamadı, **`doğrulanmadı`**) | Kesin madde sayısı **`doğrulanmadı`** | MediaWiki XML dökümü / API (Wiktextract veya özel ayrıştırıcı gerekir) | Türkçe tanım içerir; ancak İngilizce Vikisözlük'e kıyasla Osmanlı Türkçesi maddelerinin kapsamı, tutarlılığı ve şablon düzeni daha zayıf/eksik olabilir (**`doğrulanmadı`**). | **İzinli** (CC BY-SA atıfı ve aynı lisansla paylaşım şartıyla) | https://tr.wiktionary.org/wiki/Kategori:Osmanl%C4%B1_T%C3%BCrk%C3%A7esi (URL biçimi arama özetinden teyit edildi, sayfa içeriği **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **İngilizce Vikisözlük (`en.wiktionary.org`, `Category:Ottoman Turkish lemmas`)** | CC BY-SA 4.0 + GFDL (Wikimedia standart lisansı; sayfa doğrudan açılamadı, **`doğrulanmadı`**) | Kaikki.org çıkarımı (~8.848 sözcük biçimi / ~15.251 anlam) ile kabaca örtüşür; canlı güncel sayı **`doğrulanmadı`** | MediaWiki XML dökümü (doğrudan ham işleme yerine Kaikki.org JSONL kullanımı çok daha pratiktir) | Bkz. Kaikki.org satırı; tanımların İngilizce olması ve zaman zaman Redhouse/Kâmûs-ı Türkî'den farklı transkripsiyon kuralları kullanması dikkat ister. | **İzinli** (CC BY-SA atıf ve paylaş-benzer şartıyla) | https://en.wiktionary.org/wiki/Category:Ottoman_Turkish_lemmas (URL biçimi arama özetinden teyit edildi, sayfa içeriği **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **Şemseddin Sâmî — *Kâmûs-ı Türkî* (1899–1901 taramaları, Internet Archive)** | **Kamu Malı (Public Domain)** (1899–1901 basımı; yazarın ölüm yılı 1904 — belirli tarama kaydının dijitalleştirme üstverisi **`doğrulanmadı`**) | İki ciltlik tam sözlük taraması (PDF/DJVU/görüntü; kesin dosya boyutu **`doğrulanmadı`**) | Taranmış sayfa görüntüleri (PDF/JP2/DJVU); güvenilir makinece okunabilir düz metin sürümü **`doğrulanmadı`** | 1900–1928 dönemi standart Osmanlıca imlasının en güvenilir başvuru kaynağıdır; ancak ham taramalardaki otomatik OCR hatalıdır, çevrimdışı uygulama verisine doğrudan gömülemez — yalnızca imla doğrulama başvurusu olarak kullanılabilir. | **İzinli** (Kamu malı; belirli kütüphane tarama koşulları ayrıca kontrol edilmeli, **`doğrulanmadı`**) | https://archive.org/details/kamusiturki (Erişim: 2026-12-25) |
| **Sir James W. Redhouse — *A Turkish and English Lexicon* (1890 taraması, Internet Archive)** | **Kamu Malı (Public Domain)** (1890 basımı; belirli tarama kaydının üstverisi **`doğrulanmadı`**) | Tek büyük cilt (PDF/DJVU; kesin boyut **`doğrulanmadı`**) | Taranmış sayfa görüntüleri; temiz yapılandırılmış açık metin dökümü **`doğrulanmadı`** | İngilizce açıklamalıdır; ham tarama OCR'si güvenilir değildir, doğrudan veri seti değil doğrulama kaynağıdır. | **İzinli** (Kamu malı; kütüphane tarama üstverisi **`doğrulanmadı`**) | https://archive.org/details/turkishenglishle00redh (Erişim: 2026-12-25) |

*Not:* Kubbealtı Lügati (*Misalli Büyük Türkçe Sözlük*) ve TDK sözlükleri telifli kaynaklardır; bu nedenle çevrimdışı uygulamaya kopyalanıp yeniden dağıtılamazlar.

---

### 1.3 Kelime Listeleri ve Yer Adları

| Kaynak | Lisans | Boyut | Biçim | Kalite Sorunları / Notlar | Yeniden Dağıtım | URL ve Erişim |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Anadil.org — Osmanlıca Kelime Listesi (Anadil / Kaggle)** | **CC BY 4.0** (Kaggle arama özetine göre; dosya/sayfa doğrudan açılıp **`doğrulanmadı`**) | 90.745 kelime çifti (Türkçe ve İngilizce karşılıklarla) | İki sütunlu UTF-8 CSV (`ota, tur` vb.) | **Kritik belirsizlik:** `ota` sütununun **Arap harfli Osmanlıca** mı yoksa yalnızca **Latin harfli eski Türkçe/Osmanlıca sözcükler** mi içerdiği, kaynak sözlüklerin telif temizliği ve imla tutarlılığı ham CSV açılmadığı için **`doğrulanmadı`**. Kullanmadan önce mutlaka elle örneklenerek denetlenmelidir. | **İzinli** (CC BY 4.0 doğruysa; kaynak kökeni ve lisans sayfası **`doğrulanmadı`**) | https://anadil.org/VeriSetleri (Kaggle tam veri kümesi URL'si **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **OttomanNLP — `ottoman-place-names-gazetteer` (Hugging Face)** | **CC BY-NC 4.0** (katalog/arama özetine göre; veri kartı **`doğrulanmadı`**) | ~44.800 kayıt (~20.000+ benzersiz yer adı çifti, *Kaynaklarıyla Osmanlı Coğrafyası Yer Adları Sözlüğü* / arşiv kayıtlarından) | Hugging Face Dataset / Parquet (`system/user/assistant` sohbet biçimi veya tablo) | Yalnızca **yer adları (toponim)** içerir; genel okuma/kelime öğretimi için dar kapsamlıdır. | **Kısıtlı** (CC BY-NC 4.0: ticari olmayan kullanım; CC BY-SA 4.0 ile uyumsuz; kesin kart **`doğrulanmadı`**) | https://huggingface.co/OttomanNLP (Erişim: 2026-12-25) |
| **GitHub `Ottoman-Gazetteer` (Tahir Sezen — *Osmanlı Yer Adları*)** | Kesin lisans **`doğrulanmadı`** | Tahir Sezen tablolarından sayısallaştırılmış idari yer adları (`placename@ott` ↔ `placename@tr`); kesin satır sayısı **`doğrulanmadı`** | Tablo / CSV–JSON dönüştürülebilir | Yalnızca yer adları içerir; asıl basılı eserin telif/izin durumu ve GitHub deposunun tam URL'si **`doğrulanmadı`**. | **`doğrulanmadı`** | GitHub deposu arama özetinde (`Ottoman-Gazetteer`) görüldü, tam URL **`doğrulanmadı`** (Erişim: 2026-12-25) |
| **UD OTA-BOUN'dan türetilen yerel kelime/ek listesi** | **CC BY-SA 4.0** | 514 cümleden (~8.850+ sözcük birimi) çıkan benzersiz sözcük ve lemma listesi | `scripts/build-data.mjs` ile JSON olarak üretilebilir | En yüksek imla güvenilirliğine sahiptir (doğrudan 1900–1928 matbu metinlerden elle doğrulanmış); ancak sözcük çeşitliliği 514 cümleyle sınırlıdır. | **İzinli** (CC BY-SA 4.0 atıf ve aynı lisansla) | https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN (Erişim: 2026-12-25) |

---

### 1.4 Kamu Malı Taranmış Elifbalar (1900–1928)

Taranmış elifba kitapları doğrudan "uygulama içi veri tablosu" olarak değil; **harf öğretim sırası**, **hece/okutucu alıştırma kurgusu** ve **1900–1928 matbu nesih sayfa görünümü** için pedagojik ve görsel başvuru kaynağı olarak değerlidir.

| Eser / Koleksiyon | Lisans / Telif Durumu | Boyut / Kapsam | Biçim | Kalite Sorunları / Notlar | Yeniden Dağıtım | URL ve Erişim |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| ***Türkçe Elifba* (1914, İstanbul: Matbaa-yı Âmire)** | **Kamu Malı (Public Domain)** (1914 resmî matbaa yayını; Duke Üni. Kütüphaneleri taraması — sayfadaki kesin hak etiketi **`doğrulanmadı`**) | Tek cilt ilk okuma elifbası (sayfa sayısı ve dosya boyutu **`doğrulanmadı`**) | Internet Archive taraması (PDF, JP2, DJVU vb. — **`doğrulanmadı`**) | Harf sırası ve 1914 dönemi okul matbu nesih tipografisini görmek için doğrudan dönem örneğidir; otomatik OCR metni güvenilmezdir. | **İzinli** (Kamu malı; kütüphane üstveri notu **`doğrulanmadı`**) | https://archive.org/details/turkceelifba00unse (Erişim: 2026-12-25) |
| ***Resimli Elifba: İlk Kıraat Dersleri* (1927, Mustafa Hâmid, İstanbul: Kitaphane-i Hilmi)** | **Kamu Malı / Açık Erişim** olarak kataloglanmıştır; Türkiye FSEK (yazarın ölümünden +70 yıl) bakımından yazarın ölüm yılı ve kesin kamu malı statüsü **`doğrulanmadı`** | Tek cilt resimli elifba ve ilk okuma dersleri (sayfa sayısı/boyut **`doğrulanmadı`**) | Internet Archive taraması (`doğrulanmadı`) | Harf Devrimi'nin hemen öncesindeki (1927) en gelişmiş son dönem matbu okuma pedagojisini yansıtır. Türkiye'de yeniden dağıtım yapılmadan önce yazarın ölüm yılı kontrol edilmelidir. | **Koşullu — kontrol edilmeli** (ABD/Internet Archive statüsü ile Türkiye 70 yıl kuralı **`doğrulanmadı`**) | https://archive.org/details/resimlielifbailk008800 (Erişim: 2026-12-25) |
| **Duke University Libraries Turkish Collection (`dulturk`, Internet Archive)** | Ağırlıklı **Kamu Malı / Açık Erişim** (geç Osmanlı ve erken Cumhuriyet basımları; eser bazında kontrol şart, **`doğrulanmadı`**) | Yüzlerce Osmanlıca ve erken dönem Türkçe basılı kitap (elifbalar, kıraat kitapları, kavaid/dilbilgisi, sözlükler) | Internet Archive koleksiyonu (PDF/görsel taramalar) | 1900–1928 arası başka elifba ve *Kıraat* (okuma) kitapları bulmak için en zengin açık katalogdur; eser bazında tarama kalitesi ve telif yılı tek tek doğrulanmalıdır. | **Eser bazında değişir** (1928 öncesi resmî veya yazarı 70+ yıl önce vefat etmiş eserler serbest) | https://archive.org/details/dulturk (Erişim: 2026-12-25) |
| ***Osmanlı Türkçesi Alfabesi* (Şevki Tezcanlı, Internet Archive)** | Arama özetinde Creative Commons / Public Domain olarak geçer; kesin lisans sürümü **`doğrulanmadı`** | Başlangıç seviyesi harf biçimleri ve çeviriyazı tabloları (sayfa/boyut **`doğrulanmadı`**) | PDF / tarama (`doğrulanmadı`) | Tarihî 1900–1928 elifbası değil, modern hazırlanmış bir başlangıç rehberidir; içerik doğruluğu **`doğrulanmadı`**. | **`doğrulanmadı`** | https://archive.org/details/OttomanTurkishAlphabet-OsmanlTrkesiAlfabesi (Erişim: 2026-12-25) |

---

## 2. `data/source` İçindeki 514 Cümlenin Ötesindeki Tam UD OTA-BOUN Verisi Nerede?

Projedeki `data/source` klasöründe bulunan **514 cümle**, Boğaziçi Üniversitesi (BUCOLIN / TABILAB) ve İstanbul Medeniyet Üniversitesi araştırmacıları tarafından hazırlanan **`UD_Ottoman_Turkish-BOUN` v1.0** sürümüdür:
- **Resmî Universal Dependencies GitHub deposu:** `https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN` (Erişim: 2026-12-25). UD v2.14 sürümünden itibaren yer alan bu depo, **1900–1928** arasında yayımlanmış 7 yazara ait 10 edebî metinden alınan **514 elle işaretlenmiş cümle** (~8.850+ sözcük birimi) içerir ve **CC BY-SA 4.0** lisanslıdır.

**514 cümlenin ötesindeki genişletilmiş veri mevcuttur:**
- **OTA-BOUN v2.0 (LREC 2026):** Tarık Emre Tıraş, Nureddin Cüneyd Ünal, Ada Cengiz, Ece Yurtseven, Esma F. Bilgin Taşdemir ve Şaziye Betül Özateş tarafından yayımlanan *"OTA-BOUN: A Historical Turkish Dependency Treebank"* bildirisi (LREC 2026, https://aclanthology.org/2026.lrec-1.551/, Erişim: 2026-12-25), ağaç bankasını **514 cümleden 1.742 elle doğrulanmış cümleye** (~25.000 sözcük birimi, 1880–1928 arası metinler) genişletmiştir. Tıpkı v1.0 gibi hem **Arap-Fars harfli özgün yazımı** hem de sözcük düzeyinde hizalanmış **Latin çeviriyazısını** birlikte barındırır.
- **Nerede barındırılıyor?**
  1. **Hugging Face (BUCOLIN kuruluşu):** https://huggingface.co/datasets/BUCOLIN/ud-ota_boun ve https://huggingface.co/BUCOLIN (arama kayıtlarında `BUCOLIN/OTA-BOUN_UD_Treebank` adıyla da anılmaktadır; Erişim: 2026-12-25).
  2. **Universal Dependencies GitHub (`dev` dalı / sonraki UD sürümleri):** https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN adresinin ana/geliştirme (`dev`) dalına v2.0'ın (1.742 cümlenin) ne zaman veya hâlihazırda aktarılıp aktarılmadığı depo doğrudan açılmadığı için **`doğrulanmadı`** (Erişim: 2026-12-25).

**Projeye eklemeden önce kontrol edilmesi gereken kritik nokta:**
- Arama kayıtlarına göre LREC 2026 bildirisi ve ilişkili v2.0 dağıtımında **CC BY-NC 4.0** lisansı geçmektedir; buna karşılık UD resmî deposundaki v1.0 **CC BY-SA 4.0** lisanslıdır (https://aclanthology.org/2026.lrec-1.551/ ve https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN, Erişim: 2026-12-25). Hugging Face'teki `BUCOLIN/ud-ota_boun` veri kartındaki kesin lisans metni ve dosya listesi doğrudan açılamadığı için **`doğrulanmadı`**. Eğer v2.0 verisi CC BY-SA 4.0 olarak UD deposuna girdiyse veya Hugging Face'te CC BY-SA 4.0 ise doğrudan projeye alınabilir; CC BY-NC 4.0 ise projenin CC BY-SA 4.0 dağıtım kuralıyla çelişir.

---

## 3. Mevcut Osmanlıca Okuma Uygulamaları ve Kursları

### 3.1 Başlıca Mevcut Çözümler ve İyi Yaptıkları Şeyler

1. **Hayrat Vakfı / Hayrat Eğitim** (https://osmanlica.online ve https://hayrategitim.com, alt sayfalar doğrudan açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25):
   - *İyi yönleri:* Türkiye'de en yaygın ve düzenli müfredata sahip kurumsal yapı (MEB Hayat Boyu Öğrenme iş birliğiyle 4 kur: harfler, Türkçe unsurlar, Arapça-Farsça unsurlar, arşiv/rika). Tek çatı altında elifba, imla kılavuzu, sözlük, okuma kartları ve dijital kütüphane sunar; ücretsiz ve sertifikalıdır.
2. **HEMBA — MEB Halk Eğitimi Merkezleri Bilişim Ağı** (https://hemba.gov.tr, ders sayfaları doğrudan açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25):
   - *İyi yönleri:* e-Devlet ile ücretsiz, kendi hızında (asenkron) izlenebilen resmî video modülleri ("Osmanlı Türkçesi Temel Düzey" ve "Metin/Belge Okumaları") ve resmî sertifika sunar.
3. **AÖF (Anadolu Üniversitesi / Atatürk Üniversitesi e-Kampüs)** (https://anadolu.edu.tr ve https://aof.com.tr arama özetleri; doğrudan ders sayfası **`doğrulanmadı`**, Erişim: 2026-12-25):
   - *İyi yönleri:* Akademik ve sistematik dil bilgisi (Osmanlı Türkçesi 1–4), PDF ders kitapları, ünite özetleri ve akademik video anlatımları erişilebilir durumdadır.
4. **İSMEK (İstanbul Enstitü) ve YouTube Kanalları** (https://www.youtube.com arama özetleri; belirli kurs/kanal URL'leri doğrudan açılmadığı için **`doğrulanmadı`**, Erişim: 2026-12-25):
   - *İyi yönleri:* Ücretsiz olması, YouTube'da çok sayıda ücretsiz metin çözümleme (deşifre) videosu bulunması.
5. **Mobil Uygulamalar (Google Play / App Store)** (https://play.google.com ve https://apps.apple.com arama özetleri; mağaza sayfalarının ham inceleme metinleri ve doğrudan uygulama bağlantıları açılmadığı için **`doğrulanmadı`**, Erişim: 2026-12-25):
   - *Eğitim/Okuma uygulamaları:* **Osmanlıca Eğitim** (Zafer Şık — kademeli ders + sözlük + oyun), **Osmanlıca Oku** (kelimeye tıklayarak sesli okuma + Latin göster/gizle + gece modu), **Mekteb-i Osmanlı / Ferman / Muallim** (oyunlaştırma, meşk/çizim ekranı, aralıklı tekrar kartları).
   - *Sözlük ve çeviri uygulamaları:* **Osmanlıca Sözlük / Lügat / Kubbealtı tabanlı uygulamalar** (geniş kelime hazinesi, şapkasız/özel karaktersiz esnek Latin araması, çevrimdışı arama yapan bazı sürümler).

### 3.2 Yaygın Kullanıcı Şikayetleri ve Öğrenme Engelleri

Arama özetlerine yansıyan mağaza yorumları (https://play.google.com, https://apps.apple.com), haber/köşe yazıları (https://turkiyegazetesi.com.tr, https://t24.com.tr) ve eğitim incelemelerinde (Erişim: 2026-12-25; ham forum/mağaza gönderileri ve alt sayfa URL'leri doğrudan açılmadığı için nicel oranlar **`doğrulanmadı`**) öne çıkan ortak sorunlar:
- **Tipografi ve ekran okunaklılığı:** Mobilde Arap harflerinin çok küçük kalması, harf bağlantılarının (başta/ortada/sonda) bazı Android cihazlarda bozulması veya matbu ile rika hattının birbirine karışması.
- **Okutucu (ünlü) belirsizliğinin pedagojik boşluğu:** Arap harflerini hiç bilmeyen Türk kullanıcılar, harflerin 4 konum biçimini ezberlese bile `ا / و / ی / ه` okutucularının Türkçe ünlülere (ör. `و` → `o/ö/u/ü`) nasıl karşılık geldiğini pratik içinde oturtamıyor; çoğu kaynak bunu kural listesi olarak verip bırakıyor.
- **Harften metne geçiş uçurumu ("harfleri söktüm ama okuyamıyorum"):** Birçok uygulama harf kartlarında kalıyor ya da birden ağır edebî/arşiv metinlerine ve rika el yazısına atlıyor. AÖF kaynakları ise sınav ve ezber odaklı olduğu için çabuk unutuluyor.
- **Sözlük ve çeviri tutarsızlığı:** Kelime–Latin eşleme hataları, otomatik cümle çevirilerinde tamlama/imla yanlışları, temel Türkçe kelimelerin sözlükte bulunamaması veya büyük/küçük harf duyarlılığı hataları.
- **Kullanılabilirlik ve erişim sürtünmesi:** Araya giren reklamlar, oturum açma/kayıt dönemi zorunluluğu (Hayrat canlı sınıflar, İSMEK kontenjanı), çevrimdışı (internetsiz) çalışma eksikliği, Osmanlıca klavye uygulamalarının ekranı kaplaması.
- **Güvenilirlik ve kaynak belirsizliği:** Uygulamalardaki yazımların hangi döneme/kaynağa dayandığının belirsiz olması; ayrıca mağaza puanlarının Türkiye'deki ideolojik 1 yıldız / 5 yıldız kampanyaları nedeniyle gerçek uygulama kalitesini yansıtmaması (https://www.turkiyegazetesi.com.tr arama özeti, doğrudan haber URL'si **`doğrulanmadı`**, Erişim: 2026-12-25).

### 3.3 Bu Uygulamanın ("Matbu" PWA) Doldurabileceği Boşluk

Mevcut ekosistemde **sıfırdan başlayan, Arap harfi bilmeyen, ana dili Türkçe bir yetişkini** doğrudan **1900–1928 matbu nesih düzyazısına** taşıyan sade, odaklı, çevrimdışı ve bilimsel olarak şeffaf bir araç eksiktir. "Matbu" PWA şu noktalarda belirgin bir boşluğu doldurabilir:
1. **Keskin kapsam disiplini:** Rika, divani, arşiv belgesi ve ağır divan edebiyatını dışarıda bırakıp yalnızca **1900–1928 basılı matbu nesih düzyazısına** odaklanmak — kullanıcıyı gereksiz hat karmaşasından kurtarır.
2. **Türkçe konuşana özel alfabe ve okutucu pedagojisi:** Yabancı dil öğretir gibi değil, kullanıcının zaten bildiği Türkçeyi (ünlü uyumu, sık kullanılan Türkçe kökler ve kalıplaşmış imlalı çekim/yapım ekleri) kullanarak harfleri ve okutucuları en erken aşamada derlemden doğrulanmış gerçek kelimeler içinde kavratmak.
3. **Kademeli ve etkileşimli okuma köprüsü:** Harf tanıma → birleşim/konum → kısa Türkçe kelime → ekli kelime → gerçek dönem cümlesi (`UD_Ottoman_Turkish-BOUN`) geçişini, dokununca ipucu/Latin açma ve aralıklı tekrar ile tek akışta sunmak.
4. **Sürtünmesiz, çevrimdışı mobil/tablet deneyimi:** Kurulumsuz PWA, sıfır reklam, sıfır hesap/giriş, tam çevrimdışı çalışma, büyük matbu nesih yazı tipi ve telefon/Android tablet Chrome için geniş (≥44 px) dokunma hedefleri.
5. **Kaynak şeffaflığı ve imla güvenilirliği:** Derlemden gelen doğrulanmış Osmanlıca yazımları açıkça işaretleyip, üretilmiş/tahmini açıklamaları kesin bilgi gibi sunmamak.

---

## 4. Basılı Osmanlıca Nesih Görünümlü Özgür Lisanslı Yazı Tipleri (`پ چ ژ گ ڭ`)

1900–1928 basılı Osmanlıca metinleri doğru göstermek için yazı tipinin yalnızca standart Arap harflerini değil, şu **beş Osmanlıca/Farsça ek harfi** de (yalın, başta, ortada, sonda tüm bağlantı biçimleriyle) eksiksiz desteklemesi gerekir:
- **`پ`** (`U+067E`, ARABIC LETTER PEH)
- **`چ`** (`U+0686`, ARABIC LETTER TCHEH)
- **`ژ`** (`U+0698`, ARABIC LETTER JEH)
- **`گ`** (`U+06AF`, ARABIC LETTER GAF)
- **`ڭ`** (`U+06AD`, ARABIC LETTER NG — *sağır kef / kâf-ı nûnî*, Osmanlıcada en sık eksik veya bozuk çıkan karakter)

*(Not: Unicode karakter kodlamasında `ك` `U+0643` ile `ک` `U+06A9` farklı kod noktalarıdır; `data/source` metinlerinin hangi `kef` kodunu kullandığı build aşamasında denetlenmelidir.)*

### 4.1 Yazı Tipi Karşılaştırması

| Yazı Tipi | Lisans | Google Fonts'ta Var mı? | Matbu Osmanlı Nesihine Benzerlik | `پ چ ژ گ ڭ` Desteği | URL ve Erişim |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Amiri** | **SIL OFL 1.1** | **Evet** | **Çok yüksek.** Kahire Bulak (*Emîriyye*) Matbaası'nın 20. yy başı metal kitap nesih hurufatından dijital canlandırmadır; 1900–1928 dönemi Osmanlı matbu kitap dokusuna en yakın özgür yazı tipidir. | Arama kaynaklarına göre `U+06AD` (`ڭ`) ile Farsça harfler (`پ چ ژ گ`) kapsam dâhilindedir; ancak Google Fonts alt-küme `.woff2` derlemesinde 5 harfin tüm konum biçimleri doğrudan font dosyası açılarak test edilmedi (**`doğrulanmadı`**). | https://fonts.google.com/specimen/Amiri ve https://github.com/aliftype/amiri (Erişim: 2026-12-25) |
| **Scheherazade New** | **SIL OFL 1.1** | **Evet** | **Yüksek (sade nesih).** SIL International'ın geleneksel nesih yazı tipidir; süssüz ve açık bağlantıları sayesinde Arap harfini yeni öğrenenler için harf sınırlarını seçmek çok kolaydır. | Genişletilmiş Arapça bloğu ve azınlık/tarihî diller için tasarlandığından `پ چ ژ گ ڭ` (`U+06AD` dahil) desteğine sahiptir; yerel dosya üzerinde 5 harfin 4 konum testi **`doğrulanmadı`**. | https://fonts.google.com/specimen/Scheherazade ve https://software.sil.org/scheherazade (Erişim: 2026-12-25) |
| **Noto Naskh Arabic** | **SIL OFL 1.1** | **Evet** | **Orta–Yüksek.** Modülasyonlu nesih; Bulak/Osmanlı kitap dokusundan biraz daha çağdaş ama çoklu ağırlık (Regular–Bold) ve yüksek ekran netliğiyle arayüz/gövde metni için çok dengelidir. | Genişletilmiş Arapça bloğu ve `U+06AD` (`ڭ`) ile tüm konum biçimlerini desteklediği belirtilir; yerel `.woff2` ikili doğrulaması **`doğrulanmadı`**. | https://fonts.google.com/specimen/Noto+Naskh+Arabic (GitHub: `notofonts/arabic`, tam depo URL'si doğrudan açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **Lateef** | **SIL OFL 1.1** | **Evet** | **Orta.** Sadeleştirilmiş nesih tabanlıdır ancak Sindî / Güney Asya tipografi geleneğine göre tasarlandığı için Osmanlı matbu estetiğinden uzaklaşır. | SIL'in geniş Unicode kapsamını içerir (`U+06AD` repo kayıtlarında geçmektedir); ancak 5 harfin tüm konumlarının Osmanlıca biçime uygunluğu **`doğrulanmadı`**. | https://software.sil.org/lateef (Google Fonts'ta mevcut; specimen URL'si doğrudan açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **Mirza** | **SIL OFL 1.1** | **Evet** | **Orta.** Farsça–Arapça nesih tabanlı gövde/başlık yazı tipidir. | Farsça harfleri (`پ چ ژ گ`) kapsar; `U+06AD` (`ڭ`) desteği bazı kaynaklarda olumlu geçse de bazı kaynaklarda eksik olabileceği uyarısı vardır — doğrudan glif tablosu incelenmedi (**`doğrulanmadı`**). | https://fonts.google.com (`Mirza` doğrudan specimen URL'si açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **Markazi Text** | **SIL OFL 1.1** | **Evet** | **Orta (çağdaş nesih).** Geleneksel *Markazi* tasarımından esinlenen modern okuma yazı tipidir. | Standart Arapça/Farsça/Urduca odaklıdır; `U+06AD` (`ڭ`) desteğinin Google Fonts derlemesinde tam olup olmadığı **`doğrulanmadı`**. | https://fonts.google.com (`Markazi Text` doğrudan specimen URL'si açılmadı **`doğrulanmadı`**, Erişim: 2026-12-25) |
| **Harmattan** | **SIL OFL 1.1** | **Evet** | **Düşük (uygun değil).** Batı Afrika *Verş (Warsh)* hattı üslubundadır; Osmanlı matbu nesihine benzemez. | Genişletilmiş Unicode (`U+06AD` dahil) destekler; yerel dosya testi **`doğrulanmadı`**. | https://software.sil.org/harmattan (Erişim: 2026-12-25) |
| **Vazirmatn** | **SIL OFL 1.1** | **Evet** | **Düşük (uygun değil).** Modern sans-serif/ekran yazı tipidir; geleneksel matbu nesih görünümü vermez. | `U+06AD` (`ڭ`) bulunsa da geçmiş sürümlerde `ـڭ` bağlantılarında sorunlar raporlanmıştır (Issue #273); güncel sürüm testi **`doğrulanmadı`**. | https://github.com/rastikerdar/vazirmatn/releases (Erişim: 2026-12-25) |

### 4.2 Uygulama İçin Yazı Tipi Önerisi

1. **Birincil okuma yazı tipi — `Amiri` (SIL OFL 1.1):** 1900–1928 dönemi matbu Osmanlıca kitap görünümüne en yakın özgür yazı tipidir.
2. **Öğrenme / alternatif sade nesih ve yedek — `Scheherazade New` veya `Noto Naskh Arabic` (SIL OFL 1.1):** Özellikle ilk derslerde harf sınırlarını ve noktaları çok net ayırt etmek için `Scheherazade New`, arayüz tutarlılığı ve kalın/normal ağırlık geçişleri için `Noto Naskh Arabic` güçlü bir ikinci seçenektir.
3. **Çevrimdışı PWA ve alt-kümeleme uyarısı:** Uygulama çevrimdışı çalışacağı ve Google Fonts CDN alt-kümeleri (`unicode-range`) bazen genişletilmiş blokları ayırabildiği için, seçilen yazı tipinin `.woff2` dosyaları SIL OFL 1.1 lisans metni (`OFL.txt`) ile birlikte yerel olarak paketlenmeli; paketleme sırasında `پ چ ژ گ ڭ` harflerinin yalın, başta, ortada ve sonda bağlantı biçimleri Android Chrome üzerinde görsel olarak mutlaka doğrulanmalıdır.
