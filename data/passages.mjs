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
]
