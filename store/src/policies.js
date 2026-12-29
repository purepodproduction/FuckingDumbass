import { escapeHtml } from './content.js';

/** Request bodies for the four eBay business policies this store needs. */
export function ebayPolicies(s, marketplaceId) {
  const base = { marketplaceId, categoryTypes: [{ name: 'ALL_EXCLUDING_MOTORS_VEHICLES' }] };
  const shipping = (name, code, description) => ({
    ...base, name, description, handlingTime: { unit: 'DAY', value: s.handlingDays },
    shippingOptions: [{ optionType: 'DOMESTIC', costType: 'FLAT_RATE', shippingServices: [{ sortOrder: 1, shippingServiceCode: code, freeShipping: true, shippingCost: { value: '0.00', currency: 'USD' } }] }],
  });
  return {
    policyShipUS: { kind: 'fulfillment', body: shipping('Autopilot free shipping (US stock)', 'ShippingMethodStandard', 'Free standard shipping from a US warehouse.') },
    policyShipCN: { kind: 'fulfillment', body: shipping('Autopilot free shipping (overseas stock)', 'EconomyShippingFromOutsideUS', 'Free economy shipping from an overseas warehouse.') },
    policyPayment: { kind: 'payment', body: { ...base, name: 'Autopilot immediate payment', immediatePay: true } },
    policyReturn: {
      kind: 'return',
      body: { ...base, name: `Autopilot ${s.returnDays} day returns`, returnsAccepted: true, returnPeriod: { unit: 'DAY', value: s.returnDays }, refundMethod: 'MONEY_BACK', returnShippingCostPayer: 'BUYER' },
    },
  };
}

const PAGES = {
  shipping: ['Shipping policy', (s) => [
    ['Processing', `Orders are sent within ${s.handlingDays} business days of cleared payment.`],
    ['Delivery', `Items ship free from supplier warehouses in the United States${s.allowOverseas ? ' or overseas. The item location and delivery estimate on each listing show which applies; overseas items take longer' : ''}.`],
    ['Tracking', 'Every order ships with tracking, which appears in your eBay purchase history.'],
    ['Where we ship', `We ship to: ${s.shipToCountries}. We can only deliver to the address on the eBay order.`],
    ['Late or missing parcels', 'Message us through eBay. If a parcel is lost, we refund it. eBay Money Back Guarantee also applies.'],
  ]],
  returns: ['Returns and refunds', (s) => [
    ['Return window', `You can return items within ${s.returnDays} days of delivery. Open the return from your eBay purchase history.`],
    ['Changed your mind', 'The item must be unused and in its original condition. You pay return postage.'],
    ['Faulty, damaged or wrong item', 'We refund you in full. For some items we will not ask for the item back.'],
    ['Refund timing', 'Refunds go to your original payment method once approved, or once a return reaches us. Your bank may need a few more days.'],
    ['Cancellations', 'You can cancel for a full refund until the order has been sent to the warehouse.'],
  ]],
  terms: ['Terms of sale', (s) => [
    ['Who you are buying from', `These terms cover purchases from ${s.storeName} on eBay. eBay's User Agreement also applies and takes priority where they differ.`],
    ['Fulfilment', 'Some orders are shipped directly to you by our suppliers. We remain your seller and are responsible for the item, delivery and returns.'],
    ['Prices and stock', 'Prices and stock change. If an item cannot be supplied, we cancel the order and refund you in full.'],
    ['Product use', 'Use items as described in the listing and any enclosed instructions.'],
    ['Your rights', 'Nothing here limits rights you have under consumer law where you live.'],
  ]],
  privacy: ['Privacy policy', (s) => [
    ['What we receive', 'When you buy, eBay gives us your eBay username, name, delivery address, phone number where supplied, order details and messages.'],
    ['How we use it', 'Only to deliver your order, answer you, handle returns and keep the records the law requires.'],
    ['Who sees it', 'eBay, and the supplier and carrier delivering your order, who may be outside your country. We do not sell your data or use it for advertising.'],
    ['How long we keep it', 'Delivery details are erased when eBay tells us an account has been closed, or when you ask us to.'],
    ['Your choices', 'Ask to see, correct or erase your data by messaging us through eBay.'],
  ]],
};
export const PAGE_NAMES = Object.fromEntries(Object.entries(PAGES).map(([k, [title]]) => [k, title]));

export function policyPage(name, s) {
  const [title, sections] = PAGES[name];
  const mail = s.supportEmail ? `<p>Contact: ${escapeHtml(s.supportEmail)}</p>` : '';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title} · ${escapeHtml(s.storeName)}</title>
<style>body{font:17px/1.6 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:3rem 1.25rem;color:#1d2521}h1{line-height:1.2}h2{font-size:1.05rem;margin:1.8rem 0 .2rem}p{margin:0 0 .6rem}nav a{margin-right:1rem;color:#0b5c43}</style>
<p>${escapeHtml(s.storeName)}</p><h1>${title}</h1>${sections(s).map(([h, p]) => `<h2>${h}</h2><p>${escapeHtml(p)}</p>`).join('')}${mail}
<nav><p>${Object.entries(PAGE_NAMES).map(([k, t]) => `<a href="/policies/${k}">${t}</a>`).join('')}</p></nav></html>`;
}
