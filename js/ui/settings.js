import { dayKey } from '../engine/progress.js'
import { bar, esc, icon, notice, on, star } from './dom.js'
import { backLink, goBack } from './read.js'

export function settings(root, { store, applySettings }) {
  const s = store.get().settings, problem = store.problem()
  const choice = (name, label, options) => `<div class="seg" role="group" aria-label="${esc(label)}">${options.map(([v, text]) => `<button data-do="set" data-name="${name}" data-value='${JSON.stringify(v)}' aria-pressed="${s[name] === v}">${text}</button>`).join('')}</div>`
  root.innerHTML = `${bar('Ayarlar', { left: `<a class="icon" href="#/" aria-label="Geri">${icon('back')}</a>` })}<section class="stage">
    ${problem ? `<div class="error">${{ blocked: 'Tarayıcı kayıt yapmaya izin vermiyor. İlerlemen bu pencere kapanınca kaybolur.', full: 'Cihazda yer kalmadığı için son değişiklikler kaydedilemedi. Yedek al.', restored: 'Kayıt bozulmuştu, bir önceki sağlam kayda dönüldü.', unreadable: 'Eski kayıt okunamadı. Varsa yedeğini içe aktar.' }[problem]}</div>` : ''}
    <div class="section" style="margin-top:0"><span class="eyebrow">Görünüm ve okuma</span></div>
    <div class="group">
      <div class="field"><h2>Görünüm</h2>${choice('theme', 'Görünüm', [['auto', 'Cihaz gibi'], ['light', 'Açık'], ['dark', 'Koyu']])}</div>
      <div class="field"><h2>Okuma yazısının boyu</h2>${choice('size', 'Okuma yazısının boyu', [[0.875, 'Küçük'], [1, 'Orta'], [1.2, 'Büyük']])}</div>
      <div class="field"><h2>Cümle açılınca okunuşu</h2>${choice('hideLatin', 'Cümle açılınca okunuşu', [[true, 'Gizli'], [false, 'Görünsün']])}</div>
    </div>
    <div class="section"><span class="eyebrow">Çalışma</span></div>
    <div class="group">
      <div class="field"><h2>Günlük hedef</h2><p class="meta">Cevapladığın her soru ve okuduğun her cümle bir çalışma sayılır.</p>${choice('goal', 'Günlük hedef', [[10, '10'], [20, '20'], [40, '40']])}</div>
    </div>
    <div class="section"><span class="eyebrow">Veri ve yedek</span></div>
    <div class="group">
      <div class="field"><h2>Yedek</h2><p class="meta">İlerlemen yalnız bu cihazda durur. Başka cihaza taşımak ya da kaybetmemek için yedek al. Yedek yüklemek ilerlemeni silmez, ikisini birleştirir.</p>
        <div class="row"><button class="btn" data-do="export">Yedek al</button><button class="btn" data-do="import">Yedek yükle</button></div><input type="file" accept="application/json,.json" hidden></div>
    </div>
    <div class="section"><span class="eyebrow">Hakkında</span></div>
    <div class="group">
      <div class="field"><div class="row"><a class="btn" href="#/kaynaklar">Kaynaklar ve lisans</a><button class="btn quiet" data-do="reset">İlerlemeyi sıfırla</button></div><div class="ask-reset"></div></div>
    </div></section>`
  const file = root.querySelector('input[type=file]')
  file.onchange = async () => {
    const f = file.files[0]; if (!f) return
    let good = false; try { good = store.importText(await f.text()) } catch {}
    if (good) applySettings()
    settings(root, { store, applySettings }); notice(good ? 'Yedek yüklendi.' : 'Bu dosya Matbu yedeği değil ya da bozuk. İlerlemen değişmedi.')
  }
  on(root, {
    set: (b) => { store.update((d) => { d.settings[b.dataset.name] = JSON.parse(b.dataset.value) }); applySettings(); settings(root, { store, applySettings }); [...root.querySelectorAll('[data-do=set]')].find((x) => x.dataset.name === b.dataset.name && x.dataset.value === b.dataset.value)?.focus({ preventScroll: true }) },
    export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.exportText()], { type: 'application/json' })); a.download = `matbu-yedek-${dayKey(Date.now())}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); notice('Yedek indirildi.') },
    import: () => file.click(),
    reset: () => { const box = root.querySelector('.ask-reset'); box.innerHTML = '<div class="error"><p>Bütün ilerlemen silinecek. Bu geri alınamaz; önce yedek almak isteyebilirsin.</p><div class="row"><button class="btn danger" data-do="really">Evet, sıfırla</button><button class="btn quiet" data-do="cancel">Vazgeç</button></div></div>'; box.scrollIntoView({ block: 'nearest' }) },
    cancel: () => { root.querySelector('.ask-reset').innerHTML = '' },
    really: () => { store.reset(); applySettings(); location.hash = '#/' },
  })
}

export function sources(root, { data }) {
  const r = data.report
  root.innerHTML = `${bar('Kaynaklar ve lisans', { left: backLink('#/ayarlar') })}<section class="stage"><div class="prose">
    <p>Kelimeler ve cümleler <b>UD_Ottoman_Turkish-BOUN</b> derleminden gelir: 1900-1928 arasında basılmış on metinden 514 cümle. Hazırlayanlar: Şaziye Betül Özateş, Tarık Emre Tıraş, Efe Eren Genç, Esma Fatıma Bilgin Taşdemir.</p>
    <p><a href="https://github.com/UniversalDependencies/UD_Ottoman_Turkish-BOUN" target="_blank" rel="noopener">Derlemin sayfası</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Uygulamadaki işlenmiş veri de aynı lisansla paylaşılır.</p>
    <h2>Metinlerde yaptığımız değişiklikler</h2>
    <ul><li>Kelime başındaki a sesi derlemde farklı işaretlerle yazılmış; ${r.normalised.medde} yerde medli elife çevrildi.</li><li>Ek ile kelime arasındaki boşluk ${r.normalised.space} yerde matbu yazıma uygun kapatıldı.</li><li>Yazımı ile okunuşu tutmayan ${r.doubtful} kelime derslere alınmadı; okuma metninde “Kesin değil” diye işaretlenir.</li></ul>
    <h2>Yazı tipleri</h2><p>Amiri, Scheherazade New ve Literata; üçü de SIL Open Font License 1.1 ile ücretsizdir. Kaynak: Google Fonts.</p>
    <h2>Yapay zekâ ile yazılanlar</h2><p>Ders anlatımları, kelime anlamları ve bugünkü Türkçe karşılıklar yapay zekâ ile hazırlandı, bir uzman denetiminden geçmedi. Kelime anlamları ve karşılıklar uygulamada bu yüzden işaretlidir.</p></div>${star}</section>`
  on(root, { back: goBack })
}
