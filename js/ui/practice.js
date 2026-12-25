// Free practice: the hub, one practice run, and unit tests.
import { bar, esc, icon, on, rich } from './dom.js'
import { runSession } from './session.js'
import { seeded } from '../engine/exercises.js'
import { answer, stats } from '../engine/progress.js'
import { countWork, examSession, finishExam, PRACTICE, practiceReady, practiceSession, practise, unitList } from '../engine/course.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const KINDS = {
  satir: ['Satır okuma', 'Basılı metinden kısa satırlar', 'Birkaç ders daha bitirince açılır.'],
  harf: ['Benzer harfler', 'Karışan harfleri ayırt et', 'İlk iki dersten sonra açılır.'],
  anlam: ['Kelime anlamları', 'Bugün az kullanılan kelimeler', 'Birinci üniteden sonra açılır.'],
  yaz: ['Yazma', 'Harfleri sırala, okunuşu yaz', 'İlk iki dersten sonra açılır.'],
  zor: ['Zorlandıkların', '', 'Yanlış yaptığın kart olunca burada toplanır.'],
}
const close = (href) => `<a class="icon" href="${href}" aria-label="Kapat">${icon('close')}</a>`

export function practice(root, { data, store }) {
  const state = store.get(), ready = practiceReady(data, state), { due } = stats(data, state, Date.now())
  const row = (k) => { const [title, about, later] = KINDS[k], text = k === 'zor' && ready.zor ? `${ready.zor} harf ve kelime` : about
    return ready[k] ? `<a class="card drill" href="#/calis/${k}"><span><b>${title}</b><span class="meta">${text}</span></span>${icon('go')}</a>` : `<div class="card drill off"><span><b>${title}</b><span class="meta">${later}</span></span></div>` }
  root.innerHTML = `${bar('Çalış')}
    <a class="card next" href="#/tekrar"><p class="eyebrow">Tekrar</p><h2>${due ? `${due} kart hazır` : 'Şimdilik kart yok'}</h2><p class="meta">${due ? 'Öğrendiklerini unutmadan önce tekrar et.' : 'Zamanı gelen kartlar burada çıkar.'}</p>${due ? '<span class="btn primary">Tekrara başla</span>' : ''}</a>
    <div class="section"><span class="eyebrow">Serbest çalışma</span></div><div class="drills">${PRACTICE.map(row).join('')}${[['#/eslestir', 'Eşleştirme', 'Kelimeyi okunuşuyla ya da anlamıyla eşle'], ['#/ciz', 'Harf çizme', 'Harfleri parmağınla yaz'], ['#/rehber/sayi-calis', 'Rakamlar', 'Sayıları ve yılları oku']].map(([href, title, about]) => `<a class="card drill" href="${href}"><span><b>${title}</b><span class="meta">${about}</span></span>${icon('go')}</a>`).join('')}</div>`
}

export function drill(root, { data, store, id }) {
  const ready = KINDS[id] && practiceReady(data, store.get())[id], steps = ready ? practiceSession(data, store.get(), id, random()) : []
  document.body.classList.toggle('focus', !!steps.length)
  if (!steps.length) { root.innerHTML = `${bar(KINDS[id]?.[0] || 'Çalışma bulunamadı', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><p>${KINDS[id]?.[2] || 'Bu adreste bir çalışma yok.'}</p></div><p style="text-align:center"><a class="btn primary" href="#/calis">Çalış ekranına dön</a></p>`; return }
  return runSession(root, {
    data, title: KINDS[id][0], steps, exit: '#/calis', onAnswer: (e, grade) => store.update((d) => practise(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      root.innerHTML = `${bar(KINDS[id][0], { h1: false, left: close('#/calis') })}<section class="stage"><h1>Çalışma bitti.</h1><p class="text">${asked} sorudan ${right} tanesini bildin.</p><div class="row"><button class="btn primary" data-do="more">Bir daha</button><a class="btn" href="#/calis">Başka çalışma</a></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) }); scrollTo(0, 0)
    },
  })
}

export function exam(root, { data, store, id }) {
  const u = unitList(data, store.get()).find((x) => x.id === id), left = `<a class="icon" href="#/dersler" aria-label="Geri">${icon('back')}</a>`
  document.body.classList.remove('focus')
  if (!u) { root.innerHTML = `${bar('Sınav bulunamadı', { left })}<div class="empty"><p>Bu adreste bir sınav yok.</p></div><p style="text-align:center"><a class="btn primary" href="#/dersler">Derslere git</a></p>`; return }
  const open = u.lessons.length - u.done
  root.innerHTML = `${bar(`${u.n}. ünite sınavı`, { left })}<section class="stage"><h1>${esc(u.title)}</h1>
    <p class="text">20 soru. Geçmek için 16 doğru gerekir; yanlışlar bu kez geri gelmez, istediğin kadar deneyebilirsin.</p>
    ${u.best === null ? '' : `<p class="text">En iyi sonucun: <b>%${u.best}</b>${u.passed ? ', geçtin' : ''}.</p>`}
    ${open ? `<p class="text">${u.canTest ? `Bu ünitede ${open} dersin duruyor. Konuyu zaten biliyorsan sınavı geçince o dersler bitmiş sayılır.` : `Bu ünitede ${open} dersin duruyor, önceki üniteler de bitmedi. Sınavı deneyebilirsin ama dersler açık kalır.`}</p>` : ''}
    <button class="btn primary" data-do="start">Sınava başla</button></section>`
  let stop = null
  on(root, { start() {
    document.body.classList.add('focus'); const wrong = []
    stop = runSession(root, {
      data, title: `${u.n}. ünite sınavı`, steps: examSession(data, id, random()), exit: '#/dersler', repeat: false,
      onAnswer: (e, grade) => { if (grade === 'wrong') wrong.push(e); store.update((d) => { if (e.card && d.cards[e.card]) answer(d, e.card, grade, Date.now()); else countWork(d, Date.now()) }) },
      onDone({ right, asked }) {
        let result; store.update((d) => { result = finishExam(d, data, id, right, asked, Date.now()) })
        const after = unitList(data, store.get())[u.n]
        root.innerHTML = `${bar(`${u.n}. ünite sınavı`, { h1: false, left: close('#/dersler') })}<section class="stage"><p class="score">%${result.percent}</p><h1>${result.passed ? 'Sınavı geçtin.' : 'Bu kez olmadı.'}</h1>
          <p class="text">${asked} sorudan ${right} tanesini bildin.${result.skipped ? ` ${result.skipped} ders bitmiş sayıldı.` : ''}${result.passed ? '' : ' Aşağıdakilere bir daha bakıp yeniden deneyebilirsin.'}</p>
          ${wrong.length ? `<div class="card"><p class="eyebrow">Yanlışların</p><ul class="wrongs">${wrong.map((e) => `<li>${mistake(data, e)}</li>`).join('')}</ul></div>` : ''}
          <div class="row" style="margin-top:20px">${result.passed ? (after ? `<a class="btn primary" href="#/ders/${after.lessons[0].id}">Sıradaki ünite</a>` : '<a class="btn primary" href="#/oku">Okumaya geç</a>') : '<button class="btn primary" data-do="again">Yeniden dene</button>'}<a class="btn quiet" href="#/dersler">Derslere dön</a></div></section>`
        on(root, { again: () => dispatchEvent(new HashChangeEvent('hashchange')) }); scrollTo(0, 0)
      },
    })
    root.focus({ preventScroll: true })
  } })
  return () => stop?.()
}
function mistake(data, e) {
  if (e.letter) return rich(`[[${e.letter}]] ${data.letter(e.letter).name}`)
  if (e.word) { const w = data.word(e.word); return rich(`[[${w.arabic}]] ${w.latin}`) }
  return `${rich(e.q)}<br><b>${rich(e.answer)}</b>`
}
