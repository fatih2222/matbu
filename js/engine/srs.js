// Spaced repetition. A card is { box, due, seen, wrong, last }. Times are milliseconds.
const DAY = 86400e3
export const STEPS = [10 * 60e3, 1 * DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY]
/** Finite far-away timestamp for cards taken out of the queue for good ("Biliyorum"). */
export const NEVER = 1e15

export const newCard = (now) => ({ box: 0, due: now, seen: 0, wrong: 0, last: 0 })

/** grade: 'right' moves one box up (only when the card was due), 'near' keeps the box, 'wrong' goes back two boxes. */
export function review(card, grade, now) {
  const early = now < card.due
  let box = card.box
  if (grade === 'right' && !early) box = Math.min(box + 1, STEPS.length - 1)
  if (grade === 'wrong') box = Math.max(0, box - 2)
  const due = grade !== 'wrong' && early ? card.due : now + (grade === 'wrong' ? STEPS[0] : STEPS[box])
  return { box, due, seen: card.seen + 1, wrong: card.wrong + (grade === 'wrong' ? 1 : 0), last: now }
}
export const isKnown = (card) => !!card && card.box >= 3

/** Ids of due cards, the longest overdue first. */
export const due = (cards, now) => Object.keys(cards).filter((id) => cards[id].due <= now).sort((a, b) => cards[a].due - cards[b].due)
