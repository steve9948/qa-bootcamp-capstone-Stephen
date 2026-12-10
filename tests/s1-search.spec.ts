import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/search.page';

const API = 'https://api.practicesoftwaretesting.com';

/**
 * S1 Search returns only matching products, and the list matches the API (UI)
 *
 * Expected result (rule): every product name contains the search term, ignoring
 * case, and there is at least one product.
 * Source: Product Owner's answers PO1 (case does not matter) and PO2 (matches
 * part of a name), and the brief ("accurate").
 * The API list is only a cross-check, not the source of the expected result.
 * Creates no data, so there is nothing to clean up.
 */
test('S1 Search "pliers" returns only matching products, and the list matches the API', async ({ page, request }) => {
  const search = new SearchPage(page);

  await search.open();
  await search.search('pliers');

  // The rule: every name contains "pliers"
  const uiNames = await search.expectOnlyProductsContaining('pliers');

  // Cross-check with the API
  const response = await request.get(`${API}/products/search?q=pliers`, {
    headers: { Accept: 'application/json' },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  const apiNames: string[] = body.data.map((product: { name: string }) => product.name.trim());

  expect([...uiNames].sort(), 'UI names should equal the API names').toEqual([...apiNames].sort());
  // Valid while the results fit on one page, which they do for "pliers"
  expect(body.total, 'API total should equal the number of products shown').toBe(uiNames.length);
});
