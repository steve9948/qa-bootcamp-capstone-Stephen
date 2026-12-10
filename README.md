# QA Bootcamp Capstone: Release 2.4 (Search, Filter and Sort)
 
Automated and manual test suite for the Toolshop Release 2.4 search, filter and sort features, covering the UI (`https://practicesoftwaretesting.com/`) and the REST API (`https://api.practicesoftwaretesting.com/`).
 
## Prerequisites
 
Install these before you start:
 
- [Node.js](https://nodejs.org/) (LTS version)
- [Git](https://git-scm.com/)
 
## Setup
 
Run these steps in order from a terminal on a clean clone.
 
### 1. Clone and install
 
```bash
git clone https://github.com/steve9948/qa-bootcamp-capstone-Stephen.git
cd qa-bootcamp-capstone-Stephen
npm install
npx playwright install chromium
```
 
`npx playwright install chromium` also installs the system dependencies when you run it on a fresh Linux environment.
 
### 2. Configure environment variables
 
If a `.env.example` file is present in the repository, copy it:
 
```bash
cp .env.example .env
```
 
If no `.env` file is required, Playwright defaults to `https://practicesoftwaretesting.com/` for the UI and `https://api.practicesoftwaretesting.com` (or `API_BASE_URL`, if set) for API calls.
 
> **Warning:** Never commit `.env` or local secrets or tokens to Git. Keep `.env` ignored in `.gitignore`.
 
### 3. Run the tests
 
```bash
npx playwright test --reporter=line
```
 
## Project structure
 
| Path | Purpose |
|---|---|
| `pages/search.page.ts` | Page object for the Toolshop search workflow (`SearchPage`), using role-based locators, populated-text readiness checks and response synchronisation |
| `tests/s1-search.spec.ts` | Automated S1 test: a search for "pliers" (case-insensitive, substring match per PO1 and PO2), cross-checked against `GET /products/search?q=pliers` |
| `tests/s24-price-sort-api.spec.ts` | Automated S24 API test: `GET /products` price sorting (`price,asc` and `price,desc`) holds across paginated pages without boundary inversions |
| `docs/test-plan.md` | Release 2.4 test plan: Product Owner answers (PO1 to PO10), open assumptions (A1 to A19), risk ranking, scenarios (S1 to S24) and execution log |
| `docs/defects.md` | Confirmed and suspected defect log, including DEF-01 for S15 |
| `scripts/` | Setup and check scripts (if present in your repository) |
 
## Useful commands
 
| Command | What it does |
|---|---|
| `npx playwright test --reporter=line` | Runs the full Playwright suite with compact line output |
| `npx playwright test tests/s1-search.spec.ts --reporter=line` | Runs the S1 UI and API cross-check test on its own |
| `npx playwright test tests/s24-price-sort-api.spec.ts --reporter=line` | Runs the S24 cross-page price sort API test on its own |
| `DEBUG=pw:api npx playwright test tests/s1-search.spec.ts --reporter=list` | Prints detailed Playwright protocol and network request and response logs |
 
## Current progress and verification status
 
**Automated** (`npx playwright test --reporter=line`): 3 passed locally, and green in GitHub Actions CI on `main`. S1 and S24 are verified with no fixed waits and no hard-coded counts or product IDs.
 
**Manual API checks** (curl):
 
- **S15**, `GET /products/search` without `q`: returned HTTP/2 200 with `data: []` (`total: 0`) instead of a 4xx rejection, and no 5xx error. Logged in `docs/defects.md` as DEF-01 against A15.
- **S16**, `GET /products?page=999`, beyond `last_page` (7): returned HTTP/2 200 with an empty `data: []` and no 5xx error. **Pass.**
 