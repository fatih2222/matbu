// The reference guide: topics as plain data, the number practice and the calendar converter. No DOM.
// In texts [[...]] is Arabic script. rows: { a: spelling, r: reading, ex: [[arabic, latin, sense?]], note }. `words` topics list whole words.
import { quizExercise, shuffle } from './exercises.js'

export const TOPICS = [
  { id: 'ekler', title: 'Ekler', about: 'Türkçe eklerin tek kalıplı yazılışı', parts: [
    { p: 'Osmanlıcada ekler kalıplaşmıştır: okunuş kelimeye uyar, yazı çoğu zaman değişmez. Uzun bir kelimede önce sondaki eki tanı, sonra kökü oku.' },
    { h: 'İsimlere gelenler', rows: [
      { a: 'لر', r: '-lar, -ler', ex: [['اونلر', 'onlar'], ['ساعتلر', 'saatler']], note: 'Çoğul' },
      { a: 'ده', r: '-da, -de, -ta, -te', ex: [['يرده', 'yerde']], note: 'Ayrı yazılınca “de, da” bağlacı da olabilir' },
      { a: 'دن', r: '-dan, -den, -tan, -ten', ex: [['بوندن', 'bundan'], ['كونشدن', 'güneşten']] },
      { a: 'ه', r: '-a, -e', ex: [['ادبياته', 'edebiyata']], note: 'Ünlüden sonra [[يه]]: -ya, -ye' },
      { a: 'ى', r: '-ı, -i, -u, -ü', ex: [['زمانى', 'zamanı'], ['رنكى', 'rengi']], note: 'Hem “zamanı (gördü)” hem “(onun) zamanı” olabilir' },
      { a: 'سى', r: '-sı, -si, -su, -sü', ex: [['كيجه‌سى', 'gecesi']], note: 'Ünlüden sonra “onun” anlamı' },
      { a: 'ك', r: '-ın, -in, -un, -ün', ex: [['بونلرك', 'bunların']], note: 'Sağır kef, n okunur. Ünlüden sonra [[نك]] yazılır' },
      { a: 'م', r: '-ım, -im, -um, -üm', ex: [['جانم', 'canım'], ['افندم', 'efendim']], note: '“Benim” anlamı' },
      { a: 'مز', r: '-ımız, -imiz', ex: [['خانملرمز', 'hanımlarımız']], note: '“Bizim” anlamı' },
      { a: 'لرى', r: '-ları, -leri', ex: [['كوزلرى', 'gözleri']] },
      { a: 'له', r: '-la, -le', ex: [['شدتله', 'şiddetle']], note: '“İle” kelimesinin eki' },
      { a: 'لى', r: '-lı, -li, -lu, -lü', ex: [['طاتلى', 'tatlı']] },
      { a: 'سز', r: '-sız, -siz, -suz, -süz', ex: [['رنكسز', 'renksiz']] },
      { a: 'لق، لك', r: '-lık, -lik, -luk, -lük', ex: [['پارلاقلق', 'parlaklık'], ['شمديلك', 'şimdilik']], note: 'Kalın kelimede kaf, ince kelimede kef' },
      { a: 'جى', r: '-cı, -ci, -çı, -çi', ex: [['خدمتجى', 'hizmetçi']] },
      { a: 'نجى', r: '-ıncı, -inci', ex: [['برنجى', 'birinci'], ['يدنجى', 'yedinci']], note: 'Sıra sayıları' },
      { a: 'جه', r: '-ca, -ce, -ça, -çe', ex: [['بنجه', 'bence']] },
    ] },
    { h: 'Fiillere gelenler', rows: [
      { a: 'مق، مك', r: '-mak, -mek', ex: [['اكلامق', 'anlamak'], ['كورمك', 'görmek']], note: 'Kalın kelimede kaf, ince kelimede kef' },
      { a: 'دى', r: '-dı, -di, -du, -dü, -tı, -ti…', ex: [['كلدى', 'geldi'], ['ايتدى', 'etti']] },
      { a: 'مش', r: '-mış, -miş, -muş, -müş', ex: [['اولمش', 'olmuş']] },
      { a: 'يور', r: '-yor', ex: [['ايدييور', 'ediyor']] },
      { a: 'ر', r: '-ar, -er, -ır, -ir…', ex: [['ايدر', 'eder']] },
      { a: 'ه‌جق، ه‌جك', r: '-acak, -ecek', ex: [['اوله‌جق', 'olacak'], ['ايده‌جك', 'edecek']] },
      { a: 'سه', r: '-sa, -se', ex: [['اولسه', 'olsa']] },
      { a: 'ان، ن', r: '-an, -en', ex: [['اولان', 'olan'], ['ياشايان', 'yaşayan'], ['ايدن', 'eden'], ['كلن', 'gelen']], note: 'Kalın kelimede çoğunlukla elifle, ince kelimede yalnız nun' },
      { a: 'ديغى، ديكى', r: '-dığı, -diği, -duğu, -düğü', ex: [['اولديغى', 'olduğu'], ['سوديكى', 'sevdiği']], note: 'Kalın kelimede gayın, ince kelimede kef' },
      { a: 'وب', r: '-ıp, -ip, -up, -üp', ex: [['چيقوب', 'çıkıp'], ['دوروب', 'durup']] },
      { a: 'ه‌رق، ه‌رك', r: '-arak, -erek', ex: [['اوله‌رق', 'olarak'], ['ايده‌رك', 'ederek']] },
      { a: 'نجه', r: '-ınca, -ince', ex: [['كلنجه', 'gelince']] },
      { a: 'كن', r: '-ken', ex: [['اولوركن', 'olurken']] },
      { a: 'در', r: '-dır, -dir, -dur, -tır…', ex: [['يوقدر', 'yoktur'], ['دكلدر', 'değildir']] },
      { a: 'مى', r: 'mı, mi, mu, mü', ex: [['ميدر', 'midir']], note: 'Soru' },
    ] },
  ] },
  { id: 'izafet', title: 'İzafet', about: 'Araya giren, çoğu zaman yazılmayan “-i”', parts: [
    { p: 'Farsça tamlamada önce asıl kelime, sonra onu niteleyen gelir. Aradaki -ı ya da -i okunur ama çoğu zaman yazılmaz. Anlamı sondan başa çevir.', ex: [['حقوق مليه', 'hukuk-ı milliye', 'millî haklar'], ['امر واقع', 'emr-i vâki', 'oldubitti'], ['نسل جديد', 'Nesl-i Cedid', 'yeni nesil']] },
    { h: 'İlk kelime he ile biterse', p: 'Araya küçük bir hemze konabilir. Basımda konmamış da olabilir; ikisi de “-i” okunur.', ex: [['نقطهٔ نظرندن', 'nokta-i nazarından', 'bakış açısından'], ['چهره آتى', 'çehre-i âtî', 'geleceğin yüzü']] },
    { h: 'İlk kelime elifle biterse', p: 'Bir [[ى]] eklenir, “-yı, -yi” okunur.', ex: [['اداى كين', 'edâ-yı kîn', 'kin dolu tavır']] },
    { h: 'Türkçe ek en sona gelir', p: 'Ek yalnız ikinci kelimeye değil, tamlamanın bütününe aittir.', ex: [['ولايات شرقيه‌نك', 'vilâyât-ı şarkiyenin', 'doğu illerinin']] },
    { h: 'Metinde nasıl çözülür?', list: ['Sondaki Türkçe eki ayır.', 'Yan yana iki eski kelime kaldıysa arasına -ı ya da -i koyup oku.', 'İkinci kelimeyi önce söyleyerek bugünkü Türkçeye çevir.'] },
  ] },
  { id: 'arapca', title: 'Arapça kalıplar', about: 'Harflerin dizilişinden okunuşu çıkarma', parts: [
    { p: 'Arapça kökenli kelimelerin çoğu üç kök harften kurulur. Kısa ünlüler yazılmaz, ama kelimenin kalıbı okunuşu ele verir. Bunlar kesin kural değil, iyi birer ipucudur.' },
    { h: 'Çoğullar', rows: [
      { a: 'ات', r: 'sonda “-at”', ex: [['معلومات', "ma'lumât", 'bilgiler']], note: 'Her -at çoğul değildir: hayat, hakikat' },
      { a: 'ا · · ا ·', r: '“e-â-” ya da “a-â-”', ex: [['افكار', 'efkâr', 'fikirler'], ['احوال', 'ahval', 'hâller']] },
    ] },
    { h: 'Yapan ve yapılan', rows: [
      { a: '· ا · ·', r: '“-â-i-”: yapan', ex: [['خادم', 'hâdim', 'hizmet eden'], ['حاكم', 'hâkim', 'hükmeden']] },
      { a: 'م · · و ·', r: '“me-û-”: yapılan', ex: [['مغلوب', 'mağlûp', 'yenilmiş'], ['مجهول', 'meçhul', 'bilinmeyen']] },
      { a: 'م · · ·', r: '“mü-” ya da “mu-”', ex: [['منور', 'münevver', 'aydın'], ['مؤثر', 'müessir', 'etkili']] },
    ] },
    { h: 'İş adları', rows: [
      { a: 'م · ا · · ه', r: '“mü-â-a-a”', ex: [['مدافعه', 'müdafaa', 'savunma'], ['محافظه', 'muhafaza', 'koruma']] },
      { a: 'ت · · ى ·', r: '“te-i-” ya da “ta-i-”', ex: [['تشكيل', 'teşkil', 'oluşturma'], ['تنظيم', 'tanzim', 'düzenleme']] },
      { a: 'ت · · ·', r: '“te-e-ü-”', ex: [['تبسم', 'tebessüm', 'gülümseme']], note: 'Ortadaki ünsüz iki kez söylenir, bir kez yazılır' },
      { a: 'ت · ا · ·', r: '“te-â-ü-”', ex: [['تصادف', 'tesadüf', 'rastlantı']] },
      { a: 'ا · · ا ·', r: '“i-â-”', ex: [['اكمال', 'ikmâl', 'tamamlama']], note: 'Yazılışı “efkâr” kalıbıyla aynıdır; hangisi olduğunu kelime belirler' },
      { a: 'ا · ت · ا ·', r: '“i-ti-â-”', ex: [['احتمال', 'ihtimal', 'olasılık']] },
      { a: 'ا ن · · ا ·', r: '“in-i-â-”', ex: [['انقلاب', 'inkılap', 'devrim']] },
      { a: 'ا س ت · · ا ·', r: '“isti-â-”', ex: [['استقلال', 'istiklal', 'bağımsızlık']] },
    ] },
    { p: 'Kalıplardaki her nokta bir kök harfin yerini gösterir. Eski kelime kalıpları konularında bunların alıştırmaları var.' },
  ] },
  { id: 'farsca', title: 'Farsça ekler', about: 'Başa ve sona gelen parçalar', parts: [
    { p: 'Farsça ekler kelimenin başına ya da sonuna gelir ve anlamı hep aynı yönde değiştirir.' },
    { h: 'Başa gelenler', rows: [
      { a: 'نا', r: 'na-', ex: [['ناتمام', 'natamam', 'tamamlanmamış'], ['نامساعد', 'namüsait', 'elverişsiz']], note: '“Değil” anlamı' },
      { a: 'بى', r: 'bî-', ex: [['بى تاب', 'bî-tâb', 'bitkin']], note: '“-sız” anlamı' },
    ] },
    { h: 'Sona gelenler', rows: [
      { a: 'دار', r: '-dar', ex: [['خبردار', 'haberdâr', 'haberi olan'], ['قيمتدار', 'kıymetdar', 'değerli']], note: '“Sahibi” anlamı' },
      { a: 'انه', r: '-ane', ex: [['پدرانه', 'pederâne', 'babaca'], ['جرأتكارانه', 'cüretkârane', 'cesurca']], note: '“-ca, gibi” anlamı' },
      { a: 'ناك', r: '-nak', ex: [['دهشتناك', 'dehşetnâk', 'dehşetli']], note: '“-lı, dolu” anlamı' },
      { a: 'كاه', r: '-gâh', ex: [['جلوه كاه', 'cilve-gâh', 'görünme yeri']], note: '“Yer” anlamı; ayrı da yazılabilir' },
    ] },
  ] },
  { id: 'kelimeler', title: 'Küçük kelimeler', about: 'Bütün olarak tanınacak yazılışlar', parts: [
    { p: 'Bu kelimeler her satırda karşına çıkar ve çoğunun yazılışı okunuşundan ayrılır. Harf harf çözmek yerine bir bakışta tanı. Dokununca sözlükteki sayfası açılır.' },
    { h: 'Bağlayanlar', words: [['و', 've'], ['ايله', 'ile'], ['ايچون', 'için'], ['كبى', 'gibi'], ['قدر', 'kadar'], ['كه', 'ki'], ['ده', 'de'], ['فقط', 'fakat'], ['آنجق', 'ancak'], ['لكن', 'lâkin'], ['چونكه', 'çünkü'], ['اكر', 'eğer'], ['ياخود', 'yahut'], ['حتى', 'hattâ']] },
    { h: 'Kişi ve işaret', p: 'Sağır kefe dikkat: “bana” ve “sana” [[ك]] ile yazılır, n okunur.', words: [['بن', 'ben'], ['بكا', 'bana'], ['سكا', 'sana'], ['او', 'o'], ['اوكا', 'ona'], ['اونى', 'onu'], ['اونك', 'onun'], ['بو', 'bu'], ['بونك', 'bunun'], ['شو', 'şu'], ['كندى', 'kendi'], ['كيم', 'kim'], ['نه', 'ne'], ['هانكى', 'hangi']] },
    { h: 'Zaman, miktar, biçim', words: [['بر', 'bir'], ['هر', 'her'], ['هيچ', 'hiç'], ['چوق', 'çok'], ['اك', 'en'], ['دها', 'daha'], ['بوتون', 'bütün'], ['يالكز', 'yalnız'], ['صوكره', 'sonra'], ['اول', 'evvel'], ['شيمدى', 'şimdi'], ['آرتق', 'artık'], ['بويله', 'böyle'], ['اويله', 'öyle'], ['ناصل', 'nasıl'], ['ايشته', 'işte']] },
    { h: 'Yardımcılar', words: [['دكل', 'değil'], ['ايدى', 'idi'], ['ايسه', 'ise'], ['ايكن', 'iken'], ['اولان', 'olan'], ['وار', 'var'], ['يوق', 'yok']] },
  ] },
  { id: 'rakamlar', title: 'Rakamlar', about: 'Sayılar ve yıllar, kısa bir çalışma', digits: true, parts: [
    { h: 'Sayılar soldan sağa okunur', p: 'Yazı sağdan sola gider, ama sayının içindeki rakamlar bugünkü gibi soldan sağa dizilir: [[١٩٠٨]] 1908, [[٢٥]] 25.' },
    { h: 'Karışanlar', p: '[[٢]] iki, [[٣]] üç: üçün bir dişi fazladır. [[٧]] yedi yukarı açılır, [[٨]] sekiz aşağı açılır. [[٠]] sıfır yalnız bir noktadır, [[٥]] beş ise yuvarlaktır; onu bizim sıfırımızla karıştırma.' },
    { h: 'Yıllar', p: 'Kitap ve gazetelerdeki [[١٣٢٤]] gibi bir yıl miladi değildir. Çoğu zaman Rumi ya da Hicri takvimdir. Bugünkü yıla çevirmek için Takvimler sayfasına bak.' },
  ] },
  { id: 'noktalama', title: 'Noktalama', about: 'Ters dönen ve eksik kalan işaretler', parts: [
    { p: 'Satır sağdan sola aktığı için bazı işaretler ters döner. Eski baskılarda noktalama seyrek ve düzensizdir: cümlenin bittiğini çoğu zaman noktadan değil, sondaki fiilden anlarsın.' },
    { rows: [
      { a: '،', r: 'virgül', note: 'Baş aşağı durur' }, { a: '؛', r: 'noktalı virgül', note: 'Virgülü baş aşağıdır' }, { a: '؟', r: 'soru işareti', note: 'Ağzı sağa bakar' },
      { a: '.', r: 'nokta', note: 'Bugünkü gibi. Sıfır rakamıyla karıştırma: sıfır daha yukarıda durur' }, { a: '« »', r: 'tırnak', note: 'Konuşmaları ve adları ayırır' },
    ] },
    { h: 'Kelimenin üstündeki işaretler', p: 'Bunlar çoğu baskıda yazılmaz, görürsen okumana yardım eder.', rows: [
      { a: 'آ', r: 'med', ex: [['آدملر', 'adamlar']], note: 'Elifin a okunduğunu gösterir' },
      { a: 'ء', r: 'hemze', ex: [['مؤثر', 'müessir']], note: 'Hece arasında küçük bir duruş; he üstünde izafet “-i”si' },
      { a: 'اً', r: 'tenvin', ex: [['رغماً', 'rağmen']], note: 'Sonda “-en, -an” okunur' },
    ] },
  ] },
  { id: 'takvim', title: 'Takvimler', about: 'Rumi ve Hicri tarihi bugüne çevirme', converter: true, parts: [
    { h: 'Rumi takvim', p: 'Devlet işlerinde ve gazetelerde kullanıldı. Güneş yılıdır ve yılbaşı 1 Mart’tır. Kabaca 584 eklersin; ocak ve şubat için 585.' },
    { p: '1917’de günler miladi takvime eşitlendi: 15 Şubat 1332’nin ertesi günü 1 Mart 1333 sayıldı. 1334’ten başlayarak yılbaşı da 1 Ocak oldu. Miladi yıla 1926’da geçildi.' },
    { h: 'Hicri takvim', p: 'Ay yılıdır, güneş yılından yaklaşık 11 gün kısadır. Bu yüzden yıl farkı sabit değildir ve bir Hicri yıl genellikle iki miladi yıla yayılır. Buradaki sonuç hesapla bulunur, bir iki gün oynayabilir.' },
    { h: 'Rumi ay adları', rows: [ // spellings: en.wikipedia.org/wiki/Rumi_calendar
      { a: 'مارت', r: 'Mart' }, { a: 'نيسان', r: 'Nisan' }, { a: 'مايس', r: 'Mayıs' }, { a: 'حزيران', r: 'Haziran' }, { a: 'تموز', r: 'Temmuz' }, { a: 'اغستوس', r: 'Ağustos' }, { a: 'ايلول', r: 'Eylül' },
      { a: 'تشرين اول', r: 'Teşrinievvel', note: 'Ekim' }, { a: 'تشرين ثانى', r: 'Teşrinisani', note: 'Kasım' }, { a: 'كانون اول', r: 'Kânunuevvel', note: 'Aralık' }, { a: 'كانون ثانى', r: 'Kânunusani', note: 'Ocak' }, { a: 'شباط', r: 'Şubat' },
    ] },
  ] },
]

export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d])
export const fromArabicDigits = (s) => String(s).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))

const LOOKS = { 0: '5', 1: '9', 2: '3', 3: '2', 4: '3', 5: '0', 6: '2', 7: '8', 8: '7', 9: '1' }
/** Quiz steps: single digits, then numbers, then years. Wrong options differ by a look-alike digit or by the order. */
export function numberSession(rng, max = 10) {
  const int = (a, b) => a + Math.floor(rng() * (b - a + 1)), used = new Set(), out = []
  const wrongs = (n) => {
    const s = String(n), all = new Set()
    if (s.length > 1) { const r = [...s].reverse().join(''); if (r[0] !== '0') all.add(r) }
    ;[...s].forEach((d, i) => { const x = s.slice(0, i) + LOOKS[d] + s.slice(i + 1); if (s.length === 1 || x[0] !== '0') all.add(x) })
    for (let k = 1; all.size < 3; k++) all.add(String(n + k))
    all.delete(s)
    return shuffle([...all], rng).slice(0, 2)
  }
  while (out.length < max) {
    const part = out.length / max, year = part >= 0.7, n = part < 0.3 ? int(0, 9) : part < 0.7 ? int(10, 999) : rng() < 0.5 ? int(1256, 1341) : int(1840, 1928)
    if (used.has(n)) continue
    used.add(n)
    const wrong = wrongs(n)
    if (!year && rng() < 0.35) out.push(quizExercise({ q: `${n} hangisidir?`, options: [n, ...wrong].map((x) => `[[${toArabicDigits(x)}]]`), answer: 0, why: `${n}: [[${toArabicDigits(n)}]]` }, rng))
    else out.push(quizExercise({ q: `[[${toArabicDigits(n)}]] hangi ${year ? 'yıldır' : 'sayıdır'}?`, options: [String(n), ...wrong], answer: 0, why: `[[${toArabicDigits(n)}]]: ${n}. Soldan sağa okunur.` }, rng))
  }
  return out
}

// ---- calendars. Dates are worked out as Julian day numbers.
export const RUMI_MONTHS = ['Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Teşrinievvel', 'Teşrinisani', 'Kânunuevvel', 'Kânunusani', 'Şubat']
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
export const RUMI_YEARS = [1256, 1341], HIJRI_YEARS = [1, 1450]
const julianDay = (y, m, d) => { const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - 32083 }
function gregorian(jdn) {
  const a = jdn + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4), d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153)
  return { year: 100 * b + d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 }
}
const monthDays = (month, leap) => [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
/** month: 0 = Mart ... 11 = Şubat. Returns { year, month, day } (month 1-12), or null when that day did not exist. */
export function rumiDate(year, month, day) {
  if (![year, month, day].every(Number.isInteger) || year < RUMI_YEARS[0] || year > RUMI_YEARS[1] || month < 0 || month > 11 || day < 1) return null
  const m = (month + 2) % 12 + 1
  if (year >= 1333) { // the days are already the present ones
    if (year === 1333 && m < 3) return null // that year ended on 31 December 1917
    const y = year + 584
    return day > monthDays(m, y % 4 === 0) ? null : { year: y, month: m, day } // 1917-1925: no century year
  }
  if (year === 1332 && m === 2 && day > 15) return null
  const y = year + (m < 3 ? 585 : 584)
  return day > monthDays(m, y % 4 === 0) ? null : gregorian(julianDay(y, m, day))
}
export const dateText = (d) => `${d.day} ${MONTHS[d.month - 1]} ${d.year}`
const span = (a, b) => ({ from: a, to: b, text: a.year === b.year ? String(a.year) : `${a.year}-${b.year}` })
/** First and last present-day date of a Rumi year. */
export function rumiYear(year) {
  if (!Number.isInteger(year) || year < RUMI_YEARS[0] || year > RUMI_YEARS[1]) return null
  if (year >= 1334) return span({ year: year + 584, month: 1, day: 1 }, { year: year + 584, month: 12, day: 31 })
  return span(rumiDate(year, 0, 1), year === 1333 ? rumiDate(1333, 9, 31) : year === 1332 ? rumiDate(1332, 11, 15) : rumiDate(year, 11, 29) || rumiDate(year, 11, 28))
}
const hijriStart = (y) => Math.floor((11 * y + 3) / 30) + 354 * y + 30 + 1 + 1948440 - 385
/** Calculated (tabular) Hijri year; the real one could start a day or two earlier or later. */
export const hijriYear = (year) => !Number.isInteger(year) || year < HIJRI_YEARS[0] || year > HIJRI_YEARS[1] ? null : span(gregorian(hijriStart(year)), gregorian(hijriStart(year + 1) - 1))
