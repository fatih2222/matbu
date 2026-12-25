// Reads a Latin reading aloud with a Turkish voice installed on the device. Online voices are not used, so no text leaves the phone.
const synth = globalThis.speechSynthesis
let voice = null, current = null

function findVoice() {
  try { voice = (synth?.getVoices() || []).find((v) => /^tr([-_]|$)/i.test(v.lang) && v.localService) || null } catch { voice = null }
}
export const canSpeak = () => { if (!voice) findVoice(); return !!voice }
/** "hukuk-ı milliye" is said as one breath: hukukı milliye. Apostrophes would make some voices pause. */
export const spoken = (text) => String(text ?? '').replace(/(\p{L})-(?=\p{L})/gu, '$1').replace(/['’‘]/g, '').replace(/[“”"«»()[\]]/g, ' ').replace(/\s+/g, ' ').trim()

export function speak(text) {
  try {
    const words = spoken(text)
    if (!words || !canSpeak()) return
    if (synth.speaking || synth.pending) synth.cancel()
    current = new SpeechSynthesisUtterance(words) // kept, or some browsers drop it half way
    current.voice = voice; current.lang = 'tr-TR'; current.rate = 0.85
    synth.speak(current)
  } catch {}
}
/** A button for any screen; hidden until a Turkish voice is there, '' when the browser cannot speak at all. */
export function speakButton(text) {
  if (!synth || !spoken(text)) return ''
  const safe = String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
  return `<button type="button" class="speak" data-do="speak" data-text="${safe}" aria-label="Dinle" ${canSpeak() ? '' : 'hidden'}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z M15.5 9a4 4 0 010 6 M18 6.5a8 8 0 010 11"/></svg></button>`
}
export function hush() { try { synth?.cancel() } catch {} }
if (synth) {
  findVoice()
  // Voices often arrive after the page: show the buttons that are already on screen.
  try { synth.addEventListener('voiceschanged', () => { findVoice(); document.querySelectorAll('[data-do=speak]').forEach((b) => { b.hidden = !voice }) }) } catch {}
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-do=speak]'); if (b) { e.preventDefault(); speak(b.dataset.text) } })
  addEventListener('hashchange', hush)
}
