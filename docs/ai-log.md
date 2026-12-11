# Test Plan: Search, Filter and Sort (Release 2.4)

**Status:** Draft, Day 18
**Author:** Stephen Mbugua
**Product under test:** Toolshop, UI at practicesoftwaretesting.com and API at api.practicesoftwaretesting.com

## 1. Scope

I will test the product search, filter and sort features for release 2.4. The live site stands in for the release, so every conclusion is conditional until assumption A1 is confirmed.

| Area | Why it is in scope | Risk rank |
|---|---|---|
| Result count and pages when search and filters are combined | High impact, and it can be checked directly against the API | 1 |
| Filter logic (OR within a group, AND across groups) | High impact, and shoppers see wrong products if it fails | 2 |
| Selected sort applied to a new search | Observed during exploration: the order was wrong until the sort was re-selected | 3 |
| Price slider range and boundary prices | Observed during exploration: the slider shows 1-100 but goes up to 200 | 4 |
| Out-of-stock products in results | A shopper could pick something they cannot buy | 5 |
| Brand filter | Offered by the UI and the API, assumed in scope (A3) | 7 |
| Special characters and invalid input | Low likelihood but high impact, and quick to check | 8 |
| Search box after a search | Observed during exploration: the box was empty although the heading showed the term | 10 |
| Response time of search | The brief asks for quick results, tested only as a smoke check | 11 |
| Empty or spaces-only search, and clearing the search | A shopper can do these by accident | 12 |

**Approach:** test through the UI and compare with the API (`GET /products` and `GET /products/search`) wherever the result can be checked. If time runs short, the highest-ranked risks are tested first.

## 2. Exclusions

| Left out | Reason |
|---|---|
| Matching products by description or category in search | Search matches names only today, and I assume that is intended (A7). I will only run one check (S12) until the Product Owner answers. |
| Rental filter (`is_rental`) | The brief covers category and price only, and I assume rental is out of scope for 2.4 (A3). It becomes in scope if the Product Owner says otherwise. |
| Performance as the catalogue grows | A load test needs tools and data I do not have. I only check the 2-second target on today's catalogue (S18). |
| Confirming that the live site is release 2.4 | I cannot test this myself. It is an assumption for the Product Owner (A1), and it decides whether my recommendation is conditional. |
| Cart, checkout, login and registration | Not part of search, filter and sort, so they are outside this plan. |

## 3. Assumptions

Each assumption is what I test against where the brief or documentation is unclear. I compare them with the Product Owner's answers tomorrow.

| ID | Assumption | If the answer differs |
|---|---|---|
| A1 | The live site matches release 2.4 | Results become conditional, and I retest on the release build |
| A2 | The API's no-sort order is the intended default order | Update the expected order |
| A3 | Brand is in scope as a filter, and rental is out of scope | Add or remove rental testing |
| A4 | The selected sort applies automatically to a new search | If re-selecting is intended, the sort risk stops being a defect |
| A5 | Products priced exactly at the minimum or maximum of a range are included | Change the boundary expectation |
| A6 | Products over $100 show by default, and the slider goes up to 200 | Report the 1-100 label as a defect, or accept it |
| A7 | Search matches product names only | Add description matching to scope |
| A8 | Out-of-stock products appear in results and are marked "Out of stock" | Change or drop the check |
| A9 | Clearing the search (X) clears only the search term and keeps filters and sort | Change the expected state after clearing |
| A10 | An empty or spaces-only search shows the normal product list | Change the expected result |
| A11 | The search term stays in the search box after a search | If not intended, drop it from the defects |
| A12 | The UI total always equals the API total, and page size follows the API | Revisit what "accurate" means in the brief |
| A13 | OR within a group and AND across groups is intended | Change the filter logic checks |
| A14 | "Quick" means the API responds and results render in under 2 seconds. "Easy to understand" means result count shown, active filters visible, one-click reset, and a clear empty-state message. | Change the thresholds or the checklist |
| A15 | Bad input (special characters, a missing required parameter, a page beyond the last) is rejected or answered cleanly and never causes a server error (5xx) | Change the expected result for each case |

## 4. Risks

Ranked by likelihood times impact (Low = 1, Medium = 2, High = 3). Ties go to the higher impact.

| Rank | Risk | Likelihood | Impact | Why | Test idea | Tested in |
|---|---|---|---|---|---|---|
| 1 | Result count or pages don't match the API when search and filters are combined | Medium | High | A shopper could miss products or see the wrong total, which could lose sales | Search and filter, then compare the count and the pages with the same API call | S1, S2, S3 |
| 2 | Filters combine wrongly (OR within a group, AND across groups is assumed) | Medium | High | Shoppers could see products that do not match their filters, or none at all | Select two brands and a category, then check every result against the API | S4, S5, S6 |
| 3 | A selected sort isn't applied to a new search (observed) | High | Medium | A shopper could pick the wrong product because the order looks sorted but is not | Select Price (Low - High), search, and check the order without re-selecting | S7, S8 |
| 4 | Price slider shows 1-100 but goes up to 200, so products at the limits or over $100 could be missed (observed) | High | Medium | Shoppers could miss expensive products or believe none exist | Check products at the boundary prices and over $100 with the slider untouched | S9, S10 |
| 5 | Out-of-stock products appear without a clear marker | High | Medium | A shopper may choose a product they cannot buy | Find an out-of-stock product in the results and check its marker | S11 |
| 6 | Search matches names only, so products described but not named are missed | Medium | Medium | Shoppers searching by what a tool does could think it is not sold | Search a word that appears only in a description | S12 |
| 7 | Brand and rental scope is unclear for release 2.4 | Medium | Medium | Features could ship untested or be wrongly excluded | Test brand filtering, and confirm rental scope with the Product Owner | S13 |
| 8 | Special characters or invalid input cause an error or a security problem | Low | High | It behaved correctly in exploration, but a failure would be serious | Search `%`, `'`, `"` and a long string, and send invalid API requests | S14, S15, S16 |
| 9 | The live site differs from release 2.4, so my results do not apply | Low | High | The live site stands in for the release, so every conclusion becomes conditional | Ask the Product Owner to confirm the release version | Not tested (A1) |
| 10 | The search box is empty after a search though the heading shows the term (observed) | High | Low | A shopper cannot see or edit what they searched for | Run a search and check the box | S17 |
| 11 | Search or results become slow as the catalogue grows | Low | Medium | Slow results could drive shoppers away, though the catalogue is small | Time the search response and the render against the 2-second target | S18 |
| 12 | An empty or spaces-only search gives an error or a blank page | Medium | Low | A shopper could submit it by accident | Submit an empty search and a search of spaces | S19, S20 |

## 5. Scenarios

**Sources.** Each expected result names where it comes from: the brief, the API documentation, the Product Owner's answers (confirmed tomorrow), or a stated assumption (A1 to A15). "What the app does today" is not used as a source. Where I observed the app behaving differently from the expected result, the observation is in the steps column and is not the expected result.

**Automate.** Yes means I will automate it, Later means it waits for the Product Owner's answer or for more data, and No means it stays manual.

| ID | Scenario | Steps | Expected result | Source | UI / API | Automate |
|---|---|---|---|---|---|---|
| S1 | **Positive:** a search returns the same products as the API | Search "pliers" in the UI. Call `GET /products/search?q=pliers`. | The same products, in the same order, with the same prices | API documentation (search endpoint) and the brief ("accurate") | UI and API | Yes Thursday |
| S2 | **Positive:** the UI total matches the API total with search and filters combined | Search "pliers", add a category or brand filter, and read the count. Call the API with the same parameters. | The UI count equals the API `total` | Brief ("accurate"), A12 | UI and API | Yes |
| S3 | **Boundary:** the last page holds the remainder | Open the last page of a result set with more than one page. Compare with the API's last page. | The page holds the remaining items, and page size follows the API | API documentation (`page`), A12 | UI and API | Yes |
| S4 | **Positive:** two brands show products from either brand | Select ForgeFlex Tools and MightyCraft Hardware. Call the API with both brands. | Products from either brand appear together, and the total matches the API | A13, API documentation (`by_brand`) | UI and API | Yes |
| S5 | **Positive:** two categories and a brand combine as OR, then AND | Select Pliers and Hammer, then add a brand. Call the API with the same filters. | Within the categories OR, with the brand AND. Every result matches the API | A13, API documentation (`by_category`, `by_brand`) | UI and API | Yes |
| S6 | **Negative:** filters that match nothing show a clear empty state | Choose filters or a search that match no product (for example "xyz123"). | A clear message that no products were found, and no error | Brief ("easy to understand"), A14 | UI | Yes |
| S7 | **Positive:** the selected sort applies to a new search | Select Price (Low - High), then search "pliers" without re-selecting. Observed today: the order was $14.15, $12.01, $14.24, $9.17. | Ascending by price: $9.17, $12.01, $14.15, $14.24 | A4, API documentation (`sort=price,asc`) | UI and API | Yes |
| S8 | **Positive:** search, filter and sort together stay consistent | Search, add a filter, and select a sort. Compare with the API. | The order and the items match the API for the same parameters | A4, A13, API documentation | UI and API | Yes |
| S9 | **Boundary:** products priced at the exact minimum and maximum are included | Set the price range so a product's exact price is the minimum, then the maximum. Call the API with `between`. | The product is included in both cases, and the results match the API | A5, API documentation (`between`) | UI and API | Later |
| S10 | **Positive:** products over $100 show by default | Open the list without moving the slider. Compare the products priced over $100 with the API. | All products show, including those over $100 | A6 | UI and API | Yes |
| S11 | **Positive:** an out-of-stock product appears and is marked | Search "pliers". Find Long Nose Pliers (`in_stock` is false in the API). | It appears, and it is clearly marked "Out of stock" | A8, API documentation (`in_stock` field) | UI and API | Yes |
| S12 | **Negative:** a word found only in a description returns no match | Search a word that appears in a product description but not in any name. | No products, or only those named with the word | A7 | UI and API | Later |
| S13 | **Positive:** filtering by one brand | Select one brand. Call the API with `by_brand`. | Only that brand's products, matching the API | A3, API documentation (`by_brand`) | UI and API | Yes |
| S14 | **Negative:** special characters in search | Search `%`, `'`, `"`, and a very long string. | A clean empty state or sensible results, and no error | A15, A14 (clear empty-state message) | UI | Yes Thursday |
| S15 | **Negative:** the search API without its required parameter | Call `GET /products/search` with no `q`. | A rejected request (a 4xx status), not a 200 and not a 5xx. I will confirm the exact code in the documentation. | API documentation (`q` is required), A15 | API | Yes Thursday |
| S16 | **Boundary:** a page beyond the last page | Call `GET /products?page=` with a number higher than `last_page`. | An empty result or a clean error, and no 5xx | API documentation (`page`), A15 | API | Yes Thursday|
| S17 | **Positive:** the search term stays in the box | Run a search. Observed today: the box was empty. | The search box still shows the term | A11 | UI | Yes |
| S18 | **Boundary:** the search is quick | Time a search from the click to the results rendering, and the API response. | Under 2 seconds on today's catalogue | Brief ("quick"), A14 | UI and API | Later |
| S19 | **Negative:** an empty and a spaces-only search | Submit an empty search, then a search of spaces. | The normal product list, with no error | A10 | UI | Yes |
| S20 | **Positive:** clearing the search keeps filters and sort | Apply a filter and a sort, search, then clear with X. | Only the search term is cleared, and the filter and sort remain | A9 | UI | Later |

## 6. Test data and environment

**Where I will test**
- **UI:** https://practicesoftwaretesting.com/ in Chromium, with Playwright for the automated scenarios.
- **API:** https://api.practicesoftwaretesting.com/ with the `Accept: application/json` header, using Playwright's request fixture or Postman.
- **The site is shared and public.** My tests only read data and create nothing, so there is nothing to clean up.
- **The live site stands in for release 2.4** (A1). If the Product Owner cannot confirm it, my results are conditional.

**Data I need**

| Data | Used for |
|---|---|
| The search "pliers", which returned 4 products (Combination Pliers, Pliers, Long Nose Pliers, Slip Joint Pliers) | S1, S2, S7, S11 |
| An out-of-stock product (Long Nose Pliers, `in_stock` is false) | S11 |
| Two brands (ForgeFlex Tools and MightyCraft Hardware) | S4, S5, S13 |
| Two categories (Pliers and Hammer) | S5 |
| A product priced exactly at a range boundary | S9 |
| A product priced over $100 | S10 |
| A word found only in a description | S12 |
| Special strings: `%`, `'`, `"`, and a very long string | S14 |

**Rule: do not hard-code counts or IDs.** The catalogue size and the product IDs changed between my own runs, so I recheck the data against the API before each run and read values from the response.

## 7. Release criteria

My recommendation depends on assumption A1. If the release build cannot be confirmed, every recommendation below is conditional.

**Hold**
- Any High-impact scenario fails: the UI total differs from the API total (S2, S3), filters return products that do not match the selection (S4, S5), or a search returns wrong or missing products compared with the API (S1).
- Any invalid input produces a server error (5xx) or a crash instead of a clean result (S14, S15, S16).
- The Product Owner's answers change the expected behaviour of a High-impact area, and I cannot retest before release.
- The release build cannot be confirmed (A1) and the failing area matters to shoppers.

**Ship with known risks**
- Only Medium or Low impact scenarios fail, and each is written down with its workaround, for example the sort not applied to a new search (S7), the empty search box (S17), the out-of-stock marker (S11), or the slider range (S10).
- Search takes longer than 2 seconds but still works (S18).
- The Product Owner has accepted each known risk in writing.

**Ship**
- All High-impact scenarios (S1 to S6 and S14 to S16) pass.
- Every Medium scenario passes, or has been fixed or accepted by the Product Owner.
- The Product Owner's answers are in, and the assumptions A1 to A15 are confirmed or replaced.
- The release build is confirmed (A1).

## Still to do

- [ ] Compare the assumptions with the Product Owner's answers (tomorrow)
- [ ] Update scenario sources where an answer replaces an assumption
- [ ] Run the scenarios and record the results
## How AI Was Used

- **Test architecture & Playwright structure:** Used AI assistance to organize and refine split Playwright UI/API specs (`tests/s1-s21-s22-search.spec.ts`, `tests/s14-special-chars.spec.ts`, `tests/s15-s16-api-contracts.spec.ts`, `tests/s23-whitespace-search.spec.ts`, `tests/s24-price-sort-api.spec.ts`, `tests/smoke.spec.ts`) and page-object helpers (`pages/search.page.ts`).
- **Documentation & release artifacts:** Used AI to structure updates to `README.md`, `docs/test-plan.md`, `docs/defects.md` (`DEF-01` / `A15`), and `docs/release-recommendation.md`, as well as handover pacing notes.

## Verification & Human Judgment

- Every automated test, manual `curl` check, defect observation, and CI result was executed, inspected, and verified directly by me before being recorded as evidence.
- All release criteria, risk rankings, and the conditional **Ship with known risks** recommendation reflect my own testing evidence and engineering judgment.
