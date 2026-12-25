// The topics. Example words are NOT listed here: scripts/build-data.mjs picks them from the corpus.
// `pick` narrows the choice for rule lessons (regular expressions on the Latin and the Arabic form).
// In texts, [[...]] marks Arabic script.

const card = (title, body, show) => ({ title, body, ...(show ? { show } : {}) })
const ask = (q, options, why) => ({ q, options, answer: 0, why }) // the first option is the right one; the app shuffles

export const LESSONS = [
  { id: 'ekler-1', title: 'Ekler: çoğul ve hâl', pick: { latin: '(l[ae]r|l[ae]r[ıi]|[dt][ae]|[dt][ae]n|[ıiuü]n)$', notPos: 'VERB', min: 3, minLatin: 4, suffixed: true }, cards: [
    card('Ekler tek kalıpla yazılır', 'Biz “-lar” ve “-ler” diye ayırırız, Osmanlıca ikisini de [[لر]] yazar. Ekin sesi kelimeye uyar, yazısı değişmez.', 'اونلر بونلر'),
    card('Bulunma ve ayrılma', '“-da, -de” hep [[ده]], “-dan, -den” hep [[دن]] yazılır. “-ta, -tan” diye okunsa da harf dal kalır.', 'يرده بوندن'),
    card('İlgi eki', '“-ın, -in, -un, -ün, -nın, -nin” sağır kefle biter: [[ك]] ya da [[نك]].', 'بونلرك'),
  ], quiz: [ask('“-larda” ekinin yazılışı hangisi?', ['لرده', 'لاردا', 'لردن'], '[[لر]] ve [[ده]] kalıpları arka arkaya gelir.')] },

  { id: 'ekler-2', title: 'Ekler: fiiller', pick: { latin: '([dt][ıiuü]|m[ıiuü]ş|[ıiuü]yor|s[ae]|[dt][ıiuü]m|[dt][ıiuü]l[ae]r)$', pos: 'VERB', min: 4, minLatin: 5 }, cards: [
    card('Geçmiş zaman', '“-dı, -di, -du, -dü, -tı…” hep [[دى]] yazılır: [[كلدى]] “geldi”, [[ايتدى]] “etti”. “-dım” ise [[دم]].', 'كلدى ايتدى'),
    card('-miş ve -yor', '“-mış, -miş, -muş, -müş” hep [[مش]], “-yor” [[يور]]: [[اولمش]] “olmuş”, [[ايدييور]] “ediyor”.', 'اولمش ايدييور'),
    card('Şart', '“-sa, -se” [[سه]] yazılır: [[اولسه]] “olsa”.', 'اولسه'),
  ], quiz: [ask('[[كلمش]] nasıl okunur?', ['gelmiş', 'kelimiz', 'gelme'], '[[كل]] gel, [[مش]] -miş.')] },

  { id: 'ekler-3', title: 'Ekler: bağlayan ekler', pick: { latin: '([ae]r[ae]k|[ıiuü]p|[ae]c[ae]k|[dt][ıiuü]ğ[ıiuü]|[dt][ıiuü]r|m[ae][kğ])$', min: 4, minLatin: 5, suffixed: true }, cards: [
    card('-arak ve -acak', '“-arak” [[ه‌رق]], “-erek” [[ه‌رك]], “-acak” [[ه‌جق]], “-ecek” [[ه‌جك]] yazılır: [[ايده‌جك]] “edecek”. Aradaki [[ه]] sonrakine bağlanmaz.', 'اوله‌رق ايده‌جك'),
    card('-ıp', '“-ıp, -ip, -up, -üp” hep [[وب]] yazılır: [[دوروب]] “durup”.', 'دوروب'),
    card('-dır', '“-dır, -dir, -tır…” kısaca [[در]]: [[بودر]] “budur”, [[يوقدر]] “yoktur”.', 'بودر يوقدر'),
  ], quiz: [ask('Sonu [[ه‌رك]] ile biten bir fiili nasıl okursun?', ['-erek', '-ecek', '-erler'], '[[ه‌رك]] -erek, [[ه‌جك]] -ecek.')] },

  { id: 'izafet', title: 'İzafet: “-i” ile bağlanan kelimeler', pick: { phrase: true }, cards: [
    card('Ters sıralı tamlama', 'Farsça tamlamada önce asıl kelime, sonra niteleyen gelir. “Edebiyat-ı hazıra”: şimdiki edebiyat. Sondan başa çevir.', 'ادبيات حاضرة'),
    card('-ı ve -i çoğunlukla yazılmaz', 'Aradaki -ı ya da -i okunur ama harfi yoktur. Yan yana duran iki eski kelime görünce izafet olabileceğini düşün.', 'ادبيات'),
    card('Bazen işareti vardır', 'Ünlüyle biten kelimede küçük bir hemze ya da ye görülebilir: “-i, -yi”.'),
  ], quiz: [ask('“Lisan-ı Osmanî” ne demektir?', ['Osmanlı dili', 'Dilin Osmanlısı', 'Osmanlı lisesi'], 'Lisan dil, Osmanî Osmanlıya ait: Osmanlı dili.')] },

  { id: 'arapca-kelimeler', title: 'Arapça kökenli kelimeler', pick: { arabic: '[عحضظثذ]', min: 3, max: 6 }, cards: [
    card('Yalnız uzun ünlü yazılır', 'Arapça kelimeler kendi yazımını korur; kısa ünlüler yazılmaz. [[ملت]] “millet”, [[خدمت]] “hizmet”, [[حقوق]] “hukuk”.', 'ملت خدمت'),
    card('Akraba kelimeler', 'Aynı üç kök harfi akraba kelimelerde döner: [[نظر]] “nazar” ile [[منظره]] “manzara” gibi. Kökü görmek okumayı hızlandırır.', 'نظر منظره'),
    card('İkiz harf bir kez yazılır', '“Millet” iki l ile söylenir, bir [[ل]] ile yazılır.', 'ملت'),
  ], quiz: [ask('[[ملت]] kelimesinde kaç l yazılıdır?', ['Bir', 'İki', 'Hiç'], 'İkizleşen harf bir kez yazılır.')] },

  { id: 'metne-gecis', title: 'Metne geçiş', pick: { min: 2, minCount: 8 }, cards: [
    card('Rakamlar soldan sağa', 'Sayılar yazının içinde soldan sağa okunur: [[١٩٠٨]] 1908. [[٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩]]', '١٢٣٤٥٦٧٨٩٠'),
    card('Noktalama', 'Virgül [[،]] ve soru işareti [[؟]] ters döner. Eski baskılarda noktalama seyrektir.', '، ؟'),
    card('Kelimeyi bütün gör', 'En sık kelimeleri harf harf değil, bir bakışta tanımaya çalış. Buradaki kelimeler metinlerin en sıkları.', 'بر و بو ايله'),
  ], quiz: [ask('[[١٩٠٨]] hangi yıldır?', ['1908', '8091', '1809'], 'Rakamlar soldan sağa okunur.')] },

  // Recognising Arabic and Persian words by their pattern. `words` are hand-picked corpus words (their Latin form);
  // `meanings` also asks what they mean.
  { id: 'eski-cogullar', title: 'Eski çoğullar', meanings: true, pick: { words: ["ma'lumât", 'teşkilât', 'zevât', 'harekât', 'teşrihat', 'teferruât', 'efkâr', 'esbâb', 'ahkâm', 'ahval', 'enzâr', 'ahlaf'] }, cards: [
    card('Sondaki “-at”', 'Arapça kelimelerde [[ات]] “-at” çoğul ekidir, bizim “-lar” gibi. [[معلومات]] “malumat”: bilgiler. [[تشكيلات]] “teşkilat”: kurulan şeyler, örgüt. Her -at çoğul değildir: hayat, hakikat.', 'معلومات تشكيلات'),
    card('İçeriden değişen çoğul', 'Bazı çoğullar ek almaz, kelimenin içi değişir. Fikir [[افكار]] “efkâr” olur, sebep [[اسباب]] “esbap” olur. Baştaki ve sondan bir önceki elif ipucudur.', 'افكار اسباب'),
    card('Aynı kalıbı ara', '[[احوال]] “ahval”: hâller. [[احكام]] “ahkâm”: hükümler. Kalıbı görünce “e-â” ya da “a-â” diye okumayı dene.', 'احوال احكام'),
  ], quiz: [ask('[[افكار]] “efkâr” ne demektir?', ['Düşünceler', 'Düşünmek', 'Düşünen kişi'], 'Fikir kelimesinin çoğuludur.'),
    ask('[[معلومات]] sonundaki [[ات]] ne bildirir?', ['Çoğul', 'Geçmiş zaman', 'Yer'], 'Malum bilinen, malumat bilinen şeyler: bilgiler.')] },

  { id: 'yapan-yapilan', title: 'Yapan ve yapılan', meanings: true, pick: { words: ['hâkim', 'hâdim', 'sâkıt', 'vazıh', 'kabil', 'mahrum', 'meşgul', 'malum', 'meçhul', 'mebzûl', 'metruk', 'mağlûp'] }, cards: [
    card('Yapan: ilk harften sonra elif', 'Üç kök harfin birincisinden sonra elif gelirse çoğu zaman işi yapan kişidir: [[خادم]] “hadim”, hizmet eden. [[حاكم]] “hâkim”, hükmeden. Okunuşu “-â-i-”.', 'خادم حاكم'),
    card('Yapılan: başta mim, sonda vav', '[[م]] ile başlayıp sondan bir önce [[و]] taşıyan kelime, işten etkilenendir: [[مغلوب]] “mağlup”, yenilmiş. [[مجهول]] “meçhul”, bilinmeyen. Okunuşu “me-û-” ya da “ma-û-”.', 'مغلوب مجهول'),
    card('Bildiklerin çok', 'Mektup, meşhur, mahkûm, memnun: hepsi bu kalıptandır. [[مشهور]] görünce harf harf değil, kalıpla oku.', 'مشهور ممنون'),
  ], quiz: [ask('[[مغلوب]] nasıl okunur?', ['mağlup', 'mugalip', 'galip'], 'Başta mim, sondan bir önce vav: “ma-u-” kalıbı.'),
    ask('[[مجهول]] “meçhul” ne demektir?', ['Bilinmeyen', 'Bilen', 'Bildiren'], 'Bu kalıp işten etkileneni anlatır.')] },

  { id: 'mim-ile', title: 'Mim ile başlayanlar', meanings: true, pick: { words: ['müfid', 'mübhem', 'müessir', 'münevver', 'mukaddes', 'muhterem', 'muktedir', 'mümtaz', 'muhtaç', 'müdafaa', 'muhafaza', 'mukayese'] }, cards: [
    card('Baştaki mim çoğunlukla “mü-” ya da “mu-”', 'Bu kelimeler çoğunlukla bir işi yapanı ya da bir özelliği taşıyanı anlatır: [[مؤثر]] “müessir”, etkileyen. [[منور]] “münevver”, aydın.', 'مؤثر منور'),
    card('Mim, elif ve sonda he', '[[مدافعه]] “müdafaa”, [[محافظه]] “muhafaza”, [[مقايسه]] “mukayese”. Bunlar iş adıdır: savunma, koruma, karşılaştırma. Okunuşu “mü-â-a-a” ya da “mu-â-e-e”.', 'مدافعه محافظه'),
    card('Aynı kök, başka kalıp', '[[محافظه]] “muhafaza” ile “hafız”, “mahfuz” aynı üç harften gelir: h, f, z. Kökü tanıyınca anlamı da yaklaşık çıkar.', 'محافظه'),
  ], quiz: [ask('[[مدافعه]] nasıl okunur?', ['müdafaa', 'medfun', 'müdafi'], 'Mim, ortada elif, sonda he: “mü-â-a-a”.'),
    ask('[[منور]] “münevver” ne demektir?', ['Aydın', 'Karanlık', 'Aydınlatma'], 'Nur ile aynı kökten: aydınlanmış, aydın.')] },

  { id: 'te-ile', title: 'Te ile başlayan iş adları', meanings: true, pick: { words: ['teşkil', 'takdir', 'teşvik', 'tanzim', 'tasvir', 'tetkîk', 'tebrik', 'tebessüm', 'teessür', 'tefekkür', 'tezahür', 'tesadüf'] }, cards: [
    card('Te- ve sondan bir önce ye', '[[تشكيل]] “teşkil”, [[تقدير]] “takdir”, [[تنظيم]] “tanzim”. Hepsi iş adıdır: kurma, değer biçme, düzenleme. Okunuşu “te-i-” ya da “ta-i-”.', 'تشكيل تقدير'),
    card('Ye yoksa: “te-e-ü-”', '[[تبسم]] “tebessüm”, [[تفكر]] “tefekkür”. Ortadaki ünsüz iki kez söylenir, bir kez yazılır.', 'تبسم تفكر'),
    card('Ortada elif varsa: “te-â-ü-”', '[[تصادف]] “tesadüf”, [[تظاهر]] “tezahür”. Üç kalıbı ayıran şey ortadaki harftir: ye, hiç ya da elif.', 'تصادف تظاهر'),
  ], quiz: [ask('[[تفكر]] nasıl okunur?', ['tefekkür', 'tekfir', 'efkâr'], 'Ne ye ne elif var: “te-e-ü-”.'),
    ask('[[تنظيم]] nasıl okunur?', ['tanzim', 'tenezzüm', 'nizam'], 'Sondan bir önce ye var: “ta-i-”.')] },

  { id: 'elif-ile', title: 'Elif ile başlayan iş adları', meanings: true, pick: { words: ['isbat', 'ikmâl', 'ihlal', 'ihtimal', 'iştigal', 'iktidar', 'inkılap', 'inkırâz', 'istiklal', 'istikbal', 'istihsal', 'istirham'] }, cards: [
    card('İki elif, “i-â-”', 'Başta elif, sondan bir önce yine elif: [[اثبات]] “ispat”, [[اكمال]] “ikmal”. Baştaki elif i, sondaki elif a okunur.', 'اثبات اكمال'),
    card('İkinci harfe bak', 'Araya [[ت]] girerse “i-ti-â-”: [[احتمال]] “ihtimal”. Baştan [[ان]] ile başlarsa “in-i-â-”: [[انقلاب]] “inkılap”.', 'احتمال انقلاب'),
    card('Baştaki “isti-”', '[[است]] ile başlayan kelimeyi “isti-â-” diye oku. [[استقلال]] “istiklal”: bağımsızlık. [[استقبال]] “istikbal”: gelecek. Aralarında tek harf fark var, metinde ikisi de sık geçer.', 'استقلال استقبال'),
  ], quiz: [ask('[[استقبال]] hangisidir?', ['istikbal', 'istiklal', 'istical'], '[[ب]] varsa istikbal, yani gelecek; [[ل]] varsa istiklal, yani bağımsızlık.'),
    ask('[[انقلاب]] nasıl okunur?', ['inkılap', 'ankebut', 'ikbal'], 'Başta [[ان]], sondan bir önce elif: “in-ı-â-”.')] },

  { id: 'farsca-ekler', title: 'Farsça ekler', meanings: true, pick: { words: ['natamam', 'namüsait', 'namütenahi', 'haberdâr', 'kıymetdar', 'mahsuldar', 'pederâne', 'mütefekkirane', 'hayrhâhâne', 'cüretkârane'] }, cards: [
    card('Olumsuz yapanlar: na- ve bi-', '[[نا]] ve [[بى]] öne gelir, “değil” ya da “-sız” anlamı verir. [[ناتمام]] “natamam”: tamamlanmamış. [[بى حركت]] “bî-hareket”: hareketsiz.', 'ناتمام'),
    card('Sahip olanlar: -dar', '[[دار]] sona gelir, “sahibi” demektir. [[خبردار]] “haberdar”: haberi olan. [[قيمتدار]] “kıymettar”: değerli.', 'خبردار قيمتدار'),
    card('Nasıl: -ane', 'Sondaki [[انه]] “-ane, -âne” diye okunur, bizdeki “-ca” ekine benzer. [[پدرانه]] “pederane”: babaca. [[متفكرانه]] “mütefekkirane”: düşünceli biçimde.', 'پدرانه متفكرانه'),
  ], quiz: [ask('[[ناتمام]] “natamam” ne demektir?', ['Tamamlanmamış', 'Çok tamam', 'Tamamlayan'], 'Baştaki na- olumsuz yapar.'),
    ask('[[پدرانه]] “pederane” ne demektir?', ['Babaca', 'Babasız', 'Baba evi'], '-ane eki “gibi, -ca” anlamı verir.')] },

  { id: 'kalip-tamlamalar', title: 'Kalıplaşmış tamlamalar', meanings: true, pick: { phrase: true, words: ['nokta-i nazarından', 'efkâr-ı umumiyesini', 'nazar-ı dikkatinden', 'hukuk-ı milliye', 'manzara-i umumiye', 'emr-i vâki', 'murur-ı zaman', 'şayan-ı takdir', 'sanai-i nefiseyi', 'gayr-i meşru', 'sarf-ı mesâi', 'müdâvele-i efkâr'] }, cards: [
    card('Tek kelime gibi öğren', 'Bazı tamlamalar o kadar sık kullanılır ki parçalarını düşünmeye gerek kalmaz. [[افكار عموميه]] “efkâr-ı umumiye”: kamuoyu. [[امر واقع]] “emr-i vaki”: oldubitti.', 'امر واقع'),
    card('“Gayr-i” ve “şayan-ı”', '[[غير]] “-olmayan” demektir: [[غير مشروع]] “gayrimeşru”. [[شايان]] “değer” demektir: [[شايان تقدير]] “şayan-ı takdir”, beğenilmeye değer.', 'غير مشروع'),
    card('Türkçe ekler sona gelir', 'Tamlamanın bütününe Türkçe ek de eklenir: [[نقطه نظرندن]] “nokta-i nazarından”, bakış açısından. Önce eki ayır, sonra tamlamayı oku.', 'نقطه نظرندن'),
  ], quiz: [ask('[[امر واقع]] “emr-i vaki” ne demektir?', ['Oldubitti', 'Vakitsiz buyruk', 'Gerçek emir'], 'Emir burada “iş” demektir: olmuş iş, oldubitti.'),
    ask('“Şayan-ı dikkat” ne demek olabilir?', ['Dikkate değer', 'Dikkatsiz', 'Dikkat eden'], 'Şayan “değer, layık” demektir.')] },
]
