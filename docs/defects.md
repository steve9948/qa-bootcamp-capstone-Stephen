# Defects: Search, Filter and Sort (Release 2.4)

**Product under test:** Toolshop (`https://practicesoftwaretesting.com/` and `https://api.practicesoftwaretesting.com/`)
**Last updated:** 2026-12-10

## DEF-01 — `GET /products/search` without `q` returns HTTP 200 with empty data instead of a `4xx` response

* **Related Scenario / Assumption:** `S15`, Assumption `A15`
* **Severity / Type:** Medium — API contract / negative-input handling discrepancy (no `5xx` server error)
* **Steps to Reproduce:**
  1. Send a `GET` request to `https://api.practicesoftwaretesting.com/products/search` with header `Accept: application/json` and no `q` query parameter:
     ```bash
     curl -i -s "[https://api.practicesoftwaretesting.com/products/search](https://api.practicesoftwaretesting.com/products/search)" -H "Accept: application/json"
     ```
* **Expected Result:** Per `S15` and `A15` (treating `q` as a required search parameter), an omitted `q` is rejected with a `4xx` client error status rather than `200 OK` (and never a `5xx` error).
* **Actual Result:** The endpoint returned `HTTP/2 200` with an empty result payload:
  `{"current_page":1,"data":[],"from":null,"last_page":1,"per_page":9,"to":null,"total":0}`
* **Evidence:** Manual `curl` execution on `2026-12-10` (`HTTP/2 200`, `total: 0`, `data: []`).
* **Open Question / Next Step:** Confirm with the Product Owner and API documentation whether returning `200` with empty `data: []` when `q` is omitted is intentional behavior or should return a `4xx` status.

---

## Template for Any Additional Confirmed UI or UI-vs.-API Discrepancies

* **Related Scenario / Assumption:** `S<id>`, `PO<id>` / `A<id>`
* **Severity / Type:** <High / Medium / Low> — <UI bug / API bug / UI-vs.-API mismatch>
* **Steps to Reproduce:** <Exact browser or API steps>
* **Expected Result:** <Rule from PO answer, brief, API doc, or assumption>
* **Actual Result:** <What actually happened>
* **Evidence:** <Screenshot path/link or request/response output>