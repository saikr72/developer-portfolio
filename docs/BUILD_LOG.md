# Build log

## 2026-12-05

- Passed TypeScript and server syntax checks, both static HTTP tests, and the Vite production build.
- Built and started the Docker service. Its health endpoint returned HTTP 200.
- Headless Edge verified five rendered screenshots, every project filter, project disclosures, a direct project link, the GitHub profile link and a 390 px viewport.
- With JavaScript disabled, all five project articles remained visible. Captured the complete portfolio screen.
- Git ignores local environment files, dependencies, npm cache and build output. GitHub Actions is configured. The checks above ran locally.

## Supply Desk v0.2.0 feature

The first case study uses the release dashboard, scorecard and audit timeline with synthetic data. Both public GitHub links returned HTTP 200 without credentials. Lint, two Node tests, Vite production build, isolated Compose health and Edge browser checks passed. Checked all seven images, filters, project deep links, both Supply Desk URLs, 390px layout and native expansion without JavaScript. The 17 tests described in the case study belong to Supply Desk.
