# Developer Portfolio

A portfolio for the GitHub account `saikr72`, with five case studies covering the other projects in this workspace. Each case study contains a screenshot, a design decision and locally verified behavior. Case study fragments such as `#laravel-audit-queue-monitor` link directly to the relevant project.

## Run locally

From this project directory with Docker Desktop running:

```powershell
docker compose up --build --wait
```

Open http://127.0.0.1:8085. The health endpoint is http://127.0.0.1:8085/health. Optionally copy `.env.example` to `.env` and change `HOST_PORT`. Stop with `docker compose down`.

## Verify

Use Node 24.18.0. Run `npm ci`, `npm run lint`, `npm test` and `npm run build`. Run `npm start` for a host preview. With one preview running, run `node scripts/browser-smoke.mjs`. On Windows, set `$env:BROWSER_CHANNEL = 'msedge'` to use installed Edge. Otherwise install Playwright Chromium with `npx --no-install playwright-core install chromium`. Set `APP_URL` if using a custom port.

The site is static and needs no database, account, API key or analytics service. The case studies and screenshots are packaged in this repository. The GitHub profile link is public. The project previews run locally.
