import { test, expect, type APIRequestContext } from '@playwright/test';

// Base API URL; overridable via API_BASE_URL for different environments.
const API_BASE = process.env.API_BASE_URL ?? 'https://api.practicesoftwaretesting.com';

interface ProductItem {
  id?: string | number;
  name?: string;
  price?: number;
}

/** Normalizes both wrapped ({ data: [...] }) and top-level array API responses. */
function extractProducts(payload: unknown): ProductItem[] {
  if (Array.isArray(payload)) {
    return payload as ProductItem[];
  }
  if (payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)) {
    return (payload as { data: ProductItem[] }).data;
  }
  return [];
}

/** Sends GET /products with sort + page params, asserts 200 OK, and returns the product list. */
async function fetchSortedPage(
  request: APIRequestContext,
  sortParam: 'price,asc' | 'price,desc',
  page: number
): Promise<ProductItem[]> {
  const response = await request.get(`${API_BASE}/products`, {
    params: {
      sort: sortParam,
      page,
    },
  });

  expect(response.status(), `GET /products?sort=${sortParam}&page=${page} should return 200`).toBe(200);
  const body = await response.json();
  return extractProducts(body);
}

test('S24 API price sorting holds across pages for ascending and descending order', async ({ request }) => {
  // Read-only GET check: no synthetic test records created, so no fixture cleanup is needed.
  // Verify ascending price order holds both within each page and across the page 1 -> page 2 boundary.
  const ascPage1 = await fetchSortedPage(request, 'price,asc', 1);
  expect(ascPage1.length, 'page 1 (price,asc) should return products').toBeGreaterThan(0);

  const ascPage2 = await fetchSortedPage(request, 'price,asc', 2);
  expect(ascPage2.length, 'page 2 (price,asc) should return products').toBeGreaterThan(0);

  const ascCombined = [...ascPage1, ...ascPage2].map((p) => {
    expect(typeof p.price, `product "${p.name ?? p.id ?? 'unknown'}" should have a numeric price`).toBe('number');
    return p.price as number;
  });

  for (let i = 1; i < ascCombined.length; i++) {
    expect(
      ascCombined[i],
      `ascending price order violated between index ${i - 1} (${ascCombined[i - 1]}) and ${i} (${ascCombined[i]})`
    ).toBeGreaterThanOrEqual(ascCombined[i - 1]);
  }

  // Verify descending price order holds across page 1 and page 2 without boundary inversions.
  const descPage1 = await fetchSortedPage(request, 'price,desc', 1);
  expect(descPage1.length, 'page 1 (price,desc) should return products').toBeGreaterThan(0);

  const descPage2 = await fetchSortedPage(request, 'price,desc', 2);
  expect(descPage2.length, 'page 2 (price,desc) should return products').toBeGreaterThan(0);

  const descCombined = [...descPage1, ...descPage2].map((p) => {
    expect(typeof p.price, `product "${p.name ?? p.id ?? 'unknown'}" should have a numeric price`).toBe('number');
    return p.price as number;
  });

  for (let i = 1; i < descCombined.length; i++) {
    expect(
      descCombined[i],
      `descending price order violated between index ${i - 1} (${descCombined[i - 1]}) and ${i} (${descCombined[i]})`
    ).toBeLessThanOrEqual(descCombined[i - 1]);
  }
});