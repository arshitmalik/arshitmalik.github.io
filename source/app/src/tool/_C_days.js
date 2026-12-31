/* Time at one employer, for the pages about the money at the end of a job */
const D = 864e5, noon = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12);
/* n years after a day. 29 February becomes 1 March in a year without it */
export const plusYears = (t, n) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear() + n, d.getUTCMonth(), d.getUTCDate(), 12); };
/* from the first to the last day of work, both days count. off = days that do not count. -> { y: years with a part, full, rest: days, days } */
export const span = (a, b, off = 0) => { const s = noon(a), e = noon(b) + D - Math.max(0, Math.round(off || 0)) * D; if (e <= s) return { y: 0, full: 0, rest: 0, days: 0, s, e }; let n = new Date(e).getUTCFullYear() - new Date(s).getUTCFullYear(); while (n > 0 && plusYears(s, n) > e) n--; const base = plusYears(s, n), next = plusYears(s, n + 1), rest = Math.round((e - base) / D); return { y: n + rest / Math.round((next - base) / D), full: n, rest, days: Math.round((e - s) / D), s, e }; };
/* the last day of work with which n years are complete */
export const dayOf = (a, n, off = 0) => new Date(plusYears(noon(a), n) - D + Math.max(0, Math.round(off || 0)) * D);
export const sayDay = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const saySpan = p => p.full + (p.full === 1 ? ' year' : ' years') + (p.rest ? ' & ' + p.rest + (p.rest === 1 ? ' day' : ' days') : '');
/* for the small tests: '2020-01-31' */
export const at = s => { const [y, m, d] = s.split('-'); return new Date(+y, m - 1, +d, 12); };
