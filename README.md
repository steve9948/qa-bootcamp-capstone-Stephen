# QA Bootcamp Capstone: Release 2.4 (Search, Filter and Sort)
 
Automated and manual test suite for the Toolshop Release 2.4 search, filter and sort features, covering the UI (`https://practicesoftwaretesting.com/`) and the REST API (`https://api.practicesoftwaretesting.com/`).
 
## Prerequisites
 
Install these before you start:
 
- [Node.js](https://nodejs.org/) (LTS version)
- [Git](https://git-scm.com/)
 
## How to run the tests
 
1. Install dependencies and Chromium:
 
   ```bash
   npm install && npx playwright install chromium
   ```
 
2. Create your local `.env` file from `.env.example`:
 
   ```bash
   cp .env.example .env
   ```
 
   Playwright defaults to `https://practicesoftwaretesting.com/` for the UI and `https://api.practicesoftwaretesting.com` (or `API_BASE_URL`, if set) for API calls.
 
3. Run the Playwright test suite:
 
   ```bash
   npx playwright test --workers=2 --reporter=line
   ```
 
> **Warning:** Never commit `.env` or local secrets or tokens to Git. Keep `.env` ignored in `.gitignore`.
 
## Project structure
 
| Path | Purpose |
|---|---|
| `pages/search.page.ts` | Page object for the Toolshop search workflow (`SearchPage`), using role-based locators, populated-text readiness checks, response synchronisation, and non-blank and HTML-safety checks |
| `tests/s1-s21-s22-search.spec.ts` | Automated S1, S21 and S22 UI and API cross-check tests for case-insensitive search and substring matching (PO1, PO2) |
| `tests/s14-special-chars.spec.ts` | Automated S14 UI edge-input tests (`%`, `'`, `"`, `<b>x</b>`, and a 250-character input) verifying a non-blank page and no rendered HTML tags (PO5, PO9) |
| `tests/s15-s16-api-contracts.spec.ts` | Automated API contract checks for S16 (an out-of-range page returns empty `data: []` without a 5xx) and S15 (`test.fail()` tracking DEF-01 / A15) |
| `tests/s23-whitespace-search.spec.ts` | Automated S23 UI and API tests for leading and trailing spaces and spaces-only search queries (PO3, PO4) |
| `tests/s24-price-sort-api.spec.ts` | Automated S24 API test verifying that `GET /products` price sorting (`price,asc` and `price,desc`) holds across pages (PO8, A16) |
| `tests/smoke.spec.ts` | Starter home-page smoke test |
| `docs/test-plan.md` | Release 2.4 test plan: Product Owner answers (PO1 to PO10), open assumptions (A1 to A19), risk ranking, scenarios (S1 to S24), and execution log |
| `docs/defects.md` | Confirmed and suspected defect log, including DEF-01 for S15 |
 
## What the suite covers (and what it doesn't)
 
### Covered (automated)
 
- Search case-insensitivity (S1, S21) and substring matching (S22) in the UI, cross-checked against `GET /products/search`.
- Leading, trailing and spaces-only input (S23), and special characters or long strings (S14), keeping the UI non-blank without rendering raw HTML (`<b>x</b>`).
- Cross-page ascending and descending price sorting on `GET /products` (S24).
- Out-of-range pagination (S16) returning clean empty data without 5xx errors, plus a home-page load check (`smoke.spec.ts`).
 
### Not covered (not automated, or deferred)
 
- Combined search, category, brand and price-range filter workflows (S2, S4 to S10, S13, S17, S20).
- Out-of-stock product badges (S11), description-only search (S12), empty search (S19), and search response-time or load testing (S18).
 
## Known defects (expected failures)
 
- **DEF-01 / A15 (S15):** calling `GET /products/search` without `q` currently returns HTTP/2 200 with `data: []` (`total: 0`) instead of a 4xx rejection, with no 5xx error. It is recorded in `docs/defects.md` and marked with `test.fail()` in `tests/s15-s16-api-contracts.spec.ts`.
 
## Useful commands
 
| Command | What it does |
|---|---|
| `npx playwright test --workers=2 --reporter=line` | Runs the full Playwright suite with 2 workers and compact line output |
| `npx playwright test tests/s1-s21-s22-search.spec.ts --reporter=line` | Runs the S1, S21 and S22 search tests on their own |
| `npx playwright test tests/s24-price-sort-api.spec.ts --workers=1 --reporter=line` | Runs the S24 cross-page price sort API test on its own |
| `DEBUG=pw:api npx playwright test tests/s14-special-chars.spec.ts --reporter=list` | Prints detailed Playwright protocol and network request and response logs |
 