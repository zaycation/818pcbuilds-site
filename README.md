# 818 PC Builds

Website for 818 PC Builds: custom PC builds, upgrades and repairs in Woodland Hills, CA.

Live at **https://818pcbuilds.com** (once DNS is connected).

## What's here

| File | What it is |
| --- | --- |
| `index.html` | The whole site: one self-contained page |
| `favicon.png`, `apple-touch-icon.png` | Browser tab and phone home-screen icons |
| `og.png` | Preview image when the link is shared |
| `images/` | Build photos go here |
| `tests/site.spec.js` | Playwright smoke tests |
| `.github/workflows/ci.yml` | Runs the tests on every PR and push to `main` |

## Deploys

Hosted on **Cloudflare Pages**, connected to this repo:

- Push or merge to `main` → deploys to production.
- Any other branch or PR → gets its own preview URL.
- Pages settings: framework preset **None**, build command **empty**, output directory **`/`**.

## Running the tests locally

```bash
npm install
npx playwright install chromium
npx playwright test
```

## Before going live

- [ ] Replace `[your number]` and `[your email]` in `index.html`
- [ ] Add build photos to `images/` and swap the photo placeholders
- [ ] Set `FORM_ENDPOINT` in `index.html` to the Formspree form URL
- [ ] Branch protection on `main`: require the "Site checks" workflow to pass
