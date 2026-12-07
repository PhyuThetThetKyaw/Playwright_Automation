# SauceDemo · Playwright QA Portfolio

A TypeScript end-to-end automation project for [Swag Labs / SauceDemo](https://www.saucedemo.com/), the [Sauce Labs sample web application](https://github.com/saucelabs/sample-app-web). It tests a shopper's journey from login to purchase, including validation, cart persistence, and independently calculated order totals.

**20 scenarios · 4 browser profiles · Page Object Model · GitHub Actions · HTML & JUnit reports**

Latest local verification: **80/80 executions passed** on 27 October 2026. See the [verification record](docs/verification.md) for environment details and limits.

## Start here

Requires Node.js 24 or later and internet access. No paid service, private credentials, or application server is required.

```sh
npm ci
npx playwright install chromium firefox webkit
npm run typecheck
npm run test:smoke
```

On Linux, use `npx playwright install --with-deps chromium firefox webkit` to install browser system dependencies too.

```sh
npm test                 # All 20 scenarios × 4 profiles = 80 executions
npm run test:chromium    # All scenarios in Chromium
npm run test:headed      # Watch Chromium execute the scenarios
npm run test:ui          # Explore and debug using Playwright UI
npm run report          # Open the HTML report after a run
```

The first smoke run covers successful login, catalog display, adding products, and a complete purchase. It performs four tests in Chromium.

## What this demonstrates

| Area | Coverage |
| --- | --- |
| Authentication | Valid login, locked account, wrong password, missing fields, logout and client-side route guard |
| Catalog | Product count and price, four sorting modes, product detail consistency |
| Cart | Multiple products, item prices, removing the final item, persistence across reload/navigation |
| Checkout | Required customer fields, cancellation, item identity and quantity, subtotal, 8% demo tax, total, completion and cart cleanup |
| Browser coverage | Chromium, Firefox, WebKit, and Pixel 7 emulation in Chromium |
| Diagnostics | HTML report, JUnit XML, failure screenshots, retained traces and videos |

Pixel 7 is an emulated device profile, not a physical Android device. WebKit tests the engine used by Safari; it is not a run in the branded Safari application.

## Project structure

```text
├── .github/workflows/playwright.yml   # CI checks and report artifacts
├── docs/
│   ├── test-strategy.md               # Risks, traceability, scope and triage
│   └── portfolio-guide.md             # Interview walkthrough and CV wording
├── tests/
│   ├── data.ts                       # Public demo data and currency formatting
│   ├── fixtures.ts                   # Typed page objects and isolated login setup
│   ├── pages.ts                      # Login, shop and checkout interactions
│   └── specs/
│       ├── auth.spec.ts
│       ├── catalog.spec.ts
│       ├── cart.spec.ts
│       └── checkout.spec.ts
├── playwright.config.ts
└── tsconfig.json
```

## Design decisions

- **Each test owns its browser context.** Cookies, storage, and cart state are isolated; tests can run independently and in parallel. Login setup uses the normal UI rather than shared authentication files.
- **Page objects describe interactions; specs own assertions.** Failures remain readable in the test report. The login fixture checks its own prerequisite before a scenario runs.
- **Use roles and test attributes.** Roles exercise accessible names; SauceDemo's `data-test` attributes identify repeated products, totals, and status messages without coupling tests to CSS layout.
- **No fixed sleeps.** Playwright actionability checks and retrying locator assertions handle UI readiness. The sort tests read the catalog after the synchronous select action.
- **Wait for the destination screen.** Catalog and details reuse product-name attributes. The detail test waits for its unique Back button before reading the name and price, preventing a transient multi-element match during navigation.
- **Calculate money in integer cents.** The checkout test derives expected subtotal, rounded demo tax, and total from fixture prices rather than copying the displayed total.
- **Keep concurrency low.** Two workers limit traffic to this shared public demonstration site. CI retries once and preserves evidence; a retry pass should still be investigated as flaky.

## Reports and debugging

After a run, use `npm run report`. In CI, download the `playwright-report` artifact from the Actions run and extract it; run `npx playwright show-report path/to/playwright-report`.

- `playwright-report/` contains the browsable HTML report.
- `test-results/results.xml` provides machine-readable JUnit output.
- Failed tests retain their screenshot, trace, and video in `test-results/`.
- Open a failure trace with `npx playwright show-trace path/to/trace.zip`.
- Run one scenario with `npx playwright test --project=chromium --grep CHECK-01`.

## Continuous integration

The workflow runs on pushes to `main`/`master`, pull requests, and manual dispatch. It installs dependencies with `npm ci`, checks TypeScript, installs browser engines, runs all profiles, and uploads reports for 14 days. A workflow file is provided; a successful GitHub-hosted run can only be confirmed after uploading this repository to GitHub.

## Target configuration

The default URL is `https://www.saucedemo.com`. To test a compatible deployment, set `BASE_URL` in your shell. The project reads environment variables directly; it does not automatically load `.env` files.

```powershell
$env:BASE_URL = 'https://www.saucedemo.com'
npm run test:smoke
```

Public test accounts (`standard_user`, `locked_out_user`, password `secret_sauce`) are published on the target's login screen. Checkout uses fictional customer details and the site's simulated order process.

## Scope and limitations

This is a practice automation project against a third-party demo, not production work. Public-site availability and future UI/catalog changes can affect results. Product fixtures intentionally act as a contract for the current demo catalog. There is no backend API contract suite, payment integration, full accessibility audit, load test, or security assessment. The logout scenario checks visible client-side navigation behavior, not server-side authorization.

See [test strategy](docs/test-strategy.md) for case traceability and [portfolio guide](docs/portfolio-guide.md) for an interview walkthrough and CV examples.

## References

- [Sauce Labs sample application and source](https://github.com/saucelabs/sample-app-web)
- [Playwright best practices](https://playwright.dev/docs/best-practices)
- [Playwright browser projects](https://playwright.dev/docs/test-projects)
- [Playwright CI documentation](https://playwright.dev/docs/ci)
