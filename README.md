# Keyframe Studio

Keyframe Studio is an inquiry-only creative studio site with two clearly separated services:

- **Remote / worldwide:** podcast editing and captioned short-form clips, priced in USD.
- **Addis Ababa:** real estate photography, cinematic walkthroughs, and listing reels, priced in ETB.

The public site writes no inquiry data. Visitors email `keyframestudio27@gmail.com`. There is no checkout, invoicing, customer account, or automatic renewal.

**Live site:** [https://nategoit.github.io/Keyframe/](https://nategoit.github.io/Keyframe/)

GitHub Pages serves this project repository from the `main` branch root at that subpath. Internal links are relative (`./`, `./podcast.html`, `./production.html`) so pages, styles, scripts, media, and captions resolve both locally and on Pages.

## Pages

- [`index.html`](./index.html) — service chooser, Dejaf TV long-form proof, and a keyboard-operable project timeline.
- [`podcast.html`](./podcast.html) — remote podcast packages in USD, with published Dejaf episodes and labelled editing demonstrations.
- [`production.html`](./production.html) — Addis Ababa real estate packages in ETB.

Shared assets: `style.css`, `site.js` (copy-to-clipboard and click-to-load YouTube), `home.js` (timeline), `media/`, `sitemap.xml`, `robots.txt`, and `og-image.png`. `.nojekyll` keeps GitHub Pages from running Jekyll on the static files.

## Verify locally

```bash
node --test
python3 -m http.server 8080
```

Then open [http://localhost:8080/](http://localhost:8080/). The inquiry pages are dependency-free HTML/CSS/JS. Historical checkout examples stay under `tests/fixtures/checkout` and are not part of the public site. Billing tests use mock provider replies.

## Billing foundation and gates

- `billing/chapa.mjs` is a server-only Chapa hosted **ETB sandbox** adapter. It is not wired to the static site. It only accepts test keys and verifies status, exact amount, currency, reference and mode before the atomic storage callback may record a verified payment. Test provider replies must be confirmed against an actual Chapa sandbox account.
- `billing/schema.sql` is the proposed persistent invoices/service-period model. It is not provisioned. The payment callback must load the invoice by server reference, constrain updates to the sandbox and handle duplicates atomically. The client portal requires customer identity and row-level ownership checks; add authenticated server endpoints, rate limits, audit logs, and webhook authentication before deploying for clients.
- Before live checkout: choose a merchant provider and verify business approval, enabled methods, settlement currency, price/tax/discount rules, and policies. Store secrets server-side only. Test the provider's real sandbox, failed and pending payments, retries, duplicate callbacks, and support/refund flows. Test private access separately from real customer accounts. Do not send keys by chat.
- Chapa's documented hosted checkout can be evaluated for local one-time and customer-initiated invoice payments. Chapa support for auto-renew was not verified. Arifpay advertises recurring billing; verify merchant eligibility, available payment rails, cancellation and documented API before selecting it. Keep FX settlement and international recurring separate until a provider confirms the Keyframe Studio account can use them.
- Add only user-cleared portfolio footage when available. The live packages show owner-authorized indicative pricing with inquiry-only booking, and illustrations are identified as such.

Official docs:

- https://developer.chapa.co/integrations/accept-payments
- https://developer.chapa.co/integrations/verify-payments
- https://developer.chapa.co/integrations/webhooks
- https://arifpay.net/Gateway

See `CHANGES.md` for this revision.
