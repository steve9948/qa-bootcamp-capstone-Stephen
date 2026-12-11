import { test, expect } from '@playwright/test';
import { SearchPage } from '../pages/search.page';

const API = process.env.API_BASE_URL ?? 'https://api.practicesoftwaretesting.com';

test('S1 & S21 UI search is case-insensitive and matches API results', async ({ page, request }) => {
  const search = new SearchPage(page);
  await search.open();

  for (const query of ['pliers', 'Pliers', 'PLIERS']) {
    await search.search(query);
    const uiNames = await search.expectOnlyProductsContaining(query, 'pliers');

    const response = await request.get(`${API}/products/search`, {
      params: { q: query },
      headers: { Accept: 'application/json' },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    const apiNames: string[] = (body.data ?? []).map((p: { name: string }) => p.name.trim());

    expect([...uiNames].sort()).toEqual([...apiNames].sort());
  }
});

test('S22 UI search matches a substring anywhere inside a product name', async ({ page, request }) => {
  const catalogRes = await request.get(`${API}/products`, {
    headers: { Accept: 'application/json' },
  });
  expect(catalogRes.status()).toBe(200);
  const catalogBody = await catalogRes.json();
  const products: Array<{ name?: string }> = Array.isArray(catalogBody)
    ? catalogBody
    : (catalogBody.data ?? []);

  // Pick a product with a name >= 5 chars and take a 3-letter substring from the middle.
  const target = products.find((p) => typeof p.name === 'string' && p.name.trim().length >= 5);
  expect(target?.name, 'catalog should contain at least one product with a name of 5+ characters').toBeTruthy();

  const cleanName = target!.name!.trim();
  const start = Math.floor(cleanName.length / 2) - 1;
  const substring = cleanName.slice(start, start + 3);

  const search = new SearchPage(page);
  await search.open();
  await search.search(substring);

  const uiNames = await search.expectOnlyProductsContaining(substring, substring);
  expect(uiNames.some((name) => name.includes(cleanName))).toBe(true);
});