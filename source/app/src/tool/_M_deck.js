/* Decks & turns for the card games. A card comes again only when all the others were there. Turns are fair: in each round everybody comes once */
/* the next card. n = number of cards, used = cards that were there, r(k) = a fair whole number below k. Gives { i, used, fresh: true when the deck was mixed again } */
export const draw = (n, used, r) => { if (!(n > 0)) return null; let U = (used || []).filter((x, i, A) => Number.isInteger(x) && x >= 0 && x < n && A.indexOf(x) === i), fresh = false; if (U.length >= n) { /* the last card does not come twice in a row */ U = n > 1 ? U.slice(-1) : []; fresh = true; } const seen = new Set(U), left = Array.from({ length: n }, (_, i) => i).filter(i => !seen.has(i)), i = left[r(left.length)]; return { i, used: fresh && n > 1 ? [i] : [...U, i], fresh }; };
/* the order of one round. mixed = by luck. The last player of the round before does not begin the new round */
export const round = (n, last, mixed, r) => { const L = Array.from({ length: n }, (_, i) => i); if (!mixed) return L; for (let i = n - 1; i > 0; i--) { const j = r(i + 1); [L[i], L[j]] = [L[j], L[i]]; } if (n > 1 && L[0] === last) { const j = 1 + r(n - 1); [L[0], L[j]] = [L[j], L[0]]; } return L; };
/* names from a text: one in each line, or with commas between them */
export const people = (t, most = 30) => { let L = String(t || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean); if (L.length === 1) L = L[0].split(/[,;]/).map(s => s.trim()).filter(Boolean); return L.slice(0, most).map(s => s.slice(0, 40)); };
/* the time that a card gives: "for 20 seconds", "in one minute" -> seconds, or 0 */
export const timeOf = t => { const m = /(\d+) seconds/i.exec(t); return m ? +m[1] : /\b(one|a)[ -]minute\b/i.test(t) ? 60 : 0; };
