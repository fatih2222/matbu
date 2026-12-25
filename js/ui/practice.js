// Free practice: due review + five practices, one practice run, and group tests.
import { bar, esc, icon, on, rich } from './dom.js'
import { runSession } from './session.js'
import { seeded } from '../engine/exercises.js'
import { stats } from '../engine/progress.js'
import { examSession, finishExam, PRACTICE, practiceReady, practiceSession, practise, unitList } from '../engine/course.js'

const random = () => seeded(Date.now() & 0x7fffffff)
const KINDS = {
  rakam: ['Rakamlar', 'Sayıları ve yılları oku', '', 'hash'],
  anlam: ['Kelime anlamları', 'Bugün az kullanılan kelimeler', '', 'dictionary'],
  satir: ['Satır okuma', 'Basılı metinden kısa satırlar', '', 'book'],
  yaz: ['Yazma', 'Kelimenin okunuşunu yaz', '', 'pen'],
  zor: ['Zorlandıkların', '', 'Alıştırma ya da tekrarda yanlış yaptığın kelimeler burada toplanır.', 'practice'],
}
const close = (href) => `<a class="icon" href="${href}" aria-label="Kapat">${icon('close')}</a>`

export function practice(root, { data, store }) {
  const state = store.get(), ready = practiceReady(data, state), { due, words } = stats(data, state, Date.now())
  const chev = `<span class="chev">${icon('go')}</span>`
  const row = (k) => {
    const [title, about, later, ic] = KINDS[k], text = k === 'zor' && ready.zor ? `${ready.zor} kelime` : about
    return ready[k]
      ? `<a class="card drill" href="#/calis/${k}"><span class="ic-badge">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">${text}</span></span>${chev}</a>`
      : `<div class="card drill off"><span class="ic-badge muted">${icon(ic)}</span><span class="drill-body"><b>${title}</b><span class="meta">${later}</span></span></div>`
  }
  const reviewCard = due
    ? `<a class="card next" href="#/tekrar"><span class="pill accent">Tekrar</span><h2>${due} kelime hazır</h2><p class="meta">Unutmadan önce kısa bir tekrar.</p><span class="btn primary">Tekrara başla</span></a>`
    : `<div class="card next off-next"><span class="pill">Tekrar</span><h2>${words ? 'Şimdilik tekrar yok' : 'Tekrar listen boş'}</h2><p class="meta">${words ? 'Zamanı gelen kelimeler burada çıkar.' : 'Okurken bir kelimeye dokunup “Tekrara ekle” de.'}</p></div>`
  root.innerHTML = `${bar('Çalış')}${reviewCard}<div class="section"><span class="eyebrow">Serbest çalışma</span></div><div class="drills">${PRACTICE.map(row).join('')}</div>`
}

export function drill(root, { data, store, id }) {
  const ready = KINDS[id] && practiceReady(data, store.get())[id], steps = ready ? practiceSession(data, store.get(), id, random()) : []
  document.body.classList.toggle('focus', !!steps.length)
  if (!steps.length) {
    root.innerHTML = `${bar(KINDS[id]?.[0] || 'Çalışma bulunamadı', { left: `<a class="icon" href="#/calis" aria-label="Geri">${icon('back')}</a>` })}<div class="empty"><div class="empty-icon">${icon('practice')}</div><h2>Henüz hazır değil</h2><p>${KINDS[id]?.[2] || 'Bu adreste bir çalışma yok.'}</p><a class="btn primary" style="margin-top:12px" href="#/calis">Çalış ekranına dön</a></div>`
    return
  }
  return runSession(root, {
    data, title: KINDS[id][0], steps, exit: '#/calis', onAnswer: (e, grade) => store.update((d) => practise(d, e.card, grade, Date.now())),
    onDone({ right, asked }) {
      root.innerHTML = `${bar(KINDS[id][0], { h1: false, left: close('#/calis') })}<section class="stage"><div class="card score-card"><p class="pill accent">Tamamlandı</p><h1 style="margin-top:8px">Çalışma bitti.</h1><p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.</p></div>
        <div class="dock"><div class="row"><a class="btn" href="#/calis">Başka çalışma</a><button class="btn primary" data-do="more">Bir daha</button></div></div></section>`
      on(root, { more: () => dispatchEvent(new HashChangeEvent('hashchange')) }); scrollTo(0, 0)
    },
  })
}

export function exam(root, { data, store, id }) {
  const u = unitList(data, store.get()).find((x) => x.id === id), left = `<a class="icon" href="#/konular" aria-label="Geri">${icon('back')}</a>`
  document.body.classList.remove('focus')
  if (!u) { root.innerHTML = `${bar('Sınav bulunamadı', { left })}<div class="empty"><div class="empty-icon">${icon('award')}</div><h2>Sınav bulunamadı</h2><p>Bu adreste bir sınav yok.</p><a class="btn primary" style="margin-top:12px" href="#/konular">Konulara git</a></div>`; return }
  const open = u.lessons.length - u.done
  root.innerHTML = `${bar(`${u.n}. bölüm sınavı`, { left })}<section class="stage"><div class="card">
    <span class="pill accent">20 soru · Geçme notu 16</span>
    <h1 style="margin-top:10px">${esc(u.title)}</h1>
    <p class="text">20 soru. Geçmek için 16 doğru gerekir; yanlışlar bu kez geri gelmez, istediğin kadar deneyebilirsin.</p>
    ${u.best === null ? '' : `<p class="meta" style="margin-bottom:10px">En iyi sonucun: <b>%${u.best}</b>${u.passed ? ' · geçtin' : ''}.</p>`}
    ${open ? `<p class="meta">Bu bölümde ${open} konu duruyor. Sınavı geçince ${open === 1 ? 'o' : 'onlar'} da bitmiş sayılır.</p>` : ''}
    <button class="btn primary" style="margin-top:18px" data-do="start">Sınava başla</button></div></section>`
  let stop = null
  on(root, { start() {
    document.body.classList.add('focus'); const wrong = []
    stop = runSession(root, {
      data, title: `${u.n}. bölüm sınavı`, steps: examSession(data, id, random()), exit: '#/konular', repeat: false, confirmExit: true,
      onAnswer: (e, grade) => { if (grade === 'wrong') wrong.push(e); store.update((d) => practise(d, e.card, grade, Date.now())) },
      onDone({ right, asked }) {
        let result; store.update((d) => { result = finishExam(d, data, id, right, asked, Date.now()) })
        const after = unitList(data, store.get())[u.n]
        root.innerHTML = `${bar(`${u.n}. bölüm sınavı`, { h1: false, left: close('#/konular') })}<section class="stage">
          <div class="card score-card"><p class="score ${result.passed ? '' : 'fail'}">%${result.percent}</p><h1>${result.passed ? 'Sınavı geçtin.' : 'Bu kez olmadı.'}</h1>
          <p class="text" style="margin-bottom:0">${asked} sorudan ${right} tanesini bildin.${result.skipped ? ` ${result.skipped} konu bitmiş sayıldı.` : ''}${result.passed ? '' : ' Aşağıdakilere bir daha bakıp yeniden deneyebilirsin.'}</p></div>
          ${wrong.length ? `<div class="card"><p class="eyebrow" style="margin-bottom:8px">Yanlışların</p><ul class="wrongs">${wrong.map((e) => `<li>${mistake(data, e)}</li>`).join('')}</ul></div>` : ''}
          <div class="dock"><div class="row"><a class="btn quiet" href="#/konular">Konulara dön</a>${result.passed ? (after ? `<a class="btn primary" href="#/ders/${after.lessons[0].id}">Sıradaki bölüm</a>` : '<a class="btn primary" href="#/">Okumaya geç</a>') : '<button class="btn primary" data-do="again">Yeniden dene</button>'}</div></div></section>`
        on(root, { again: () => dispatchEvent(new HashChangeEvent('hashchange')) }); scrollTo(0, 0)
      },
    })
    root.focus({ preventScroll: true })
  } })
  return () => stop?.()
}
function mistake(data, e) {
  if (e.word) { const w = data.word(e.word); return `<span class="latin">${esc(w.latin)}</span>${rich(`[[${w.arabic}]]`)}` }
  return `<span>${rich(e.q)}<br><b>${rich(e.answer)}</b></span>`
}
