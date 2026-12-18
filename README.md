# Developer Portfolio

[Browse the live portfolio](https://saikr72.github.io/developer-portfolio/) · [Supply Desk case study](https://saikr72.github.io/developer-portfolio/#b2b-procurement-rfq-engine)

A portfolio for the GitHub account `saikr72`, with five case studies covering the other projects in this workspace. Each case study contains a screenshot, a design decision and locally verified behavior. Case study fragments such as `#laravel-audit-queue-monitor` link directly to the relevant project.

## Run locally

From this project directory with Docker Desktop running:

```powershell
docker compose up --build --wait
```

Open http://127.0.0.1:8085. The health endpoint is http://127.0.0.1:8085/health. Optionally copy `.env.example` to `.env` and change `HOST_PORT`. Stop with `docker compose down`.

## Verify

Use Node 24.18.0. Run `npm ci`, `npm run lint`, `npm test` and `npm run build`. Run `npm start` for a host preview. With one preview running, run `node scripts/browser-smoke.mjs`. On Windows, set `$env:BROWSER_CHANNEL = 'msedge'` to use installed Edge. Otherwise install Playwright Chromium with `npx --no-install playwright-core install chromium`. Set `APP_URL` if using a custom port.

## GitHub Pages

After verification passes on a push to main, GitHub Actions builds with `npm run build -- --base /developer-portfolio/` and publishes only `dist`. Pull requests run verification without deploying. The hosted portfolio includes screenshots and case studies. The applications themselves run separately.

To check the published site, set `APP_URL` to the live portfolio URL and `STATIC_SITE=1` before running the browser smoke test. This skips the local Node server's health endpoint.
