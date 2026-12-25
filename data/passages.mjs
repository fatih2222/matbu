// Reading passages: runs of corpus sentences with an introduction and questions (written by AI, labelled in the app).
// ids: 'ay_ah:7-12' or several runs; a jump between two sentences is shown as a gap. The first option is the right one; the app shuffles.
const ask = (q, options, why) => ({ q, options, answer: 0, why })
const from = {
  story: 'Bir lokanta hikâyesinden', moon: 'Bir mehtap hikâyesinden', hut: 'Bir kulübe hikâyesinden', ay: 'Ahmet Haşim, “Ay”', saat: 'Ahmet Haşim, “Müslüman Saati”',
  hitabe: 'Mustafa Kemal Atatürk, Gençliğe Hitabe', nutuk: 'Mustafa Kemal Atatürk, Nutuk',
}
export const PASSAGES = [
  { id: 'ay-dogarken', title: 'Ay doğarken', from: from.ay, ids: ['ay_ah:7-12'], intro: 'Güneşli ve yorucu bir günün sonunda hava kararır. İki arkadaş kırda oturmaktadır.', quiz: [
    ask('Karanlık basınca ne olur?', ['Birbirlerini göremez, yalnız seslerini duyarlar', 'Korkup eve dönerler', 'Uykuya dalarlar'], 'Yüzlerini görmüyor, “yalnız seslerimizi duyuyorduk” diyor.'),
    ask('Arkalarındaki hışırtıdan sonra ne görürler?', ['Ağaçların arkasından yükselen kırmızı bir ay', 'Koşan bir köpek', 'Denizde bir gemi'], 'İki büyük fıstık ağacının arkasından “kırmızı bir ay” yükselir.')] },
  { id: 'gunes-ve-hayal', title: 'Güneş ve hayal', from: from.ay, ids: ['ay_ah:1-5'], intro: 'Yazar, güneşli bir gezintinin neden hoşuna gitmediğini anlatır.', quiz: [
    ask('Güneş neden hayal kurdurmaz?', ['Her şeyi çok açık gösterdiği için', 'Çok erken battığı için', 'Bulutların arkasında kaldığı için'], 'Güneş her şeyi “vazıh ve berrak”, yani açık ve net gösterir.'),
    ask('Yazar güneşi neye benzetir?', ['Doğru ama acı söyleyen bir arkadaşa', 'Yaşlı bir öğretmene', 'Susan bir çocuğa'], '“Doğru fakat acı şeyler söyleyen bir arkadaştır.”')] },
  { id: 'birinci-vazife', title: 'Birinci vazife', from: from.hitabe, ids: ['gen_mk:1-5'], intro: 'Çok iyi bildiğin bir metin. Ezberin sana yol göstersin, ama kelimelere tek tek bak.', quiz: [
    ask('“İstiklal” ne demektir?', ['Bağımsızlık', 'Gelecek', 'Görev'], 'İstiklal bağımsızlık, istikbal gelecek demektir. Yazılışları da benzer: birinde [[ل]], ötekinde [[ب]] vardır.'),
    ask('“Bedhah” kimdir?', ['Kötülük isteyen', 'Yardım eden', 'Komşu olan'], '“Dâhilî ve haricî bedhah”: içerideki ve dışarıdaki kötülük isteyenler.')] },
  { id: 'muhtac-oldugun-kudret', title: 'Muhtaç olduğun kudret', from: from.hitabe, ids: ['gen_mk:10-15'], intro: 'Hitabenin son bölümü: En ağır koşullarda bile görev değişmez.', quiz: [
    ask('Hepsinden daha acı olan nedir?', ['İktidardakilerin gaflet içinde olması', 'Kışın sert geçmesi', 'Yolların bozuk olması'], '“İktidara sahip olanlar gaflet ve dalalet ve hatta hıyanet içinde bulunabilirler.”'),
    ask('Gereken kudret nerededir?', ['Damarlardaki asil kanda', 'Tersanelerde', 'Kalelerde'], '“Damarlarındaki asil kanda mevcuttur.”')] },
  { id: 'kotu-lokanta', title: 'Kötü bir lokanta', from: from.story, ids: ['jan_ae:1-9'], intro: 'Anlatıcı, pek de temiz olmayan bir lokantada yemek yemek zorunda kalır.', quiz: [
    ask('Lokantada olmayan tek şey nedir?', ['Temizlik', 'Köpek', 'Bira'], '“Nezâfetten başka her şeyi” var. Nezafet temizlik demektir.'),
    ask('Bu lokantaya neden yine de müşteri gelir?', ['O caddede başka yemek yeri yok', 'Yemekleri çok ucuz', 'Bahçesi çok güzel'], 'İşlek caddede “başka yemek yiyecek yer yapılamamış”.')] },
  { id: 'ihtiyar-geliyor', title: 'İhtiyar geliyor', from: from.story, ids: ['jan_ae:11-16'], intro: 'Aynı lokantaya, ağır ağır yürüyen yaşlı bir adam yaklaşır.', quiz: [
    ask('Adamın sağ kolu nasıldır?', ['Sarkmış, hareketsiz', 'Alçıda', 'Baston tutuyor'], '“Hareketten tamamen sâkıt.” Bastonu sol elindedir.'),
    ask('Anlatıcı ilk bakışta ne anlar?', ['Adama felç inmiş olduğunu', 'Adamın kör olduğunu', 'Adamın çok aç olduğunu'], '“Nüzûl isabet etmiş”: nüzul inme, felç demektir.')] },
  { id: 'yanlis-anlama', title: 'Yanlış anlama', from: from.story, ids: ['jan_ae:45-51'], intro: 'Garsonlar yemek listesini ihtiyarın gözünün önüne tutar. Anlatıcı buna kızar.', quiz: [
    ask('Anlatıcı garsonları önce nasıl bulur?', ['Terbiyesiz', 'Çalışkan', 'Neşeli'], '“Bunlar ne terbiyesiz garsonlar...”'),
    ask('Garsonlar neden böyle davranır?', ['İhtiyar konuşamadığı için', 'Aceleleri olduğu için', 'Onu kovmak için'], '“İhtiyarın dili tutuk, lakırdı söyleyemiyor.” Listede göstererek seçer.')] },
  { id: 'para-cantasi', title: 'Para çantası', from: from.story, ids: ['jan_ae:73-77', 'jan_ae:80', 'jan_ae:82-83'], intro: 'İhtiyar bir şey ister, ama kimse ne dediğini anlamaz. Aradaki “…” işaretleri kaynakta eksik kalan cümleleri gösterir.', quiz: [
    ask('İhtiyar sürekli neyi gösterir?', ['Para çantasını', 'Kapıyı', 'Bastonunu'], '“Muttasıl para çantasını gösteriyordu.” Muttasıl: durmadan.'),
    ask('Sonunda ne istediği anlaşılır?', ['Para bozdurmak', 'Kardeşini görmek', 'Eve gitmek'], '“Bedbaht adamcağız para bozdurmak istiyormuş.”')] },
  { id: 'yan-masa', title: 'Yan masadaki aile', from: from.story, ids: ['jan_ae:92-103'], intro: 'Lokantaya neşeli, iştahlı bir aile gelir. Cümleler kısa: hızlanmak için iyi bir parça.', quiz: [
    ask('Kaç biftek ısmarlanır?', ['Üç', 'İki', 'Beş'], '“Üç biftek üç makarna ısmarladı.” Beş, makarnaların bittiği dakikadır.'),
    ask('Biftekten sonra ne gelir?', ['Tatlı, peynir, yemiş', 'Çorba ve ekmek', 'Kahve'], '“Biftekten sonra tatlı, peynir, yemiş geldi.”')] },
  { id: 'tek-kelime', title: 'Tek bir kelime', from: from.story, ids: ['jan_ae:117-125'], intro: 'İhtiyar birden ayağa kalkar ve ailenin küçük çocuğuna doğru yürür.', quiz: [
    ask('Anlatıcı neden endişelenir?', ['Çocuğa zarar verir diye korkar', 'Hesabı ödemeden gidecek sanır', 'Düşüp yaralanacağını düşünür'], '“Acaba hasta çocuğa bir fenalık mı edecek?”'),
    ask('İhtiyar ne der?', ['Jan', 'Teşekkür ederim', 'Güle güle'], 'Yıllardır konuşamayan adam çocuğa “Jân!” der.')] },
  { id: 'torunu', title: 'Neden “Jan”?', from: from.story, ids: ['jan_ae:134-142'], intro: 'İhtiyar çıkıp gider. Lokantadan biri aileye onun hikâyesini anlatır.', quiz: [
    ask('İhtiyarın torununa ne olmuş?', ['Ölmüş', 'Evlenmiş', 'Uzağa taşınmış'], '“Torunu Jân da bir gün ölüverdi!”'),
    ask('İhtiyar çocuğu neden sever?', ['Kendi torununa benzettiği için', 'Aileyi eskiden tanıdığı için', 'Çocuk ağladığı için'], '“Demek çocuğumuzu kendi torununa benzetmiş!”')] },
  { id: 'git-bu-gece', title: 'Git, bu gece git', from: from.moon, ids: ['meh_ah:35-41'], intro: 'Hasta olan Ali Bey, karısı Bedia\'nın mehtap gezisine çıkmasını ister.', quiz: [
    ask('Bedia kimlerin arasına katılır?', ['Eşeklere binmiş hanımların', 'Arabadaki çocukların', 'Kayıktaki balıkçıların'], '“Merkebler üstündeki hanımların arasına girdi.” Merkep eşek demektir.'),
    ask('Ali Bey “benim mehtabım” derken neyi anlatır?', ['Karısını', 'Aydedeyi', 'Adayı'], 'Karısının saçından öper ve “İşte benim mehtabım” der.')] },
  { id: 'camlikta', title: 'Çamlıkta yalnız', from: from.moon, ids: ['meh_ah:48-54'], intro: 'Bedia gittikten sonra Ali Bey evde duramaz, ağır ağır yürümeye başlar.', quiz: [
    ask('Ali Bey nereye gider?', ['Çamlıktaki bir tepeye', 'Deniz kenarına', 'Komşunun evine'], '“Caddeye nazır bir tepeye geldi.” Nazır: bakan.'),
    ask('Başı ağrıdığında ona ne iyi gelirdi?', ['Karısının şakaklarını okşaması', 'Soğuk su içmek', 'Uyumak'], 'Karısının parmaklarını tutar, “şakaklarını okşatırdı”.')] },
  { id: 'aksamin-on-ikisi', title: 'Akşamın on ikisi', from: from.saat, ids: ['mus_ah:17-19'], intro: 'Eski saatte gün, güneş batarken on ikide biterdi. Yazar bu saatin yerini Batı saatine bırakmasına üzülür. Cümleler uzun, acele etme.', quiz: [
    ask('En çok hangi saat özlenir?', ['Akşamın on ikisi', 'Sabahın beşi', 'Öğlenin biri'], '“En ziyade hasretle tahattur edilen saat akşamın onikisidir.”'),
    ask('“On iki” şimdi nasıl bir noktadır?', ['Renksiz ve şaşkın', 'Parlak ve neşeli', 'Kutsal ve sessiz'], '“Şimdi hayatımızda renksiz ve şaşkın bir noktadır.”')] },
  { id: 'kulube', title: 'Bir kulübe', from: from.hut, ids: ['kad_am:9-13'], intro: 'Çok yoksul bir kadının yaşadığı yer anlatılır.', quiz: [
    ask('Kulübenin duvarları neydendir?', ['Taştan', 'Tahtadan', 'Kerpiçten'], '“Mevkii alçak, duvarları taştır.”'),
    ask('İçeri girince ilk ne hissedilir?', ['Nem', 'Sıcaklık', 'Yemek kokusu'], '“Rutubetin serin teneffüsü dokunur.” Rutubet nem demektir.')] },
  { id: 'umumi-manzara', title: 'Genel görünüş', from: from.nutuk, ids: ['nut_mk:2-10'], intro: 'Nutuk\'un başı: Birinci Dünya Savaşı\'ndan sonra ülkenin durumu. Ağır kelimeler çok, bugünkü Türkçesine bakmaktan çekinme.', quiz: [
    ask('Millet ne hâldedir?', ['Yorgun ve fakir', 'Umutlu ve zengin', 'Kararsız ama güçlü'], '“Millet yorgun ve fakir bir halde.”'),
    ask('“Mütareke” ne demektir?', ['Ateşkes', 'Seçim', 'Toplantı'], '“Şerâiti ağır bir mütarekenâme”: koşulları ağır bir ateşkes belgesi.')] },
  // Second group: the shorter episodes between and after the ones above.
  { id: 'bu-aksam-nasilsin', title: 'Bu akşam nasılsın?', from: from.moon, ids: ['meh_ah:1-2', 'meh_ah:5-10'], intro: 'Hikâyenin başı: Bedia, hasta kocası Ali Bey\'le konuşur. Söz sırayla ikisi arasında gidip gelir.', quiz: [
    ask('Ali Bey karısına ne önerir?', ['Bu akşam çıkıp gezmesini', 'Hemen doktor çağırmasını', 'Erkenden yatmasını'], '“Pekiyiyim, siz bu akşam çıkın.”'),
    ask('Bedia bu öneriye neden şaşırır?', ['Daha önce eşekle hiç çıkmamıştır', 'Eşeklerden biri kaybolmuştur', 'Dışarıda yağmur başlamıştır'], '“Ben eşekle hangi gece çıktım ki...” Üstelik kocası hastadır.')] },
  { id: 'guldugunu-istiyorum', title: 'Güldüğünü istiyorum', from: from.moon, ids: ['meh_ah:17-19', 'meh_ah:21-22', 'meh_ah:24-25'], intro: 'Ali Bey karısını mehtap gezisine çıkmaya razı etmeye çalışır.', quiz: [
    ask('Eskiden eşekle gezmeye kim izin vermezdi?', ['Ali Bey', 'Bedia\'nın annesi', 'Eşekçiler'], 'Bedia kocasına “şimdiye kadar eşekle gezmeme müsaade etmezdin” der.'),
    ask('Arabaya binenler nasıl görünürmüş?', ['Somurtkan', 'Neşeli', 'Uykulu'], '“Arabaya binenlerse somurtuyorlar.”')] },
  { id: 'bedia-dusunuyor', title: 'Bedia düşünüyor', from: from.moon, ids: ['meh_ah:26-28', 'meh_ah:30-33'], intro: 'Bedia, kocasının ısrarı karşısında bir an susar ve son bir yılı düşünür.', quiz: [
    ask('Hastalık Ali Bey\'in neresindedir?', ['Ciğerlerinde', 'Gözlerinde', 'Kalbinde'], '“Ciğerlerini kemiren ... bu illet.” İllet hastalık demektir.'),
    ask('Bedia sonunda ne der?', ['Gideceğini ama eğlenemeyeceğini', 'Asla gitmeyeceğini', 'Ali Bey\'in de gelmesi gerektiğini'], '“Peki gideyim Aliciğim. Fakat eğlenemeyeceğim.”')] },
  { id: 'gizlice', title: 'Gizlice', from: from.moon, ids: ['meh_ah:56-61', 'meh_ah:63-64'], intro: 'Ali Bey çamların arasında yıllar öncesini, evlenmeden önceki günleri hatırlar.', quiz: [
    ask('Ali o zaman nereye saklanmış?', ['Köşkün yanındaki çamlığa', 'İskeledeki bir kayığa', 'Köşkün mutfağına'], '“Bedia\'nın köşkünün yanındaki çamlığa gizlenerek.”'),
    ask('Pencereden atılan neleri saklıyordu?', ['Dantel ve kumaş parçalarını', 'Mektup ve gazete kâğıtlarını', 'Kurumuş çiçekleri'], '“Bir dantela parçasını, bir kumaş kırıntısını buluyor saklıyordu.”')] },
  { id: 'alinin-hayali', title: 'Ali\'nin hayali', from: from.moon, ids: ['meh_ah:66-69'], intro: 'Genç Ali, Bedia ile evlenecekleri günlerin hayalini kurar.', quiz: [
    ask('Çocukları olursa onlara ne öğretecekler?', ['Semai çalmayı', 'Yabancı bir dili', 'Resim yapmayı'], '“Eğer çocukları olursa onlara da semai öğretecekler.” Semai bir musiki parçasıdır.'),
    ask('“An\'ane” burada ne demektir?', ['Aile geleneği', 'Eski bir çalgı', 'Büyükanne'], 'Çocuklar da bunu çalacak, böylece ailede “bir an\'ane kalacaktı”.')] },
  { id: 'esek-kafilesi', title: 'Eşekli kafile', from: from.moon, ids: ['meh_ah:72-74', 'meh_ah:76-77'], intro: 'Mehtap gecesinde Ada\'nın yolundan sesler gelir. Kalabalık ve renkli bir görüntü.', quiz: [
    ask('Yoldaki kurumuş tozlar neye benzetilir?', ['Elmas parçalarına', 'Kar tanelerine', 'Una'], '“Gece mehtabın ışığıyla elmaspareler gibi parlıyordu.”'),
    ask('Hanımların başörtüleri nasıldır?', ['Altın pullu', 'Düz siyah', 'Çiçek desenli'], '“Başlarında sırma telli, altın pullu başörtüleri.”')] },
  { id: 'saygili-garsonlar', title: 'Masa hazırlanıyor', from: from.story, ids: ['jan_ae:39-43'], intro: 'İhtiyar masaya oturmuştur. Garsonlar yanına gelir.', quiz: [
    ask('İhtiyar gösterilen ilgiyi nasıl karşılar?', ['Memnun olur', 'Sinirlenir', 'Hiç fark etmez'], '“Nazar-ı memnuniyetle bakıyordu”: memnun bakışlarla.'),
    ask('Garsonlar listeyi ne yapar?', ['Gözünün önüne tutarlar', 'Masaya bırakıp giderler', 'Yüksek sesle okurlar'], '“Önüne bırakmadılar, gözünün önüne tuttular.”')] },
  { id: 'bir-lokma-ekmek', title: 'Bir lokma ekmek', from: from.story, ids: ['jan_ae:54-57'], intro: 'İhtiyarın yemeği gelir. Kolay görünen bir iş onun için hiç kolay değildir.', quiz: [
    ask('İhtiyar ekmeği neyin içine atar?', ['Et suyunun', 'Kahvenin', 'Sütün'], '“Bir lokma ekmek alıyor, et suyunun içine atıyor.”'),
    ask('Islanan ekmeği ağzına neyle götürür?', ['Çatalla', 'Kaşıkla', 'Eliyle'], '“O hamur parçasına çatalını titreye titreye batırıyor.” Kaşığı et suyu için alır.')] },
  { id: 'kalkip-gitmedim', title: 'Kalkıp gitmedim', from: from.story, ids: ['jan_ae:62-67'], intro: 'Anlatıcı yan masadaki hasta ihtiyarı izlemeyi sürdürür.', quiz: [
    ask('Anlatıcı neden gözlerini çevirir?', ['İhtiyarı incitmemek için', 'Işık gözünü aldığı için', 'Garsonu aradığı için'], '“Belki zavallı adam ... müteezzi olur?” Müteezzi: incinmiş.'),
    ask('İhtiyar et suyunu içerken anlatıcı ne yapmış olur?', ['Yemeğini ve kahvesini bitirmiş', 'Yemeğini daha yeni ısmarlamış', 'Hesabı ödeyip çıkmış'], '“Ben yemeğimi bitirmiş, kahvemi bile içmiş idim.” Yine de kalkıp gitmez.')] },
  { id: 'iki-masa', title: 'İki masa', from: from.story, ids: ['jan_ae:106', 'jan_ae:108-110', 'jan_ae:112', 'jan_ae:114-115'], intro: 'Lokantada artık iki masa karşı karşıyadır: neşeli aile ve hasta ihtiyar.', quiz: [
    ask('İhtiyar neden daha yavaş yer?', ['Çocuğa bakmaya daldığı için', 'Yemeği beğenmediği için', 'Uykusu geldiği için'], '“Muttasıl bakıyor, çocuğa bakıyor...” Yediğinin bile farkında değildir.'),
    ask('Son cümlede “mehd”, yani beşik kimi anlatır?', ['Çocuğu', 'İhtiyarı', 'Garsonu'], '“Mezarın mehde teveccühü”: mezar ihtiyarı, beşik çocuğu anlatır.')] },
  { id: 'bir-damla-yas', title: 'Bir damla yaş', from: from.story, ids: ['jan_ae:126-130'], intro: 'Yıllardır konuşamayan ihtiyar, küçük çocuğa “Jan” demiştir.', quiz: [
    ask('Gözyaşı sonunda nereye damlar?', ['Çocuğun başına', 'Masa örtüsüne', 'İhtiyarın eline'], '“Bıyığının bir telinden çocuğun başçağızına damlayıverdi!”'),
    ask('Bu sırada çocuk ne yapar?', ['Kahkahayla güler', 'Korkup ağlar', 'Uyuyakalır'], '“Jan o zaman kahkahalarla gülüyordu.”')] },
  { id: 'yalanci-ay', title: 'Yalancı ay', from: from.ay, ids: ['ay_ah:14-16', 'ay_ah:18-20'], intro: 'Ay yükselmiş, iki arkadaşın çevresindeki her şey değişmiştir.', quiz: [
    ask('Gündüzün uyuz ağaçlarının yerinde ne vardır?', ['Zengin bir orman', 'Boş bir tarla', 'Karanlık bir duvar'], '“Zengin bir orman vücud bulmuştu”: ortaya çıkmıştı.'),
    ask('Ay kimleri teselli eder?', ['Güneşten bunalanları', 'Yolunu kaybedenleri', 'Geç kalanları'], '“Güneşten bunalanları da teselli eden sensin!”')] },
  { id: 'fecir-saati', title: 'Fecir saati', from: from.saat, ids: ['mus_ah:22-24', 'mus_ah:26', 'mus_ah:28'], intro: 'Fecir, gün ağarırken ilk ışığın göründüğü zamandır. Yazar bu saatin herkes için aynı anlama gelmediğini söyler.', quiz: [
    ask('Müslüman yüzü nelere benzetilir?', ['Kuş seslerine ve çiçek kokularına', 'Altın ve çini kaplı camilere', 'Bakır oklu minarelere'], '“Müslüman yüzü, kuş sesleri ve çiçek kokuları gibi fecrin en güzel tecellilerindendir.”'),
    ask('Minareler neden yükselir?', ['Güneşi en önce görmek için', 'Denizden görünmek için', 'Rüzgârdan korunmak için'], '“Güneşi en evvel görmek için havalarda yükselir.”')] },
  { id: 'penceredeki-kadin', title: 'Penceredeki kadın', from: from.hut, ids: ['kad_am:1-7'], intro: 'Hikâyenin başı: Genç ve yoksul bir kadının yüzü ayrıntılarıyla anlatılır.', quiz: [
    ask('Kadının gözleri ne renktir?', ['Koyu mavi', 'Açık yeşil', 'Kahverengi'], '“Koyu mavi gözleri mütefekkirane”: düşünceli.'),
    ask('Kadın neyi seyre dalmıştır?', ['Bir cam parçasındaki güneşi', 'Sokakta oynayan çocukları', 'Duvardaki bir resmi'], 'Sonbahar güneşinin “yere düşmüş bir cam parçası üstünde” oluşturduğu görüntüyü.')] },
  { id: 'kulubenin-icinde', title: 'Kulübenin içinde', from: from.hut, ids: ['kad_am:17', 'kad_am:19-23'], intro: 'Yazar, yoksul kadının odasında ne varsa birer birer sayar.', quiz: [
    ask('Kadına en çok ne acı verir?', ['Rüzgârda geri inen duman', 'Kapının gıcırtısı', 'Testinin kırık olması'], 'Rüzgâr esince duman aşağı iner; “en ziyade ızdırabını celb eden şey budur”.'),
    ask('Duvardaki torbada ne vardır?', ['Kuru ekmek parçaları', 'Üç dört kibrit', 'Eski elbiseler'], '“Torbanın içinde birkaç kuru ekmek parçası vardır.” Kibritler şişenin dibindedir.')] },
  { id: 'vapurdaki-ses', title: 'Vapurdaki ses', from: 'Bir vapur hikâyesinden', ids: ['bed_rn:14-16', 'bed_rn:19', 'bed_rn:21-22'], intro: 'Anlatıcı vapurun güvertesinde Boğaz\'ın sessizliğine dalmıştır. Birden bir ses duyar.', quiz: [
    ask('Ses ne ister?', ['On para', 'Bir bilet', 'Bir bardak su'], '“Merhamet ediniz, on para veriniz.”'),
    ask('Dilenci ne zamandır açtır?', ['İki gündür', 'Bir haftadır', 'Sabahtan beri'], '“İki gündür açım.”')] },
  { id: 'halide-salih', title: 'Yeni bir yazar', from: 'Kadın yazarlar üzerine bir makaleden', ids: ['nes_tn:40-44'], intro: 'Makalenin yazarı, Halide Salih Hanım\'ın yazılarıyla nasıl tanıştığını anlatır.', quiz: [
    ask('Onun yazısını ilk kez nerede okumuş?', ['Tanin\'in ilk sayısında', 'Bir ders kitabında', 'Bir tiyatro afişinde'], '“Taninin ilk nüshasında”: nüsha, sayı demektir.'),
    ask('“Iyd-i edebi” ne demektir?', ['Edebiyat bayramı', 'Edebiyat dersi', 'Edebiyat ödülü'], 'Iyd bayram demektir. O makaleyi okumak onun için bir bayram olmuş.')] },
  { id: 'kurulan-cemiyetler', title: 'Kurulan cemiyetler', from: from.nutuk, ids: ['nut_mk:22-26'], intro: 'Ülkenin ağır durumu karşısında farklı yerlerde dernekler kurulur. Özel adları acele etmeden çöz.', quiz: [
    ask('Edirne\'deki cemiyetin adı nedir?', ['Trakya-Paşaeli', 'Muhafaza-i Hukuk', 'Adem-i Merkeziyet'], '“Edirne ve havalisinde Trakya-Paşaeli unvanıyla bir cemiyet vardı.”'),
    ask('Doğu illeri cemiyetinin genel merkezi neredeydi?', ['İstanbul\'da', 'Erzurum\'da', 'Trabzon\'da'], '“Merkez-i umumisi İstanbul\'da olmak üzere” Erzurum ve Elaziz\'de kurulmuştu.')] },
  { id: 'trakya-icin', title: 'Trakya için', from: from.nutuk, ids: ['nut_mk:31-36'], intro: 'Yazar, Trakya-Paşaeli Cemiyeti\'nin başkanlarıyla görüşmesini anlatır.', quiz: [
    ask('Yardım için önce hangi ülkeyi düşünüyorlardı?', ['İngiltere\'yi', 'Fransa\'yı', 'Yunanistan\'ı'], '“İngiltere\'nin, bu mümkün olmazsa Fransa\'nın muavenetini.” Muavenet yardım demektir.'),
    ask('Sonunda hedefleri ne olarak anlaşılıyordu?', ['Ayrı bir cumhuriyet kurmak', 'Bütün halkı göç ettirmek', 'Devleti eski gücüne kavuşturmak'], '“Hedeflerinin bir Trakya Cumhuriyeti teşkili olduğu anlaşılıyordu.”')] },
]
