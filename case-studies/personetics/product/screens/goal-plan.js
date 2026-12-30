// The numbers behind a saving goal: amount, date and monthly amount always agree, and never take the account under zero.
// Months are counted as one number (year * 12 + month), so they can be added and compared.
export const usd = n => (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US");
const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthNames = NAMES;
export const monthLabel = m => NAMES[m % 12].slice(0, 3) + " " + Math.floor(m / 12);
export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k]);

export function goalPlan(d) {
  const at = iso => { const [y, m] = iso.split("-").map(Number); return y * 12 + m - 1; };
  const first = at(d.firstTransfer), now = at(d.today), last = now + d.years * 12, most = d.lowestBefore;
  const transfers = date => date - first + 1;
  const P = {
    now, last, most, step: d.step,
    monthlyFor: (amount, date) => transfers(date) > 0 ? Math.ceil(amount / transfers(date)) : Infinity,
    dateFor: (amount, monthly) => first + Math.ceil(amount / monthly) - 1,
    lowest: monthly => d.lowestBefore - monthly,
    fits: (amount, date) => P.monthlyFor(amount, date) <= most,
    earliest: amount => P.dateFor(amount, most),
    // Where the date step opens: the first date that asks for no more than a comfortable month, and never the whole goal in one transfer
    opening: amount => Math.min(last, Math.max(first + 1, P.dateFor(amount, Math.min(d.comfortable, most)))),
    mostAmount: most * transfers(last),
    // The slider's ends: the slowest pace that still ends inside the wheel, and a stretch past the most she can spare, where it stops her
    range(amount) {
      const slowest = Math.ceil(amount / transfers(last)), step = amount >= 100 ? d.step : 1;
      const min = Math.min(amount, Math.ceil(slowest / step) * step), max = Math.min(amount, Math.ceil(most / .85 / step) * step);
      return { min, max: Math.max(min, max), step };
    }
  };
  return P;
}
