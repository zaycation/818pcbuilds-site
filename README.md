# 818 PC Builds

Website for 818 PC Builds: custom PC builds, upgrades and repairs in Woodland Hills, CA.

Live at **https://818pcbuilds.com** (once DNS is connected).

## What's here

| File | What it is |
| --- | --- |
| `public/index.html` | The whole site: one self-contained page |
| `public/favicon.png`, `public/apple-touch-icon.png` | Browser tab and phone home-screen icons |
| `public/og.png` | Preview image when the link is shared |
| `public/images/` | Build photos go here |
| `wrangler.jsonc` | Cloudflare Worker config: serves `public/` |
| `tests/site.spec.js` | Playwright smoke tests |
| `.github/workflows/ci.yml` | Runs the tests on every PR and push to `main` |

## Deploys

Hosted as a **Cloudflare Worker** (static assets), connected to this repo with Workers Builds:

- Push or merge to `main` → deploys to production.
- Other branches → preview versions.
- Build settings: build command **empty**, deploy command `npx wrangler deploy` (the default). Only `public/` is served.

## Running the tests locally

```bash
npm install
npx playwright install chromium
npx playwright test
```

## Before going live

- [ ] Replace `[your number]` and `[your email]` in `public/index.html`
- [ ] Add build photos to `public/images/` and swap the photo placeholders
- [ ] Set `FORM_ENDPOINT` in `public/index.html` to the Formspree form URL
- [ ] Branch protection on `main`: require the "Site checks" workflow to pass
