/** Works out what a buyer wants. Anything not clearly one of these goes to the owner. */
const INTENTS = [
  ['legal', /\b(lawyer|attorney|sue|police|fraud|scam|injur|burn(ed|t)|allerg|unsafe|recall|negative feedback)/i],
  ['address', /\b(wrong|change|update|different|new|correct)\b.{0,30}\baddress\b|\baddress\b.{0,30}\b(wrong|change|update|incorrect)/i],
  ['cancel', /\bcancel/i],
  ['problem', /\b(broken|damaged|defective|faulty|doesn'?t work|does not work|not working|stopped working|wrong (item|size|colou?r|one)|missing (part|piece)|not as described|refund|return)\b/i],
  ['tracking', /\b(where('?s| is| are)|track(ing)?|ship(ped|ping)?|deliver(y|ed)?|arriv(e|ed|ing|al)|haven'?t received|not received|when will)\b/i],
  ['thanks', /^\W*(thanks?( you| so much| a lot)*|thank you.{0,40}|great|perfect|ok(ay)?|got it|awesome)\W*$/i],
];
export const intentOf = (text) => INTENTS.find(([, re]) => re.test(text))?.[0] ?? 'other';

export const FAULT_REASONS = new Set(['ARRIVED_DAMAGED', 'ARRIVED_LATE', 'DEFECTIVE_ITEM', 'DIFFERENT_FROM_LISTING', 'EXPIRED_ITEM', 'MISSING_PARTS', 'NOT_AS_DESCRIBED', 'ORDERED_DIFFERENT_ITEM']);

export function replyFor(intent, { purchase, order, s }) {
  const sign = `\n\n${s.storeName}`;
  if (intent === 'tracking') {
    if (!order) return null;
    if (purchase?.tracking) return `Hi, your order is on its way with ${purchase.carrier}, tracking number ${purchase.tracking}. New parcels can take a few days to show movement. If it has not arrived by the last delivery date on your eBay order, tell us and we will put it right.${sign}`;
    const by = order.ship_by ? ` It is due to ship by ${new Date(order.ship_by).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}.` : '';
    return `Hi, your order is being prepared.${by} Tracking will appear on your eBay order as soon as it ships.${sign}`;
  }
  if (intent === 'problem') return order ? `Hi, we are sorry about that and will put it right. Please open your eBay purchase history, choose this item, and select "Return this item" with the reason and a photo if you can. That lets us handle your refund properly.${sign}` : null;
  return null;
}
