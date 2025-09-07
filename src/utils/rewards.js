// src/utils/rewards.js

/**
 * Parse "YYYY-MM-DD" as a LOCAL date (avoid UTC shift).
 * Uses noon to be extra safe around DST boundaries.
 * @param {string} dateStr
 * @returns {Date}
 */
function parseLocalDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  // noon avoids weird DST edges; month is 0-based
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/**
 * Calculate reward points for a single transaction amount.
 * @param {number} amount
 * @returns {number}
 */
export function calcPoints(amount) {
  const dollars = Math.floor(Number(amount) || 0); // use whole dollars
  if (dollars <= 0) return 0;
  const over100 = Math.max(0, dollars - 100);
  const between50And100 = Math.max(0, Math.min(dollars, 100) - 50);
  return over100 * 2 + between50And100;
}

/**
 * Group transactions by customer and by month (YYYY-MM) using LOCAL time.
 * @param {Array} txns
 */
export function aggregate(txns) {
  const byCustomerMonth = {};
  const totals = {};
  for (const t of txns) {
    const dt = parseLocalDate(t.date);
    const ym = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    const pts = calcPoints(t.amount);
    byCustomerMonth[t.customerId] ??= {};
    byCustomerMonth[t.customerId][ym] =
      (byCustomerMonth[t.customerId][ym] ?? 0) + pts;
    totals[t.customerId] = (totals[t.customerId] ?? 0) + pts;
  }
  return { byCustomerMonth, totals };
}

/**
 * Filter to the last N months, anchored to the dataset's latest LOCAL date.
 * @param {Array} txns
 * @param {number} months
 */
export function filterLastNMonths(txns, months = 3) {
  if (!txns.length) return txns;

  // latest LOCAL date in the dataset
  const latest = txns.reduce((max, t) => {
    const time = parseLocalDate(t.date).getTime();
    return Math.max(max, time);
  }, 0);

  const latestDate = new Date(latest);
  const end = new Date(
    latestDate.getFullYear(),
    latestDate.getMonth(),
    latestDate.getDate(),
    23,
    59,
    59,
    999
  );
  const start = new Date(
    end.getFullYear(),
    end.getMonth() - (months - 1),
    1,
    0,
    0,
    0,
    0
  );

  return txns.filter((t) => {
    const d = parseLocalDate(t.date);
    return d >= start && d <= end;
  });
}
