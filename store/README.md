# eBay autopilot store

Finds what is selling, matches it with a supplier, cleans the photos, lists it on eBay after one approval, buys from the supplier when it sells, sends tracking, and handles buyers, returns and refunds.

## Try it (no accounts, no money)

    cd store
    npm install
    npm start

Open http://127.0.0.1:8080. Demo mode simulates eBay and the suppliers, sped up. Needs Node 22.13 or newer.

## What it does by itself

| Job | Every | What happens |
|---|---|---|
| Research | 12 hours | Reads units sold for your niches on eBay, plus best sellers of the Shopify stores you follow |
| Match | 6 hours | Searches your suppliers for the best sellers |
| List | 1 hour, and right after you approve | Creates listings and any missing eBay policies |
| Stock and price | 15 minutes | Copies supplier stock and cost to eBay. No stock at the supplier means no stock on eBay |
| Orders and buying | 5 minutes | Reads paid orders, checks price, stock and address again, buys from the supplier |
| Tracking | 1 hour | Sends tracking to the buyer |
| Customers | 10 minutes | Answers "where is my order", cancels unbought orders, handles returns and missing parcels |

It stops and asks you when an order would lose money or pass a limit, a refund is over your limit, a buyer asks something it does not understand, or a payment may or may not have gone through. It never repeats a purchase or refund on its own.

**Duplicates.** A product is refused if its title (ignoring colour, size and pack count) or its lead photo matches one you have, and checked again against everything live on your eBay account before listing. If the account cannot be read, nothing is listed.

**Photos.** Only pictures with a clean, light background are used. They are cropped, centred on pure white at 1600 x 1600, and shown to you before approval. Products with none are skipped. Text printed over the middle of a picture is not detected, so glance at the photos before approving.

## Going live

You need an always-on server with an https address. eBay collects the photos from it and sends it notices.

1. `cp .env.example .env`, then set `MODE=live`, `PUBLIC_URL`, `ADMIN_PASSWORD` and `HOST=0.0.0.0` (behind an https proxy such as Caddy). **Never commit `.env`; this repository is public.**
2. **eBay:** make an app at https://developer.ebay.com/my/keys. Set the accept address of its RuName to `PUBLIC_URL/connect/ebay` and the privacy policy to `PUBLIC_URL/policies/privacy`. Register `PUBLIC_URL/ebay/account-deletion` with your `EBAY_VERIFICATION_TOKEN` under Alerts and Notifications.
3. **AliExpress:** apply for a dropshipping app at https://openservice.aliexpress.com with callback `PUBLIC_URL/connect/aliexpress`, and save a payment method on the buying account.
4. **Alibaba:** make a buyer app at https://openapi.alibaba.com with callback `PUBLIC_URL/connect/alibaba`. Alibaba wants your first dropshipping order paid by hand on its site; after that the store pays by itself with `ALIBABA_PAYMENT`. Only products with a minimum order of one are used. If Alibaba asks for more than it quoted (duties, for example), the order is left unpaid and shown to you.
5. Start it: `docker build -t store . && docker run -d --restart unless-stopped --env-file .env -p 127.0.0.1:8080:8080 -v store-data:/data store`
6. Open Settings, enter your ship-from ZIP code, and connect the accounts. The eBay policies are created for you. eBay can take up to 24 hours to switch business policies on.
7. For the first day, set "Most spent per day" low and list a handful of products.

## Know before you go live

- **eBay's dropshipping rule.** Buying from another retailer or marketplace after a sale and shipping it to the buyer is not allowed, and that covers AliExpress. Dropshipping from a wholesale supplier you have an agreement with is allowed, so Alibaba is only safe with suppliers you have agreed terms with. https://www.ebay.com/help/selling/posting-items/setting-postage-options/drop-shipping?id=4176
- **Not yet tried with real accounts.** The eBay, AliExpress and Alibaba connections follow their official documents and are tested against simulated replies. Start with one cheap order.
- **New accounts have low selling limits.** When eBay says the limit is reached, the rest stay queued.
- **Import duty** on overseas items is not included in supplier prices the app can see. Set it under Pricing.
- The policy pages are plain-language templates, not legal advice.
- The data folder holds buyer addresses and account tokens. Keep it private and back it up.

## Tests

    npm test
