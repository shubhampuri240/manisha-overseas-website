# Manisha Overseas — Customer Photo Virtual Try-On

**Branch:** `staging` only. Public `main` is untouched.

## What is working now
- `virtual-try-on.html` is a customer-facing fitting-room UI, not a Colab research demo.
- Visitor selects one of **seven genuine Manisha garment reference photographs**.
- Visitor uploads **her own** portrait/full-body image (JPG/PNG/WebP <= 10 MB). There is no stock body/model on the page.
- Browser validates dimensions, resizes the photo locally to max 1600 × 2000 and converts to JPEG (removing image EXIF metadata in the exported canvas image), shows a local preview, and allows removal.
- Visitor must affirm adult/permission/AI-processing consent.
- When properly configured: Cloudflare Turnstile checks human verification, then a secure Cloudflare Worker starts a FASHN Try-On Max job and polls for the result.
- Generated image can be downloaded locally. No input is stored in GitHub, localStorage, or a Manisha database.
- Product choices and request buttons link to existing wholesale enquiry.
- Existing Dress Studio selected-style state links to `virtual-try-on.html?style=...`.
- Homepage and collections index now link to this page.

### IMPORTANT: AI GENERATION IS NOT LIVE
FASHN API credentials, a Cloudflare Worker deployment, a Cloudflare Turnstile key pair and successful live testing are **not present**. The public `assets/tryon-config.js` has empty strings for `apiBase` and `turnstileSiteKey`. Accordingly the **Generate** button remains **disabled** and explains that the backend is not connected. The page **does not pretend** to put the visitor into a dress without an actual AI result.

**Do not publish as a completed/working virtual try-on service until the steps below and real photo tests succeed.**

## Finish the connection (one-time setup)

1. **Get a FASHN API key** at https://app.fashn.ai. Ensure a funded account with credits for `tryon-max`. This provider charges usage fees.
2. **Create Cloudflare account** and a Turnstile widget for the exact website hostnames, e.g. `shubhampuri240.github.io`. Obtain Turnstile *site key* (public) and *secret key* (private).
3. **Deploy secure Worker**: copy `backend/wrangler.toml.example` to `backend/wrangler.toml`. Verify `ALLOWED_ORIGINS`, `ALLOWED_TURNSTILE_HOSTNAMES`, and `PUBLIC_GARMENT_BASE_URL` point to your actual website. In the repository root run:

   ```bash
   npx wrangler login
   npx wrangler deploy --config backend/wrangler.toml
   npx wrangler secret put FASHN_API_KEY --config backend/wrangler.toml
   npx wrangler secret put TURNSTILE_SECRET_KEY --config backend/wrangler.toml
   npx wrangler secret put STATUS_SIGNING_SECRET --config backend/wrangler.toml
   ```

   For `STATUS_SIGNING_SECRET`, use a high-entropy randomly generated value (32 bytes or more). **Never commit any secret to GitHub**. If Wrangler prompts are unsuitable, configure secrets directly in Cloudflare's dashboard.
4. **Activate public configuration** in `assets/tryon-config.js` **on the intended branch**. Fill `apiBase` with the exact HTTPS Worker URL (e.g. `https://manisha-overseas-tryon.<account>.workers.dev` without trailing slash) and `turnstileSiteKey` with your public Cloudflare widget site key. **Never put the FASHN API key or Turnstile secret in this file.**
5. **Browser-test real photos** on supported devices: choose a style, upload an adult's consented full-body photo, complete Turnstile, generate, confirm the person appears in the selected dress and no other model is substituted, download, then remove the photo. Test failures, privacy controls, quality, and real costs.
6. **Production safeguards**: Apply Cloudflare WAF rules, rate limiting / abuse detection, an appropriate privacy notice/consent record and customer support process. Monitor credit spend and unexpected traffic. Use Turnstile and other protections even when the site is public.

## API + privacy details
Backend `backend/tryon-worker.js`:
- `POST /run`: exact-origin CORS, Turnstile verification, allowlisted original style code (not a client-provided URL), JPEG data URI, FASHN `tryon-max`, private `return_base64:true`.
- `GET /status`: only a short-lived HMAC-signed authorization token issued to that browser session can query its FASHN prediction. No raw provider credentials reach the browser.
- Personal inputs are submitted to FASHN only after explicit action; no customer image data is logged or saved by the Worker source.
- Base64 inputs are processed by FASHN with request cleanup subject to its policies. FASHN request metadata is retained; output base64 is available for 60 minutes. Consult https://docs.fashn.ai/api-overview/data-retention-privacy.
- The image is an AI visualization, **not** a real measurement, fit prediction, exact fabric simulation, proof of inventory, or final manufacturing specification.
- Customer input photo must be an adult and sent with authorization. Do not use someone else's photo without permission.

## Verification performed
- All seven dress options use local existing `assets/visuals/style-...` references.
- Frontend JavaScript syntax and CSS brace checks passed.
- Worker JavaScript syntax checked and server-side secret references inspected.
- Dress Studio selection updates try-on link dynamically; original seven catalogue references remain intact.
- No API keys are present in the public frontend.
- Original Schiffli homepage hero, collections, 3D gallery and cotton story remain intact on `staging`.

## Still to test
- No deployed Cloudflare Worker, no provider key or Turnstile setup, so no real AI output or billing test yet.
- Real browser screenshot checks and external photo/CDN availability.
- Server-side authentication/Turnstile handshake in the deployed environment and model accuracy.
- Live GitHub Pages publication branch. The public website may still serve `main`.

**This is an implemented frontend plus deployment-ready integration, not an operational AI try-on backend.**
