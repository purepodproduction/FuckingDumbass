export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** eBay charges its percentage on the total the buyer pays, sales tax included. */
const feeRate = (s) => (s.ebayFeePct / 100) * (1 + s.avgSalesTaxPct / 100) + s.adRatePct / 100;
const perOrderFee = (price) => (price <= 10 ? 0.3 : 0.4);

export const fees = (revenue, s) => round2(revenue * feeRate(s) + perOrderFee(revenue));
export const profit = (revenue, cost, s) => round2(revenue - cost - fees(revenue, s));

/** Lowest x.99 price that meets both the margin and the minimum dollar profit. */
export function targetPrice(landedCost, s) {
  const r = feeRate(s);
  const byMargin = (landedCost + 0.4) / (1 - r - s.marginPct / 100);
  const byProfit = (landedCost + 0.4 + s.minProfit) / (1 - r);
  const raw = Math.max(byMargin, byProfit, 0.99);
  const price = Math.floor(raw) + 0.99;
  return round2(price >= raw - 1e-9 ? price : price + 1);
}
