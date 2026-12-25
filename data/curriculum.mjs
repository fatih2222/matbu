// The course. Example words are NOT listed here: scripts/build-data.mjs picks them from the corpus, using only letters
// taught so far. `pick` narrows the choice for rule lessons (regular expressions on the Latin and the Arabic form).
// In texts, [[...]] marks Arabic script.
export const LETTERS = [
  // ch, name, joins to the next letter, usual sounds, tip
  ['ا', 'elif', false, 'a, e', 'Dik bir çizgi. Kelime başında ünlü taşır, ortada ve sonda çoğunlukla a okunur.'],
  ['د', 'dal', false, 'd', 'Sola açık küçük bir köşe. Satırın üstünde durur.'],
  ['ر', 're', false, 'r', 'Satırın altına kayan kısa bir kavis.'],
  ['و', 'vav', false, 'v, o, ö, u, ü', 'Yuvarlak başlı, kuyruklu. Hem v hem dört ünlü.'],
  ['ه', 'he', true, 'h, e, a', 'Yuvarlak. Kelime sonunda çoğunlukla e ya da a okunur.'],
  ['ن', 'nun', true, 'n', 'Çanak ve üstünde bir nokta. Başta ve ortada çanak küçülüp dişe döner.'],
  ['ب', 'be', true, 'b, p', 'Altında bir nokta.'],
  ['ى', 'ye', true, 'y, ı, i', 'Başta ve ortada altında iki nokta; sonda çoğu baskıda noktasız.'],
  ['ل', 'lam', true, 'l', 'Uzun, sola kıvrılan bir çengel. Elifle karışmasın: lam sola bağlanır.'],
  ['م', 'mim', true, 'm', 'Küçük bir düğüm.'],
  ['ك', 'kef', true, 'k, g, ğ, n, y', 'Beş sesi birden taşır. Kelimeyi tanıyınca doğru ses kendiliğinden gelir.'],
  ['ت', 'te', true, 't', 'Üstünde iki nokta.'],
  ['پ', 'pe', true, 'p', 'Altında üç nokta.'],
  ['ز', 'ze', false, 'z', 'Re harfinin noktalısı.'],
  ['ژ', 'je', false, 'j', 'Re harfinin üç noktalısı. Az kelimede geçer.'],
  ['س', 'sin', true, 's', 'Üç diş, noktasız.'],
  ['ش', 'şın', true, 'ş', 'Üç diş, üstünde üç nokta.'],
  ['ج', 'cim', true, 'c', 'Karnında bir nokta.'],
  ['چ', 'çim', true, 'ç', 'Karnında üç nokta.'],
  ['ح', 'ha', true, 'h', 'Noktasız.'],
  ['خ', 'hı', true, 'h', 'Üstünde bir nokta.'],
  ['ق', 'kaf', true, 'k', 'Yuvarlak baş, üstünde iki nokta. Kalın k.'],
  ['ف', 'fe', true, 'f', 'Yuvarlak baş, üstünde bir nokta.'],
  ['ع', 'ayın', true, 'yanındaki ünlü ya da sessiz', 'Türkçede ayrı bir sesi yok; yanındaki ünlüyle okunur.'],
  ['غ', 'gayın', true, 'ğ, g', 'Ayının noktalısı.'],
  ['ص', 'sad', true, 's', 'Uzun, yatık bir göz. Kalın s.'],
  ['ض', 'dad', true, 'z, d', 'Sadın noktalısı.'],
  ['ط', 'tı', true, 't, d', 'Yatık göz ve üstünde bir direk.'],
  ['ظ', 'zı', true, 'z', 'Tının noktalısı.'],
  ['ث', 'se', true, 's', 'Üstünde üç nokta. Arapça kelimelerde geçer.'],
  ['ذ', 'zel', false, 'z', 'Dalın noktalısı. Arapça kelimelerde geçer.'],
  ['ئ', 'hemzeli ye', true, 'i, e ya da kesme', 'Küçük bir ء işareti taşır. Çoğu zaman ünlüyü ikiye böler: aile, daire.'],
  ['آ', 'medli elif', false, 'a', 'Üstünde dalga olan elif. Kelime başındaki a sesi.'],
].map(([ch, name, joins, sound, tip]) => ({ ch, name, joins, sound, tip }))

const card = (title, body, show) => ({ title, body, ...(show ? { show } : {}) })
const ask = (q, options, why) => ({ q, options, answer: 0, why }) // the first option is the right one; the app shuffles

export const LESSONS = [
  { id: 'ilk-harfler', title: 'İlk dört harf', letters: ['ا', 'د', 'ر', 'و'], cards: [
    card('Sağdan sola', 'Osmanlıca sağdan sola yazılır ve okunur. Büyük harf yoktur. Kelimeye hep en sağdaki harften başla.', 'وار'),
    card('Önce hiç bitişmeyen harfler', 'Bu dört harf kendinden sonrakine bağlanmaz, bu yüzden şekilleri neredeyse hiç değişmez. Başlamak için en kolayları.', 'ا د ر و'),
    card('Bir harf, birkaç ses', '[[و]] harfi v, o, ö, u, ü olabilir. [[وار]] kelimesinde baştaki [[و]] v okunur: “var”. Tek başına [[او]] ise “o” demektir.', 'وار'),
  ], quiz: [ask('Bir kelimeyi okumaya nereden başlarsın?', ['En sağdaki harften', 'En soldaki harften', 'Fark etmez'], 'Osmanlıca sağdan sola okunur.')] },

  { id: 'he-nun', title: 'He ve nun', letters: ['ه', 'ن'], cards: [
    card('Harfler el ele tutuşur', '[[ه]] ve [[ن]] kendinden sonraki harfe bağlanır. Bağlanınca kısalırlar: kelime sonunda bütün, başta ve ortada küçük görünürler.', 'ن نه نهر'),
    card('Sondaki he çoğunlukla ünlüdür', 'Kelime sonundaki [[ه]] çoğu zaman e ya da a okunur, h değil: [[نه]] “ne”, [[ده]] “de” ya da “da”.', 'نه ده'),
  ], quiz: [ask('[[نه]] nasıl okunur?', ['ne', 'neh', 'en'], 'Sondaki [[ه]] burada e sesidir.')] },

  { id: 'be-ye', title: 'Be ve ye', letters: ['ب', 'ى'], cards: [
    card('Noktalar harfi belirler', '[[ن]] ile [[ب]] başta ve ortada aynı dişe döner. Ayıran tek şey nokta: üstte bir nokta n, altta bir nokta b, altta iki nokta y.', 'نـ بـ يـ'),
    card('Ye', 'Başta ve ortada [[يـ]] altında iki nokta taşır. Sonda [[ى]] çoğu baskıda noktasızdır ve çoğunlukla ı ya da i okunur: [[بنى]] “beni”. Bazen y de olur: [[آى]] “ay”.', 'ير بنى'),
    card('Yazılmayan ünlüler', '[[بر]] kelimesinde yalnız b ve r var, ama “bir” okunur. Osmanlıcada kısa ünlüler sık sık yazılmaz. Kelimeyi Türkçeden tanırsın.', 'بر بن'),
  ], quiz: [ask('Altında iki nokta olan diş hangi harftir?', ['ye', 'be', 'nun'], 'Altta bir nokta be, altta iki nokta ye, üstte bir nokta nundur.')] },

  { id: 'lam-mim', title: 'Lam ve mim', letters: ['ل', 'م'], cards: [
    card('Lam ile elif', '[[ل]] sola bağlanır, [[ا]] bağlanmaz. Uzun çizgiden sola bir bağ çıkıyorsa o lamdır.', 'ال لر'),
    card('Lamelif', 'Lamdan sonra elif gelince ikisi tek bir şekil olur: [[لا]]. Yeni bir harf değil, “la” diye okunan bir birleşme.', 'لا اولان'),
  ], quiz: [ask('[[لا]] hangi iki harften oluşur?', ['lam ve elif', 'elif ve lam', 'lam ve lam'], 'Önce lam gelir, sonra elif: “la”.')] },

  { id: 'unluler', title: 'Ünlüleri bulmak', letters: [], pick: { min: 3 }, cards: [
    card('Ünlü yazan dört harf', 'Türkçedeki sekiz ünlüyü dört harf paylaşır. [[ا]]: a, e. [[و]]: o, ö, u, ü. [[ى]]: ı, i. Sondaki [[ه]]: e, a.', 'ا و ى ه'),
    card('Kelime ünlüyle başlıyorsa', 'Türkçe kelimelerde başta hep bir elif durur. Yalnız elif: a ya da e. [[او]]: o, ö, u, ü. [[اي]]: ı, i, bazen e. Örnek: [[اولان]] “olan”, [[ايدى]] “idi”.', 'اولان ايدى'),
    card('Tahmin etmek yöntemin parçası', 'Önce ünsüzleri oku, sonra Türkçede hangi kelimeye uyduğunu düşün. [[اولدى]] kelimesinde ünsüzler l ve d: “oldu”. Usta okurlar da böyle okur.', 'اولدى'),
  ], quiz: [ask('Baştaki [[او]] hangi ünlülerden biri olabilir?', ['o, ö, u, ü', 'a, e', 'ı, i'], 'Elif yer tutar, sesi vav söyler.')] },

  { id: 'kef', title: 'Kef: bir harf, beş ses', letters: ['ك'], cards: [
    card('Kef', '[[ك]] ince k sesidir, ama g, ğ, y ve n de olabilir. Sözlüklerde g için [[گ]], n için [[ڭ]] yazılır; matbu metinlerin çoğunda hepsi [[ك]] görünür.', 'ك كـ ـكـ ـك'),
    card('Aynı harf, farklı ses', '[[كون]] “gün”, [[ايكى]] “iki”, [[دكل]] “değil”, [[اوكنه]] “önüne”. Hangisi olduğunu kelimenin kendisi söyler.', 'كون دكل'),
    card('N gibi okunan kef', 'Buna sağır kef denir. En çok “-nın, -nin” ekinde ve “sen” ile ilgili eklerde görürsün: [[اونك]] “onun”.', 'اونك بونك'),
  ], quiz: [ask('[[اونك]] kelimesinin sonundaki kef nasıl okunur?', ['n', 'k', 'g'], '“Onun” kelimesindeki -un ekidir; sağır kef n okunur.')] },

  { id: 'te-pe', title: 'Te ve pe', letters: ['ت', 'پ'], cards: [
    card('Aynı çanak, başka nokta', '[[ب]] altta bir, [[پ]] altta üç, [[ت]] üstte iki nokta. Gövdeleri aynıdır, önce noktaya bak.', 'ب پ ت'),
    card('Yazı ile söyleyiş her zaman tutmaz', 'Bugün p dediğimiz yerde bazen [[ب]] yazar, t dediğimiz yerde [[د]] yazar: [[دوروب]] “durup”, [[ايتدى]] “etti”.', 'دوروب ايتدى'),
  ], quiz: [ask('Altında üç nokta olan harf hangisi?', ['پ', 'ب', 'ت'], 'Üç nokta altta: pe.')] },

  { id: 'ekler-1', title: 'Ekler: çoğul ve hâl', letters: [], pick: { latin: '(l[ae]r|l[ae]r[ıi]|[dt][ae]|[dt][ae]n|[ıiuü]n)$', min: 3, minLatin: 4, suffixed: true }, cards: [
    card('Ekler tek kalıpla yazılır', 'Biz “-lar” ve “-ler” diye ayırırız, Osmanlıca ikisini de [[لر]] yazar. Ekin sesi kelimeye uyar, yazısı değişmez.', 'اونلر بونلر'),
    card('Bulunma ve ayrılma', '“-da, -de” hep [[ده]], “-dan, -den” hep [[دن]] yazılır. “-ta, -tan” diye okunsa da harf dal kalır.', 'يرده بوندن'),
    card('İlgi eki', '“-ın, -in, -un, -ün, -nın, -nin” sağır kefle biter: [[ك]] ya da [[نك]].', 'بونلرك'),
  ], quiz: [ask('“-larda” ekinin yazılışı hangisi?', ['لرده', 'لاردا', 'لردن'], '[[لر]] ve [[ده]] kalıpları arka arkaya gelir.')] },

  { id: 'ze-je', title: 'Ze ve je', letters: ['ز', 'ژ'], cards: [
    card('Re ailesi', '[[ر]] noktasız, [[ز]] bir noktalı, [[ژ]] üç noktalı. Üçü de sonrakine bağlanmaz.', 'ر ز ژ'),
    card('Je az görünür', '[[ژ]] daha çok Fransızca ve Farsça kelimelerde geçer.', 'ژان'),
  ], quiz: [ask('[[ز]] ile [[ر]] arasındaki fark nedir?', ['Bir nokta', 'Bağlanma biçimi', 'Boyu'], 'Gövdeleri aynıdır; noktalı olan zedir.')] },

  { id: 'sin-sin', title: 'Sin ve şın', letters: ['س', 'ش'], cards: [
    card('Üç diş', '[[س]] üç küçük diştir. Üstüne üç nokta konursa [[ش]] olur. Bazı baskılarda dişler düz bir çizgi gibi uzar.', 'س ش سـ شـ'),
    card('Dişleri say', '[[ب ت ن ى]] tek diş, [[س ش]] üç diştir. Yan yana gelince dişleri ve noktaları birlikte say: [[ايشته]] “işte”.', 'ايشته'),
  ], quiz: [ask('Üstünde üç nokta olan üç diş hangi sestir?', ['ş', 's', 'n'], 'Noktasız sin, noktalı şın.')] },

  { id: 'ekler-2', title: 'Ekler: fiiller', letters: [], pick: { latin: '([dt][ıiuü]|m[ıiuü]ş|[ıiuü]yor|s[ae]|[dt][ıiuü]m|[dt][ıiuü]l[ae]r)$', pos: 'VERB', min: 4, minLatin: 5 }, cards: [
    card('Geçmiş zaman', '“-dı, -di, -du, -dü, -tı…” hep [[دى]] yazılır: [[كلدى]] “geldi”, [[ايتدى]] “etti”. “-dım” ise [[دم]].', 'كلدى ايتدى'),
    card('-miş ve -yor', '“-mış, -miş, -muş, -müş” hep [[مش]], “-yor” [[يور]]: [[اولمش]] “olmuş”, [[ايدييور]] “ediyor”.', 'اولمش ايدييور'),
    card('Şart', '“-sa, -se” [[سه]] yazılır: [[اولسه]] “olsa”.', 'اولسه'),
  ], quiz: [ask('[[كلمش]] nasıl okunur?', ['gelmiş', 'kelimiz', 'gelme'], '[[كل]] gel, [[مش]] -miş.')] },

  { id: 'cim-ailesi', title: 'Cim ailesi', letters: ['ج', 'چ', 'ح', 'خ'], cards: [
    card('Dört harf, tek gövde', '[[ح]] noktasız h, [[ج]] karnında bir nokta c, [[چ]] karnında üç nokta ç, [[خ]] üstünde bir nokta h.', 'ج چ ح خ'),
    card('Başta ve ortada', 'Bağlanınca kuyruk gider, üstteki kıvrım kalır: [[كيجه]] “gece”, [[ايچون]] “için”, [[هيچ]] “hiç”.', 'جـ چـ حـ خـ'),
    card('Üç ayrı h', '[[ه]], [[ح]] ve [[خ]] Türkçede hepsi h okunur. Hangisinin yazılacağını kelime belirler; okurken fark etmez.', 'هر حالده خسته'),
  ], quiz: [ask('Hangisi “ç” sesidir?', ['چ', 'ج', 'خ'], 'Karnında üç nokta olan çimdir.')] },

  { id: 'kaf-fe', title: 'Kaf ve fe', letters: ['ق', 'ف'], cards: [
    card('Yuvarlak baş', '[[ف]] bir nokta, [[ق]] iki nokta. Sonda fe düz uzar, kafın kuyruğu aşağı iner.', 'ف ق فـ قـ'),
    card('Kalın k, ince k', 'Türkçe kelimelerde kalın ünlülerin yanında [[ق]], ince ünlülerin yanında [[ك]] yazılır. Bu sana ipucu verir: kaf görürsen önce a, ı, o, u dene: [[چوق]] “çok”. Arapçadan gelen kelimelerde kaf ince ünlüyle de okunabilir.', 'چوق يوق'),
    card('Mastar', '“-mak” [[مق]], “-mek” [[مك]] yazılır.', 'اولمق كورمك'),
  ], quiz: [ask('Bir kelimede [[ق]] görürsen hangi ünlüleri beklersin?', ['a, ı, o, u', 'e, i, ö, ü', 'Hiçbirini'], 'Kaf kalın kdır, kalın ünlülerle gider.')] },

  { id: 'ayin-gayin', title: 'Ayın ve gayın', letters: ['ع', 'غ'], cards: [
    card('Ayın', '[[ع]] Arapça kelimelerde bulunur ve Türkçede ayrı bir ses çıkarmaz. Yanındaki ünlüyle okunur: [[ساعت]] “saat”.', 'ع عـ ـعـ ـع'),
    card('Gayın', '[[غ]] kalın kelimelerde ğ ya da g: [[اشاغى]] “aşağı”. İnce kelimelerde aynı işi [[ك]] yapar.', 'غ غـ ـغـ ـغ'),
    card('-dığı ve -diği', 'Kalın kelimede [[ديغى]], ince kelimede [[ديكى]]: [[اولديغى]] “olduğu”, [[ايتديكى]] “ettiği”. Metinlerde çok sık görürsün.', 'اولديغى ايتديكى'),
  ], quiz: [ask('[[اولديغى]] nasıl okunur?', ['olduğu', 'oldukça', 'öldüğü yer'], '[[اول]] ol, [[ديغى]] -duğu.')] },

  { id: 'ekler-3', title: 'Ekler: bağlayan ekler', letters: [], pick: { latin: '([ae]r[ae]k|[ıiuü]p|[ae]c[ae]k|[dt][ıiuü]ğ[ıiuü]|[dt][ıiuü]r|m[ae][kğ])$', min: 4, minLatin: 5, suffixed: true }, cards: [
    card('-arak ve -acak', '“-arak” [[ه‌رق]], “-erek” [[ه‌رك]], “-acak” [[ه‌جق]], “-ecek” [[ه‌جك]] yazılır: [[ايده‌جك]] “edecek”. Aradaki [[ه]] sonrakine bağlanmaz.', 'اوله‌رق ايده‌جك'),
    card('-ıp', '“-ıp, -ip, -up, -üp” hep [[وب]] yazılır: [[دوروب]] “durup”.', 'دوروب'),
    card('-dır', '“-dır, -dir, -tır…” kısaca [[در]]: [[بودر]] “budur”, [[يوقدر]] “yoktur”.', 'بودر يوقدر'),
  ], quiz: [ask('Sonu [[ه‌رك]] ile biten bir fiili nasıl okursun?', ['-erek', '-ecek', '-erler'], '[[ه‌رك]] -erek, [[ه‌جك]] -ecek.')] },

  { id: 'kalin-harfler', title: 'Sad, dad, tı, zı', letters: ['ص', 'ض', 'ط', 'ظ'], cards: [
    card('Yatık göz', '[[ص]] ve [[ض]] yatık bir göz ve kuyruktur. [[ط]] ve [[ظ]] aynı gözün üstüne bir direk alır.', 'ص ض ط ظ'),
    card('Kalın s, z ve t', '[[ص]] s, [[ض]] ve [[ظ]] z, [[ط]] t okunur; bazen d: [[طوغرو]] “doğru”. Kalın ünlülerin habercisidirler.', 'صاغ طوغرو'),
    card('Sık bir kelime', '“Sonra” sağır kefle yazılır: [[صوكره]]. Bütün olarak tanı.', 'صوكره'),
  ], quiz: [ask('[[طوغرو]] nasıl okunur?', ['doğru', 'tuğra', 'toplu'], 'Baştaki [[ط]] burada d okunur.')] },

  { id: 'son-harfler', title: 'Son harfler ve hemze', letters: ['ث', 'ذ', 'ئ', 'آ'], cards: [
    card('Peltek harfler', '[[ث]] s, [[ذ]] z okunur. Hemen hep Arapça kelimelerde bulunurlar.', 'ث ذ'),
    card('Medli elif', '[[آ]] kelime başındaki a sesidir: [[آى]] “ay”. Birçok baskıda dalga konmaz, düz elif görürsün.', 'آ آى'),
    card('Hemze', '[[ء]] ya da [[ئ]] iki ünlüyü ayırır: [[عائله]] “aile”, [[دائر]] “dair”. Bazen elif ya da vav üstünde de durur: [[مؤثر]] “müessir”.', 'عائله دائر'),
    card('Bütün harfler tamam', 'Artık matbu bir metindeki her harfi tanıyorsun. Bundan sonrası hız ve kelime tanıma.', 'ا ب ت'),
  ], quiz: [ask('[[ذ]] hangi harfin noktalısıdır?', ['د', 'ر', 'ز'], 'Dalın üstüne nokta konunca zel olur.')] },

  { id: 'izafet', title: 'İzafet: “-i” ile bağlanan kelimeler', letters: [], pick: { phrase: true }, cards: [
    card('Ters sıralı tamlama', 'Farsça tamlamada önce asıl kelime, sonra niteleyen gelir. “Edebiyat-ı hazıra”: şimdiki edebiyat. Sondan başa çevir.', 'ادبيات حاضرة'),
    card('-ı ve -i çoğunlukla yazılmaz', 'Aradaki -ı ya da -i okunur ama harfi yoktur. Yan yana duran iki eski kelime görünce izafet olabileceğini düşün.', 'ادبيات'),
    card('Bazen işareti vardır', 'Ünlüyle biten kelimede küçük bir hemze ya da ye görülebilir: “-i, -yi”.'),
  ], quiz: [ask('“Lisan-ı Osmanî” ne demektir?', ['Osmanlı dili', 'Dilin Osmanlısı', 'Osmanlı lisesi'], 'Lisan dil, Osmanî Osmanlıya ait: Osmanlı dili.')] },

  { id: 'arapca-kelimeler', title: 'Arapça kökenli kelimeler', letters: [], pick: { arabic: '[عحضظثذ]', min: 3, max: 6 }, cards: [
    card('Yalnız uzun ünlü yazılır', 'Arapça kelimeler kendi yazımını korur; kısa ünlüler yazılmaz. [[ملت]] “millet”, [[خدمت]] “hizmet”, [[حقوق]] “hukuk”.', 'ملت خدمت'),
    card('Akraba kelimeler', 'Aynı üç kök harfi akraba kelimelerde döner: [[نظر]] “nazar” ile [[منظره]] “manzara” gibi. Kökü görmek okumayı hızlandırır.', 'نظر منظره'),
    card('İkiz harf bir kez yazılır', '“Millet” iki l ile söylenir, bir [[ل]] ile yazılır.', 'ملت'),
  ], quiz: [ask('[[ملت]] kelimesinde kaç l yazılıdır?', ['Bir', 'İki', 'Hiç'], 'İkizleşen harf bir kez yazılır.')] },

  { id: 'metne-gecis', title: 'Metne geçiş', letters: [], pick: { min: 2, minCount: 8 }, cards: [
    card('Rakamlar soldan sağa', 'Sayılar yazının içinde soldan sağa okunur: [[١٩٠٨]] 1908. [[٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩]]', '١٢٣٤٥٦٧٨٩٠'),
    card('Noktalama', 'Virgül [[،]] ve soru işareti [[؟]] ters döner. Eski baskılarda noktalama seyrektir.', '، ؟'),
    card('Kelimeyi bütün gör', 'En sık kelimeleri harf harf değil, bir bakışta tanımaya çalış. Buradaki kelimeler metinlerin en sıkları.', 'بر و بو ايله'),
  ], quiz: [ask('[[١٩٠٨]] hangi yıldır?', ['1908', '8091', '1809'], 'Rakamlar soldan sağa okunur.')] },

  // After the letters: recognising Arabic and Persian words by their pattern. `words` are hand-picked corpus words (their Latin form);
  // `meanings` also asks what they mean.
  { id: 'eski-cogullar', title: 'Eski çoğullar', letters: [], meanings: true, pick: { words: ["ma'lumât", 'teşkilât', 'zevât', 'harekât', 'teşrihat', 'teferruât', 'efkâr', 'esbâb', 'ahkâm', 'ahval', 'enzâr', 'ahlaf'] }, cards: [
    card('Sondaki “-at”', 'Arapça kelimelerde [[ات]] “-at” çoğul ekidir, bizim “-lar” gibi. [[معلومات]] “malumat”: bilgiler. [[تشكيلات]] “teşkilat”: kurulan şeyler, örgüt. Her -at çoğul değildir: hayat, hakikat.', 'معلومات تشكيلات'),
    card('İçeriden değişen çoğul', 'Bazı çoğullar ek almaz, kelimenin içi değişir. Fikir [[افكار]] “efkâr” olur, sebep [[اسباب]] “esbap” olur. Baştaki ve sondan bir önceki elif ipucudur.', 'افكار اسباب'),
    card('Aynı kalıbı ara', '[[احوال]] “ahval”: hâller. [[احكام]] “ahkâm”: hükümler. Kalıbı görünce “e-â” ya da “a-â” diye okumayı dene.', 'احوال احكام'),
  ], quiz: [ask('[[افكار]] “efkâr” ne demektir?', ['Düşünceler', 'Düşünmek', 'Düşünen kişi'], 'Fikir kelimesinin çoğuludur.'),
    ask('[[معلومات]] sonundaki [[ات]] ne bildirir?', ['Çoğul', 'Geçmiş zaman', 'Yer'], 'Malum bilinen, malumat bilinen şeyler: bilgiler.')] },

  { id: 'yapan-yapilan', title: 'Yapan ve yapılan', letters: [], meanings: true, pick: { words: ['hâkim', 'hâdim', 'sâkıt', 'vazıh', 'kabil', 'mahrum', 'meşgul', 'malum', 'meçhul', 'mebzûl', 'metruk', 'mağlûp'] }, cards: [
    card('Yapan: ilk harften sonra elif', 'Üç kök harfin birincisinden sonra elif gelirse çoğu zaman işi yapan kişidir: [[خادم]] “hadim”, hizmet eden. [[حاكم]] “hâkim”, hükmeden. Okunuşu “-â-i-”.', 'خادم حاكم'),
    card('Yapılan: başta mim, sonda vav', '[[م]] ile başlayıp sondan bir önce [[و]] taşıyan kelime, işten etkilenendir: [[مغلوب]] “mağlup”, yenilmiş. [[مجهول]] “meçhul”, bilinmeyen. Okunuşu “me-û-” ya da “ma-û-”.', 'مغلوب مجهول'),
    card('Bildiklerin çok', 'Mektup, meşhur, mahkûm, memnun: hepsi bu kalıptandır. [[مشهور]] görünce harf harf değil, kalıpla oku.', 'مشهور ممنون'),
  ], quiz: [ask('[[مغلوب]] nasıl okunur?', ['mağlup', 'mugalip', 'galip'], 'Başta mim, sondan bir önce vav: “ma-u-” kalıbı.'),
    ask('[[مجهول]] “meçhul” ne demektir?', ['Bilinmeyen', 'Bilen', 'Bildiren'], 'Bu kalıp işten etkileneni anlatır.')] },

  { id: 'mim-ile', title: 'Mim ile başlayanlar', letters: [], meanings: true, pick: { words: ['müfid', 'mübhem', 'müessir', 'münevver', 'mukaddes', 'muhterem', 'muktedir', 'mümtaz', 'muhtaç', 'müdafaa', 'muhafaza', 'mukayese'] }, cards: [
    card('Baştaki mim çoğunlukla “mü-” ya da “mu-”', 'Bu kelimeler çoğunlukla bir işi yapanı ya da bir özelliği taşıyanı anlatır: [[مؤثر]] “müessir”, etkileyen. [[منور]] “münevver”, aydın.', 'مؤثر منور'),
    card('Mim, elif ve sonda he', '[[مدافعه]] “müdafaa”, [[محافظه]] “muhafaza”, [[مقايسه]] “mukayese”. Bunlar iş adıdır: savunma, koruma, karşılaştırma. Okunuşu “mü-â-a-a” ya da “mu-â-e-e”.', 'مدافعه محافظه'),
    card('Aynı kök, başka kalıp', '[[محافظه]] “muhafaza” ile “hafız”, “mahfuz” aynı üç harften gelir: h, f, z. Kökü tanıyınca anlamı da yaklaşık çıkar.', 'محافظه'),
  ], quiz: [ask('[[مدافعه]] nasıl okunur?', ['müdafaa', 'medfun', 'müdafi'], 'Mim, ortada elif, sonda he: “mü-â-a-a”.'),
    ask('[[منور]] “münevver” ne demektir?', ['Aydın', 'Karanlık', 'Aydınlatma'], 'Nur ile aynı kökten: aydınlanmış, aydın.')] },

  { id: 'te-ile', title: 'Te ile başlayan iş adları', letters: [], meanings: true, pick: { words: ['teşkil', 'takdir', 'teşvik', 'tanzim', 'tasvir', 'tetkîk', 'tebrik', 'tebessüm', 'teessür', 'tefekkür', 'tezahür', 'tesadüf'] }, cards: [
    card('Te- ve sondan bir önce ye', '[[تشكيل]] “teşkil”, [[تقدير]] “takdir”, [[تنظيم]] “tanzim”. Hepsi iş adıdır: kurma, değer biçme, düzenleme. Okunuşu “te-i-” ya da “ta-i-”.', 'تشكيل تقدير'),
    card('Ye yoksa: “te-e-ü-”', '[[تبسم]] “tebessüm”, [[تفكر]] “tefekkür”. Ortadaki ünsüz iki kez söylenir, bir kez yazılır.', 'تبسم تفكر'),
    card('Ortada elif varsa: “te-â-ü-”', '[[تصادف]] “tesadüf”, [[تظاهر]] “tezahür”. Üç kalıbı ayıran şey ortadaki harftir: ye, hiç ya da elif.', 'تصادف تظاهر'),
  ], quiz: [ask('[[تفكر]] nasıl okunur?', ['tefekkür', 'tekfir', 'efkâr'], 'Ne ye ne elif var: “te-e-ü-”.'),
    ask('[[تنظيم]] nasıl okunur?', ['tanzim', 'tenezzüm', 'nizam'], 'Sondan bir önce ye var: “ta-i-”.')] },

  { id: 'elif-ile', title: 'Elif ile başlayan iş adları', letters: [], meanings: true, pick: { words: ['isbat', 'ikmâl', 'ihlal', 'ihtimal', 'iştigal', 'iktidar', 'inkılap', 'inkırâz', 'istiklal', 'istikbal', 'istihsal', 'istirham'] }, cards: [
    card('İki elif, “i-â-”', 'Başta elif, sondan bir önce yine elif: [[اثبات]] “ispat”, [[اكمال]] “ikmal”. Baştaki elif i, sondaki elif a okunur.', 'اثبات اكمال'),
    card('İkinci harfe bak', 'Araya [[ت]] girerse “i-ti-â-”: [[احتمال]] “ihtimal”. Baştan [[ان]] ile başlarsa “in-i-â-”: [[انقلاب]] “inkılap”.', 'احتمال انقلاب'),
    card('Baştaki “isti-”', '[[است]] ile başlayan kelimeyi “isti-â-” diye oku. [[استقلال]] “istiklal”: bağımsızlık. [[استقبال]] “istikbal”: gelecek. Aralarında tek harf fark var, metinde ikisi de sık geçer.', 'استقلال استقبال'),
  ], quiz: [ask('[[استقبال]] hangisidir?', ['istikbal', 'istiklal', 'istical'], '[[ب]] varsa istikbal, yani gelecek; [[ل]] varsa istiklal, yani bağımsızlık.'),
    ask('[[انقلاب]] nasıl okunur?', ['inkılap', 'ankebut', 'ikbal'], 'Başta [[ان]], sondan bir önce elif: “in-ı-â-”.')] },

  { id: 'farsca-ekler', title: 'Farsça ekler', letters: [], meanings: true, pick: { words: ['natamam', 'namüsait', 'namütenahi', 'haberdâr', 'kıymetdar', 'mahsuldar', 'pederâne', 'mütefekkirane', 'hayrhâhâne', 'cüretkârane'] }, cards: [
    card('Olumsuz yapanlar: na- ve bi-', '[[نا]] ve [[بى]] öne gelir, “değil” ya da “-sız” anlamı verir. [[ناتمام]] “natamam”: tamamlanmamış. [[بى حركت]] “bî-hareket”: hareketsiz.', 'ناتمام'),
    card('Sahip olanlar: -dar', '[[دار]] sona gelir, “sahibi” demektir. [[خبردار]] “haberdar”: haberi olan. [[قيمتدار]] “kıymettar”: değerli.', 'خبردار قيمتدار'),
    card('Nasıl: -ane', 'Sondaki [[انه]] “-ane, -âne” diye okunur, bizdeki “-ca” ekine benzer. [[پدرانه]] “pederane”: babaca. [[متفكرانه]] “mütefekkirane”: düşünceli biçimde.', 'پدرانه متفكرانه'),
  ], quiz: [ask('[[ناتمام]] “natamam” ne demektir?', ['Tamamlanmamış', 'Çok tamam', 'Tamamlayan'], 'Baştaki na- olumsuz yapar.'),
    ask('[[پدرانه]] “pederane” ne demektir?', ['Babaca', 'Babasız', 'Baba evi'], '-ane eki “gibi, -ca” anlamı verir.')] },

  { id: 'kalip-tamlamalar', title: 'Kalıplaşmış tamlamalar', letters: [], meanings: true, pick: { phrase: true, words: ['nokta-i nazarından', 'efkâr-ı umumiyesini', 'nazar-ı dikkatinden', 'hukuk-ı milliye', 'manzara-i umumiye', 'emr-i vâki', 'murur-ı zaman', 'şayan-ı takdir', 'sanai-i nefiseyi', 'gayr-i meşru', 'sarf-ı mesâi', 'müdâvele-i efkâr'] }, cards: [
    card('Tek kelime gibi öğren', 'Bazı tamlamalar o kadar sık kullanılır ki parçalarını düşünmeye gerek kalmaz. [[افكار عموميه]] “efkâr-ı umumiye”: kamuoyu. [[امر واقع]] “emr-i vaki”: oldubitti.', 'امر واقع'),
    card('“Gayr-i” ve “şayan-ı”', '[[غير]] “-olmayan” demektir: [[غير مشروع]] “gayrimeşru”. [[شايان]] “değer” demektir: [[شايان تقدير]] “şayan-ı takdir”, beğenilmeye değer.', 'غير مشروع'),
    card('Türkçe ekler sona gelir', 'Tamlamanın bütününe Türkçe ek de eklenir: [[نقطه نظرندن]] “nokta-i nazarından”, bakış açısından. Önce eki ayır, sonra tamlamayı oku.', 'نقطه نظرندن'),
  ], quiz: [ask('[[امر واقع]] “emr-i vaki” ne demektir?', ['Oldubitti', 'Vakitsiz buyruk', 'Gerçek emir'], 'Emir burada “iş” demektir: olmuş iş, oldubitti.'),
    ask('“Şayan-ı dikkat” ne demek olabilir?', ['Dikkate değer', 'Dikkatsiz', 'Dikkat eden'], 'Şayan “değer, layık” demektir.')] },
]
