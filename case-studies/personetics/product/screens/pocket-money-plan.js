// The rules behind Pocket money: where the balance to keep stands against her normal, and what the settings add up to.
// d: the "plan" of a data set.
export function pocketMoneyPlan(d) {
  const zone = keep => !keep ? "empty" : keep > d.most ? "over" : keep > d.normal[1] ? "above" : keep < d.normal[0] ? "below" : "fits";
  return {
    recommended: d.recommended, most: d.most, zone,
    // on: the keys of the settings that are on. Rounded to ten, the amounts are estimates
    saved(months, on, keep) {
      const month = on.reduce((sum, key) => sum + d.perMonth[key], 0) * (zone(keep) === "above" ? d.slower : 1);
      return Math.round(month * months / 10) * 10;
    }
  };
}
