# Test Plan: Search, Filter and Sort (Release 2.4)

**Status:** Updated with split Playwright test suite & final execution results
**Author:** Stephen Mbugua
**Product under test:** Toolshop, UI at practicesoftwaretesting.com and API at api.practicesoftwaretesting.com

## 1. Scope

I will test the product search, filter and sort features for release 2.4. The Product Owner's answers say how the feature should work, so a live site that behaves differently may be a defect. Whether the live site is release 2.4 is still unconfirmed (A1), so conclusions stay conditional on it.

| Area | Why it is in scope | Risk rank |
|---|---|---|
| Result count and pages when search and filters are combined | High impact, and it can be checked against the API | 1 |
| Filter logic: search, category and price apply together | Confirmed by the Product Owner (PO7) | 2 |
| Sort applies to all results, not only the visible page | Confirmed by the Product Owner (PO8). New risk after the answers. | 3 |
| Selected sort applied to a new search | Observed during exploration: the order was wrong until the sort was re-selected | 4 |
| Price slider range and boundary prices | Observed: the slider shows 1-100 but goes up to 200. Range ends are included (PO6). | 5 |
| Out-of-stock products in results | A shopper could pick something they cannot buy | 6 |
| Search input handling: case, partial match, spaces and empty search | Rules confirmed by the Product Owner (PO1 to PO4) | 7 |
| Brand filter | Offered by the UI and the API, assumed in scope (A3) | 9 |
| Special characters and invalid input | Must never break the page (PO5), and quick to check | 10 |
| Search box after a search | Observed: the box was empty although the heading showed the term | 12 |
| Response time of search | About 2 seconds under normal conditions (PO10), tested only as a smoke check | 13 |

**Approach:** test through the UI and compare with the API (`GET /products` and `GET /products/search`). Expected results are written as rules, and the API is a cross-check. If time runs short, the highest-ranked risks are tested first.

## 2. Exclusions

| Left out | Reason |
|---|---|
| Matching products by description or category in search | The Product Owner confirmed matching part of a name (PO2) but did not say whether descriptions are searched. I assume names only (A7) and run one check (S12) until it is answered. |
| Rental filter (`is_rental`) | The brief covers category and price only, and I assume rental is out of scope for 2.4 (A3). |
| Mobile and accessibility | Not decided for this release (A18). It stays out until the Product Owner decides. |
| Maximum search length | Not decided (A19). I only check that a very long search does not break the page (S14). |
| Performance as the catalogue grows | A load test needs tools and data I do not have. I only check the 2-second target on today's catalogue (S18). |
| Confirming that the live site is release 2.4 | I cannot test this myself. It is an open question for the Product Owner (A1). |
| Cart, checkout, login and registration | Not part of search, filter and sort. |

## 3. Assumptions

### 3.1 Confirmed by the Product Owner

These are sources I cite in the scenarios.

| ID | Answer | Replaces |
|---|---|---|
| PO1 | Search is not case-sensitive | Observed only, now confirmed |
| PO2 | Search matches part of a name, anywhere in the name | Observed only, now confirmed |
| PO3 | An empty search shows the full catalogue | A10 (empty search) |
| PO4 | Spaces at the start or end of a search are ignored | New. Extends A10 to spaces-only searches. |
| PO5 | Special characters are treated as plain text and must never break the page | Part of A15 |
| PO6 | Both ends of a price range are included | A5 |
| PO7 | Search, category and price filters can be combined, and all of them apply together | Part of A13 |
| PO8 | Sort applies to all results, not only the visible page | New. Narrows A4. |
| PO9 | When there are no results, a clear message appears and never a blank page | Part of A14 |
| PO10 | "Quick" means within about 2 seconds under normal conditions | Part of A14 |

### 3.2 Assumptions I am still testing against

I keep one for every answer that says "not decided", and one for every question that was not answered.

| ID | Assumption | Status | If the answer differs |
|---|---|---|---|
| A1 | The live site matches release 2.4 | Not answered | Results become conditional, and I retest on the release build |
| A2 | The API's no-sort order is the intended default order | Not answered | Update the expected order |
| A3 | Brand is in scope as a filter, and rental is out of scope | Not answered | Add or remove rental testing |
| A4 | When the sort control still shows a selected sort, a new search follows it | Narrowed by PO8 (sort covers all results). Whether it persists across searches is not answered. | If re-selecting is intended, S7 stops being a defect check |
| A6 | Products over $100 show by default, and the slider goes up to 200 | Not answered | Report the 1-100 label as a defect, or accept it |
| A7 | Search matches product names only | Partly answered: PO2 covers names, not descriptions | Add description matching to scope |
| A8 | Out-of-stock products appear in results and are marked "Out of stock" | Not answered | Change or drop S11 |
| A9 | Clearing the search (X) clears only the search term and keeps filters and sort | Not answered | Change S20 |
| A11 | The search term stays in the search box after a search | Not answered | If not intended, drop S17 |
| A12 | The UI total always equals the API total, and page size follows the API | Not answered | Revisit what "accurate" means in the brief |
| A13 | Two selections inside one filter group (two brands, or two categories) combine as OR | PO7 confirms the filters apply together, but not the OR within a group | Change S4 and S5 |
| A14 | "Easy to understand" means result count shown, active filters visible, and a one-click reset | Empty-state message settled by PO9. The rest is not answered. | Change the checklist |
| A15 | Invalid API requests (a missing `q`, a page beyond the last) are rejected or answered cleanly and never cause a server error (5xx) | Tested in S15/S16: missing `q` returns `200` with `data: []` (`total: 0`) rather than `4xx`; out-of-range `page` returns `200` with `data: []`. | Confirm with PO/API docs whether missing `q` should return `4xx` |
| A16 | Products with equal prices can appear in any order, so the sort check is "not decreasing", never a fixed order among ties | Not decided | Add a tie-break rule to S7 and S24 |
| A17 | "Normal conditions" means one user on the shared site, and I flag anything over 2 seconds and treat over 3 seconds as a failure | Not decided: "about 2 seconds" has no tolerance | Change the threshold in S18 |
| A18 | Mobile and accessibility are out of scope for this release | Not decided | Add scenarios if it comes into scope |
| A19 | A very long search must not break the page, and whether it is truncated or rejected is not specified | Not decided | Add a limit check to S14 |

### 3.3 What changed after the answers

| Change | Detail |
|---|---|
| A5 and A10 settled | Their sources are now the Product Owner's answers (PO6, PO3, PO4) |
| A13, A14, A15 reduced | Each lost the part the Product Owner answered. The rest stays as an assumption. |
| A4 narrowed | PO8 says sort covers all results, so the open part is only whether the selection persists across a new search |
| A16 to A19 added | One for each "not decided" answer (ties, normal conditions, mobile and accessibility, maximum length) |
| New risk 3 | Sort might reorder only the visible page, not all results |
| Risks 2, 7, 10 and 13 updated | Their wording and test ideas now follow PO7, PO1 to PO4, PO5 and PO10 |
| Scenarios S21 to S24 added | Case-insensitive search, partial match, trimmed spaces, and sort across all results |
| Scenarios S1, S6, S7, S8, S9, S14, S18, S19 updated | Sources and expected results now cite the Product Owner's answers |

## 4. Risks

Ranked by likelihood times impact (Low = 1, Medium = 2, High = 3). Ties go to the higher impact.

| Rank | Risk | Likelihood | Impact | Why | Test idea | Tested in |
|---|---|---|---|---|---|---|
| 1 | Result count or pages don't match the API when search and filters are combined | Medium | High | A shopper could miss products or see the wrong total, which could lose sales | Search and filter, then compare the count and the pages with the same API call | S1, S2, S3 |
| 2 | Search, category and price do not all apply together, or filters combine wrongly | Medium | High | Shoppers could see products that do not match their selection, or none at all | Combine search, a category and a price range, then check every result against the rules | S4, S5, S6 |
| 3 | Sort reorders only the visible page, not all results (new after the answers) | Medium | High | The cheapest product could sit on page 3, so a shopper sorting by price never sees it first | Sort by price and check page 1 starts with the lowest price in the whole catalogue | S24 |
| 4 | A selected sort isn't applied to a new search (observed) | High | Medium | A shopper could pick the wrong product because the order looks sorted but is not | Select Price (Low - High), search, and check the order without re-selecting | S7, S8 |
| 5 | Price slider shows 1-100 but goes up to 200, so products at the limits or over $100 could be missed (observed) | High | Medium | Shoppers could miss expensive products or believe none exist | Check products at the boundary prices and over $100 with the slider untouched | S9, S10 |
| 6 | Out-of-stock products appear without a clear marker | High | Medium | A shopper may choose a product they cannot buy | Find an out-of-stock product in the results and check its marker | S11 |
| 7 | Search input is handled differently from the agreed rules (case, partial match, spaces, empty search, clearing) | Medium | Medium | Shoppers would miss products they should find | Search with other capitals, part of a name, extra spaces and an empty box | S19, S20, S21, S22, S23 |
| 8 | Search matches names only, so products described but not named are missed | Medium | Medium | Shoppers searching by what a tool does could think it is not sold | Search a word that appears only in a description | S12 |
| 9 | Brand and rental scope is unclear for release 2.4 | Medium | Medium | Features could ship untested or be wrongly excluded | Test brand filtering, and confirm rental scope with the Product Owner | S13 |
| 10 | Special characters or invalid input break the page or cause a server error | Low | High | The Product Owner says the page must never break, so a failure is serious | Search `%`, `'`, `"`, `<b>x</b>` and a long string, and send invalid API requests | S14, S15, S16 |
| 11 | The live site differs from release 2.4, so my results do not apply | Low | High | Every conclusion becomes conditional | Ask the Product Owner to confirm the release version | Not tested (A1) |
| 12 | The search box is empty after a search though the heading shows the term (observed) | High | Low | A shopper cannot see or edit what they searched for | Run a search and check the box | S17 |
| 13 | Search or results become slow | Low | Medium | Slow results could drive shoppers away | Time the search response and the render against the 2-second target | S18 |

## 5. Scenarios

**Sources.** Each expected result names where it comes from: the brief, the API documentation, the Product Owner's answers (PO1 to PO10), or a stated assumption (A1 to A19). "What the app does today" is not used as a source. Where I observed different behaviour, the observation sits in the steps column.

**Execution & Automation Status.** `Automated` means implemented in Playwright (`tests/`); `Manual only` means executed by hand without a Playwright spec; `Skipped` means not automated / not executed in the current suite.

| ID | Scenario | Steps | Expected result | Source | UI / API | Status | Result | Observation & Evidence |
|---|---|---|---|---|---|---|---|---|
| S1 | **Positive:** a search returns only matching products, and the count matches the API | Search "pliers". Call `GET /products/search?q=pliers`. | Every product name contains "pliers", there is at least one, and the number of products equals the API `total` | PO1, PO2, brief ("accurate"). The API count is a cross-check. | UI and API | Automated | **Pass** | Automated in `tests/s1-s21-s22-search.spec.ts` (`pages/search.page.ts`); UI products match `"pliers"` and `GET /products/search?q=pliers` (`13 passed` full suite). |
| S2 | **Positive:** the UI total matches the API total with search and filters combined | Search "pliers", add a category filter, and read the count. Call the API with the same parameters. | The UI count equals the API `total` | PO7, brief ("accurate"), A12 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S3 | **Boundary:** the last page holds the remainder | Open the last page of a result set with more than one page. Compare with the API's last page. | The page holds the remaining items, and page size follows the API | API documentation (`page`), A12 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S4 | **Positive:** two brands show products from either brand | Select ForgeFlex Tools and MightyCraft Hardware. Call the API with both brands. | Products from either brand appear together, and the total matches the API | A13, API documentation (`by_brand`) | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S5 | **Positive:** search, category and price apply together | Search "pliers", select the category Pliers, and set a price range. | Every result matches all three, and the result matches the API | PO7, API documentation | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S6 | **Negative:** a search with no match shows a clear message | Search "xyz123". | A clear message that no products were found, and never a blank page | PO9 | UI | Skipped | Not run | Skipped / not automated in this iteration. |
| S7 | **Positive:** the selected sort applies to a new search | Select Price (Low - High), then search "pliers" without re-selecting. Observed today: the order was $14.15, $12.01, $14.24, $9.17. | Prices never decrease down the list. Equal prices can be in any order. | PO8, A4, A16 | UI and API | Skipped | Not run | Skipped / not automated pending A4 clarification. |
| S8 | **Positive:** search, filter and sort together stay consistent | Search, add a filter, and select a sort. | Results match the search and filter, and prices never decrease | PO7, PO8, A16 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S9 | **Boundary:** products priced at the exact minimum and maximum are included | Set the range so a product's exact price is the minimum, then the maximum. | The product is included in both cases | PO6, API documentation (`between`) | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S10 | **Positive:** products over $100 show by default | Open the list without moving the slider. | All products show, including those over $100 | A6 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S11 | **Positive:** an out-of-stock product appears and is marked | Search "pliers". Find Long Nose Pliers (`in_stock` is false in the API). | It appears and is clearly marked "Out of stock" | A8, API documentation (`in_stock`) | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S12 | **Negative:** a word found only in a description returns no match | Search a word that appears in a description but in no name. | No products, or only those named with the word | A7 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S13 | **Positive:** filtering by one brand | Select one brand. Call the API with `by_brand`. | Only that brand's products, matching the API | A3, API documentation (`by_brand`) | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S14 | **Negative:** special characters are plain text and never break the page | Search `%`, `'`, `"`, `<b>x</b>`, and a very long string. | No error and no broken page. The text is searched literally: `%` does not return every product, and the HTML text is not rendered as HTML. A clear empty state appears when nothing matches. | PO5, PO9, A19 | UI | Automated | **Pass** | Automated in `tests/s14-special-chars.spec.ts` (`waitForSearchResponse = false` for validation-blocked inputs); all 5 edge inputs keep UI non-blank and avoid rendering raw `<b>` tags. |
| S15 | **Negative:** the search API without its required parameter | Call `GET /products/search` with no `q`. | A rejected request (a 4xx status), not a 200 and not a 5xx. I will confirm the exact code in the documentation. | API documentation (`q` is required), A15 | API | Automated (`test.fail()`) + Manual only (`curl`) | **Known Defect (`DEF-01` / Expected Failure)** | Manual `curl` (`2026-12-10`) and automated check in `tests/s15-s16-api-contracts.spec.ts` (marked `test.fail()`): `GET /products/search` without `q` returned `HTTP/2 200` with `data: []` (`total: 0`) instead of `4xx` (no `5xx`). Logged in `docs/defects.md`. |
| S16 | **Boundary:** a page beyond the last page | Call `GET /products?page=` with a number higher than `last_page`. | An empty result or a clean error, and no 5xx | API documentation (`page`), A15 | API | Automated + Manual only (`curl`) | **Pass** | Verified manually via `curl` (`2026-12-10`) and automated in `tests/s15-s16-api-contracts.spec.ts`: `GET /products?page=` beyond `last_page` returned clean empty `data: []` with no `5xx`. |
| S17 | **Positive:** the search term stays in the box | Run a search. Observed today: the box was empty. | The search box still shows the term | A11 | UI | Skipped | Not run | Skipped / not automated in this iteration. |
| S18 | **Boundary:** the search is quick | Time a search from the click to the results rendering, and the API response. | About 2 seconds. Over 2 seconds is flagged, and over 3 seconds fails. | PO10, A17 | UI and API | Skipped | Not run | Skipped / not automated in this iteration. |
| S19 | **Negative:** an empty search | Submit an empty search. | The full catalogue | PO3 | UI | Skipped | Not run | Skipped / not automated in this iteration. |
| S20 | **Positive:** clearing the search keeps filters and sort | Apply a filter and a sort, search, then clear with X. | Only the search term is cleared | A9 | UI | Skipped | Not run | Skipped / not automated in this iteration. |
| S21 | **Positive:** search ignores case | Search "pliers", "Pliers" and "PLIERS". | The same products for all three | PO1 | UI and API | Automated | **Pass** | Automated in `tests/s1-s21-s22-search.spec.ts` alongside `S1` and cross-checked against `GET /products/search`. |
| S22 | **Boundary:** a search matches anywhere in a name | Search a substring from inside a product name from the live catalog. | Matching products contain the substring and match the catalog | PO2 | UI and API | Automated | **Pass** | Automated in `tests/s1-s21-s22-search.spec.ts` using a substring derived dynamically from the live `/products` catalog. |
| S23 | **Boundary:** spaces at the start or end are ignored | Search `"  pliers  "` with spaces, then a search of only spaces (`"   "`). | Leading/trailing spaces match trimmed search results; spaces-only search does not crash or leave a blank page | PO4, PO3 | UI and API | Automated | **Pass** | Automated in `tests/s23-whitespace-search.spec.ts` (two test cases covering trimmed match and spaces-only non-blank UI). |
| S24 | **Positive:** sort applies to all results, not only the visible page | Sort by `price,asc` and `price,desc` across pages via `GET /products`. | Prices are non-decreasing for `price,asc` and non-increasing for `price,desc` across pages (ties allowed per A16). | PO8, A16, API documentation (`sort`, `page`) | API | Automated | **Pass** | Automated in `tests/s24-price-sort-api.spec.ts` and passing cleanly (`13 passed` full suite). |

### Execution Summary

| Status | Scenarios | Notes |
|---|---|---|
| **Automated** | `S1`, `S14`, `S15` (`test.fail()`), `S16`, `S21`, `S22`, `S23`, `S24` (+ `smoke.spec.ts`) | Split into dedicated spec files under `tests/` using `pages/search.page.ts`; full suite passes (`13 passed`). |
| **Manual only** | `S15`, `S16` (`curl` checks) | Initial API verification performed via `curl` before adding automated specs. |
| **Skipped** | `S2`–`S13`, `S17`–`S20` | Explicitly skipped / not automated in this release iteration; tracked in release criteria and open assumptions. |

## 6. Test data and environment

**Where I will test**
- **UI:** https://practicesoftwaretesting.com/ in Chromium, with Playwright for the automated scenarios.
- **API:** https://api.practicesoftwaretesting.com/ with the `Accept: application/json` header, using Playwright's request fixture or `curl` / Postman.
- **The site is shared and public.** My tests only read data and create nothing, so there is nothing to clean up.
- **The live site stands in for release 2.4** (A1). If the Product Owner cannot confirm it, my results are conditional.

**Data I need**

| Data | Used for |
|---|---|
| The search "pliers" and case variants ("Pliers", "PLIERS") | S1, S7, S11, S21 |
| A substring from inside a live product name | S22 |
| Leading/trailing spaces (`"  pliers  "`) and spaces-only (`"   "`) | S23 |
| An out-of-stock product (Long Nose Pliers, `in_stock` is false) | S11 |
| Two brands (ForgeFlex Tools and MightyCraft Hardware) | S4, S13 |
| A category (Pliers) and a price range | S5 |
| A product priced exactly at a range boundary | S9 |
| A product priced over $100 | S10 |
| A word found only in a description | S12 |
| Special strings: `%`, `'`, `"`, `<b>x</b>`, and a 250-character string | S14 |
| Paginated `GET /products` with `sort=price,asc` and `price,desc` | S24 |

**Rule: do not hard-code counts or IDs.** The catalogue size and the product IDs changed between my own runs, so I read values from the API before each run.

## 7. Release criteria

My recommendation depends on A1. If the release build cannot be confirmed, every recommendation below is conditional. Every scenario is run at least once before I recommend, including those not automated.

**Hold**
- Any High-impact scenario fails: S1 to S6, S14 to S16 or S24. For example, a result count that differs from the API, filters that return products outside the selection, or a sort that only reorders the visible page.
- A special character or invalid input breaks the page or causes a server error (PO5).
- A search with no match shows a blank page (PO9).
- A search takes longer than 3 seconds on repeated runs (A17).
- The Product Owner's answer changes the expected behaviour of a High-impact area and I cannot retest before the release date.

**Ship with known risks**
- Only Medium or Low impact scenarios fail, such as S7, S10, S11, S17 or S20, and each one is written down with a workaround.
- A search takes between 2 and 3 seconds (PO10 says about 2).
- Every unanswered question (A1 to A3, A6, A8, A9, A11, A12) is listed, and the Product Owner has accepted the risk in writing.

**Ship**
- All High-impact scenarios pass.
- Every Medium scenario passes, or is fixed or accepted by the Product Owner.
- The release build is confirmed (A1).
- No question remains open that could change a High-impact expected result.

## Still to do

- [ ] Send the Product Owner the unanswered questions (A1 to A3, A6, A8, A9, A11, A12) and confirm whether `GET /products/search` without `q` (`S15`) should return `4xx` or `200` empty
- [x] Run the prioritized scenarios (`S1`, `S14`, `S15`, `S16`, `S21`, `S22`, `S23`, `S24`) and record the results
- [ ] Run remaining skipped scenarios (`S2`–`S13`, `S17`–`S20`) and update the sources again when more answers arrive