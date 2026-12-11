# Release Recommendation: Search, Filter and Sort (Release 2.4)

**Status:** Final — Release Recommendation
**Author:** Stephen Mbugua
**Product under test:** Toolshop UI (`https://practicesoftwaretesting.com/`) and API (`https://api.practicesoftwaretesting.com/`)

## Recommendation

**Conditionally recommend: Ship with known risks — subject to written Product Owner confirmation that the live site matches Release 2.4 (`A1`) and acceptance of `DEF-01` (`S15`) and the unverified filter/sort gaps.**

## Criteria Comparison

| Release Criterion | Status | Evidence |
|---|---|---|
| High-impact automated scenarios pass (`S1`, `S14`, `S16`, `S24`) | **Met** | `13 passed` locally across split Playwright specs and green in GitHub Actions CI on `main`. |
| Special characters and invalid inputs do not break the page (`PO5`, `PO9`) | **Met** | `S14` (`%`, `'`, `"`, `<b>x</b>`, 250-char string) and `S23` (spaces-only) keep the UI non-blank with no rendered HTML tags. |
| API contract behaves as expected without `5xx` errors (`S15`, `S16`) | **Partially met** | `S16` (out-of-range `page`) passes (`200` empty `data: []`). `S15` (`GET /products/search` without `q`) returns `200` empty `data: []` instead of `4xx` (`DEF-01` / `A15`), with no `5xx`. |
| All High- and Medium-impact scenarios verified (`S2`–`S13`, `S17`–`S20`) | **Not met** | Skipped within the release timebox; risk documented for business acceptance. |
| Live environment confirmed as Release 2.4 (`A1`) | **Not met** | Still awaiting Product Owner confirmation; all conclusions remain conditional on `A1`. |

## What We Tested (and Why)

We prioritized the highest-risk behaviors backed by confirmed Product Owner rules (`PO1`–`PO10`) and risk rankings in `docs/test-plan.md`:

- **Search accuracy, case-insensitivity, and substring matching (`S1`, `S21`, `S22` — Risk 1 & 7):** Verified UI results against `GET /products/search` (`PO1`, `PO2`) without brittle hard-coded counts or product IDs.
- **Whitespace and edge-character resilience (`S14`, `S23` — Risk 7 & 10):** Verified trimmed whitespace matching (`PO4`) and confirmed special characters (`%`, `'`, `"`, `<b>x</b>`) and 250-character inputs keep the UI non-blank without executing raw HTML (`PO5`, `PO9`).
- **Cross-page price sorting (`S24` — Risk 3):** Verified `GET /products` with `sort=price,asc` and `sort=price,desc` maintains monotonic price ordering across all catalog pages (`PO8`, `A16`).
- **API boundary & contract checks (`S15`, `S16` — Risk 10):** Verified via both manual `curl` and Playwright API specs that out-of-range pagination (`S16`) returns clean empty data without `5xx`, and tracked missing-`q` contract behavior (`S15`) with `test.fail()`.
- **Application smoke check (`smoke.spec.ts`):** Confirmed the home page loads cleanly.

## What We Found

- **Verified working:** Core search matching, case/substring/whitespace rules, cross-page price sorting, out-of-range pagination, and edge-character UI safety passed cleanly (`13 passed` in Playwright and green in GitHub Actions CI).
- **Known defect (`DEF-01` / `A15` — `S15`):** Calling `GET /products/search` without `q` returns HTTP/2 `200` with `data: []` (`total: 0`) rather than a `4xx` client error. No `5xx` server error occurs, and the issue is logged in `docs/defects.md` and tracked via `test.fail()` in `tests/s15-s16-api-contracts.spec.ts`.

## What We Didn't Test (and Accepted Risk)

- **Combined search + category/brand/price filter UI workflows (`S2`, `S4`–`S10`, `S13`, `S17`, `S20`):** Skipped in this iteration. If released now, the business accepts the risk of UI/API count discrepancies when multiple filters combine, price-slider boundary edge cases (`1–100` label vs. `200` range), or selected sort order not carrying into a new search (`A4`).
- **Catalog state, description search, and timing checks (`S11`, `S12`, `S18`, `S19`):** Out-of-stock badges (`A8`), description-only search (`A7`), empty search (`PO3`), and the 2-second response threshold (`PO10`, `A17`) were not executed.
- **Release build parity (`A1`):** We cannot independently verify that `practicesoftwaretesting.com` is serving Release 2.4.

## Biggest Remaining Risk

The biggest remaining risk is **shipping with unverified combined filter/sort UI interactions (`S2`–`S10`, `S13`, `S20`) alongside unconfirmed Release 2.4 environment parity (`A1`)**. While core search and API sorting are solid, complex multi-filter combinations and sort carry-over behavior on the live build remain untested.

## What Would Change My Mind

- **Move to Hold:**
  - Confirmation that the tested environment is **not** Release 2.4 (`A1`) and the real Release 2.4 build cannot be tested before launch.
  - Any High-impact defect discovered in combined search/filter counts, out-of-range filter results, broken UI rendering on special inputs, or `5xx` server errors.
  - The Product Owner ruling that `DEF-01` (`S15` returning `200` instead of `4xx`) is a release-blocking API contract violation.
- **Move to Ship:**
  - Written confirmation from the Product Owner that the live environment matches Release 2.4 (`A1`).
  - Written PO sign-off accepting `DEF-01` (`A15`) and the open assumptions (`A2`, `A3`, `A4`, `A6`, `A8`, `A9`, `A11`, `A12`), paired with passing verification on the remaining High-impact filter scenarios (`S2`, `S4`, `S5`).

## Next Steps

1. Share open questions (`A1`–`A4`, `A6`, `A8`, `A9`, `A11`, `A12`) and `DEF-01` (`S15`) with the Product Owner for written sign-off.
2. Automate the next highest-risk scenarios (`S2`, `S5`, `S6`, `S7`) covering combined search, category/price filtering, empty-state messaging, and sort persistence.
3. Re-run the full Playwright suite against the confirmed Release 2.4 environment before final production sign-off.