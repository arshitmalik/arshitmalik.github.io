/* Calendar days as whole numbers. Day 0 is 1 January 1970. No clock & no time zone take part, so summer time cannot move a day.
   All years use today's calendar (the Gregorian one), also the years before it was made. A date is [year, month 1 to 12, day]. */
export const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const leap = y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
export const mlen = (y, m) => m === 2 ? (leap(y) ? 29 : 28) : 30 + ((m + (m > 7 ? 1 : 0)) & 1);
const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
/* days from 1 January of the year 1 to 1 January of the year y */
const before = y => { const p = y - 1; return 365 * p + Math.floor(p / 4) - Math.floor(p / 100) + Math.floor(p / 400); };
/* the number of a day: how many days after 1 January 1970 it lies (719,162 days lie between the year 1 & 1970) */
export const dn = a => before(a[0]) + CUM[a[1] - 1] + (a[1] > 2 && leap(a[0]) ? 1 : 0) + a[2] - 1 - 719162;
export const ymd = n => { let y = Math.floor((n + 719162) / 365.2425) + 1; while (dn([y, 1, 1]) > n) y--; while (dn([y + 1, 1, 1]) <= n) y++; let r = n - dn([y, 1, 1]), m = 1; while (r >= mlen(y, m)) r -= mlen(y, m++); return [y, m, r + 1]; };
/* the day of the week, 0 = Sunday. 1 January 1970 was a Thursday */
export const wd = n => ((n % 7) + 11) % 7;
export const ok = a => !!a && a.length === 3 && a.every(Number.isInteger) && a[1] >= 1 && a[1] <= 12 && a[2] >= 1 && a[2] <= mlen(a[0], a[1]);
const two = n => String(n).padStart(2, '0');
export const iso = a => (a[0] < 0 ? '-' : '') + String(Math.abs(a[0])).padStart(4, '0') + '-' + two(a[1]) + '-' + two(a[2]);
/* reads 2026-08-15, the form in which a date field keeps its day */
export const read = s => { const m = /^(-?\d{1,6})-(\d\d)-(\d\d)$/.exec(String(s == null ? '' : s).trim()), a = m ? [+m[1], +m[2], +m[3]] : null; return ok(a) ? a : null; };
/* the day in a date field of the kit, read from its text & not from a clock */
export const of = f => read(f && f.input ? f.input.value : f);
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
/* 'Saturday, 15 August 2026' (long), '15 August 2026' (mid), 'Sat, 15 Aug 2026' (short), '15 Aug 2026' (tiny) */
export const say = (a, how = 'long') => { const w = WD[wd(dn(a))], m = MO[a[1] - 1]; return how === 'long' ? w + ', ' + a[2] + ' ' + m + ' ' + a[0] : how === 'mid' ? a[2] + ' ' + m + ' ' + a[0] : how === 'short' ? w.slice(0, 3) + ', ' + a[2] + ' ' + m.slice(0, 3) + ' ' + a[0] : a[2] + ' ' + m.slice(0, 3) + ' ' + a[0]; };
/* k months later (or earlier). A day that the new month does not have becomes its last day; with fwd it becomes the first day of the month after */
export const addM = (a, k, fwd) => { const t = a[0] * 12 + a[1] - 1 + k, y = Math.floor(t / 12), m = t - y * 12 + 1, L = mlen(y, m); return a[2] <= L ? [y, m, a[2]] : fwd ? ymd(dn([y, m, L]) + 1) : [y, m, L]; };
/* the time from day a to a later day b as [years, months, days, all months]: as many whole months as fit, then the days that are left */
export const span = (a, b, fwd) => { let M = (b[0] - a[0]) * 12 + b[1] - a[1]; while (dn(addM(a, M, fwd)) > dn(b)) M--; return [Math.floor(M / 12), M % 12, dn(b) - dn(addM(a, M, fwd)), M]; };
/* the birthday in the year y */
export const bday = (a, y, fwd) => a[1] === 2 && a[2] === 29 && !leap(y) ? (fwd ? [y, 3, 1] : [y, 2, 28]) : [y, a[1], a[2]];
/* the first birthday on or after the day t */
export const nextB = (a, t, fwd) => { let b = bday(a, t[0], fwd); if (dn(b) < dn(t)) b = bday(a, t[0] + 1, fwd); return b; };
export const doy = a => dn(a) - dn([a[0], 1, 1]) + 1;
/* ISO 8601: weeks begin on Monday, week 1 is the week with the first Thursday. Gives [year of the week, week, day 1 to 7] */
export const isoWeek = n => { const k = (wd(n) + 6) % 7, th = n - k + 3, y = ymd(th)[0]; return [y, Math.floor((th - dn([y, 1, 1])) / 7) + 1, k + 1]; };
export const isoWeeks = y => isoWeek(dn([y, 12, 28]))[1];
/* the Monday of an ISO week */
export const isoStart = (y, w) => { const j = dn([y, 1, 4]); return j - (wd(j) + 6) % 7 + 7 * (w - 1); };
/* the count used in North America & in spreadsheets: weeks begin on Sunday (first = 0), week 1 is the week with 1 January */
export const usWeek = (n, first = 0) => { const y = ymd(n)[0], j = dn([y, 1, 1]); return [y, Math.floor((n - j + (wd(j) - first + 7) % 7) / 7) + 1]; };
/* working days from day a to day b, both counted. off = days of the week that are free (0 = Sunday), H = numbers of free days */
export const work = (a, b, off = [0, 6], H = []) => { if (b < a) return 0; const free = new Set(off), n = b - a + 1, full = Math.floor(n / 7); let c = full * (7 - free.size); for (let i = a + full * 7; i <= b; i++) if (!free.has(wd(i))) c++; for (const x of new Set(H)) if (x >= a && x <= b && !free.has(wd(x))) c--; return c; };
/* the day that lies k working days after day a (before it when k is negative). Day a itself is not counted. null when no day of the week is left to work */
export const workAdd = (a, k, off = [0, 6], H = []) => { const free = new Set(off), hol = new Set(H); if (free.size >= 7 || !Number.isFinite(k)) return null; let n = a, left = Math.min(Math.abs(Math.trunc(k)), 400000); const s = k < 0 ? -1 : 1; while (left > 0) { n += s; if (!free.has(wd(n)) && !hol.has(n)) left--; } return n; };
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
/* a date that a person typed: 2026-12-25, 25/12/2026, 25.12.26, 25 Dec 2026, Dec 25, 2026. us: the month stands first in 12/25/2026. y0: the year when none is typed */
export const typed = (s, us, y0 = today()[0]) => {
  s = String(s || '').trim().toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/\s+/g, ' '); const yr = t => t == null ? y0 : t.length === 2 ? 2000 + +t : +t; let m, a = null;
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s))) a = [+m[1], +m[2], +m[3]];
  else if ((m = /^(\d{1,2})[-/. ](\d{1,2})(?:[-/. ](\d{4}|\d{2}))?$/.exec(s))) { a = [yr(m[3]), us ? +m[1] : +m[2], us ? +m[2] : +m[1]]; if (!ok(a)) a = [a[0], a[2], a[1]]; }
  else if ((m = /^(\d{1,2})[ -]?([a-z]{3})[a-z]*\.?,?[ -]?(\d{4}|\d{2})?$/.exec(s)) && MON[m[2]]) a = [yr(m[3]), MON[m[2]], +m[1]];
  else if ((m = /^([a-z]{3})[a-z]*\.? ?(\d{1,2})(?:,? (\d{4}|\d{2}))?$/.exec(s)) && MON[m[1]]) a = [yr(m[3]), MON[m[1]], +m[2]];
  return ok(a) ? a : null;
};
/* '3 years, 2 months & 5 days' from [3, 2, 5]; parts that are 0 are left out */
export const words = (L, names = ['year', 'month', 'day']) => { const P = L.slice(0, names.length).map((v, i) => v ? v.toLocaleString('en') + ' ' + names[i] + (v === 1 ? '' : 's') : '').filter(Boolean); return !P.length ? '0 ' + names[names.length - 1] + 's' : P.length === 1 ? P[0] : P.slice(0, -1).join(', ') + ' & ' + P[P.length - 1]; };
/* the same day in the old (Julian) calendar, in which every 4th year was a leap year */
export const julian = n => { const z = n + 719164, c = Math.floor(z / 1461), r = z - c * 1461, yi = Math.min(3, Math.floor(r / 365)), y = c * 4 + yi + 1; let d = r - yi * 365, m = 1; const L = k => k === 2 ? (y % 4 === 0 ? 29 : 28) : 30 + ((k + (k > 7 ? 1 : 0)) & 1); while (d >= L(m)) d -= L(m++); return [y, m, d + 1]; };
