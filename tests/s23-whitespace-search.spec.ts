import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/search.page';

const API = process.env.API_BASE_URL ?? 'https://api.practicesoftwaretesting.com';

test('S23 leading and trailing spaces match trimmed search results', async ({ page, request }) => {
  const search = new SearchPage(page);
  await search.open();

  await search.search('  pliers  ');
  const trimmedUiNames = await search.expectOnlyProductsContaining('  pliers  ', 'pliers');

  const apiResponse = await request.get(`${API}/products/search`, {
    params: { q: 'pliers' },
    headers: { Accept: 'application/json' },
  });
  expect(apiResponse.status()).toBe(200);
  const apiBody = await apiResponse.json();
  const apiNames: string[] = (apiBody.data ?? []).map((p: { name: string }) => p.name.trim());

  expect([...trimmedUiNames].sort()).toEqual([...apiNames].sort());
});

test('S23 spaces-only search does not crash or leave a blank page', async ({ page }) => {
  const search = new SearchPage(page);
  await search.open();

  await search.search('   ', [200, 400, 422], false);
  await search.expectSafeNonBlankState('   ');
});