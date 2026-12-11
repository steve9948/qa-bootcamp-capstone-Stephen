import { test, expect, type APIRequestContext } from '@playwright/test';

// Base API URL; overridable via API_BASE_URL for different environments.
const API_BASE = process.env.API_BASE_URL ?? 'https://api.practicesoftwaretesting.com';

interface ProductItem {
  id?: string | number;
  name?: string;
  price?: number;
}

interface SortedCatalogResult {
  products: ProductItem[];
  lastPage: number;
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

/** Extracts pagination last_page when present, defaulting to 1 for single-page or array responses. */
function extractLastPage(payload: unknown): number {
  if (payload && typeof payload === 'object') {
    const rawLastPage = Number((payload as { last_page?: unknown }).last_page);
    if (Number.isFinite(rawLastPage) && rawLastPage >= 1) {
      return Math.floor(rawLastPage);
    }
  }
  return 1;
}

/** Sends GET /products with sort + page params, asserts 200 OK, and returns products + lastPage. */
async function fetchSortedPage(
  request: APIRequestContext,
  sortParam: 'price,asc' | 'price,desc',
  page: number
): Promise<SortedCatalogResult> {
  const response = await request.get(`${API_BASE}/products`, {
    params: {
      sort: sortParam,
      page,
    },
    headers: { Accept: 'application/json' },
  });

  expect(response.status(), `GET /products?sort=${sortParam}&page=${page} should return 200`).toBe(200);
  const body = await response.json();
  return {
    products: extractProducts(body),
    lastPage: extractLastPage(body),
  };
}

/** Fetches every page from 1 through last_page and returns the full ordered product list. */
async function fetchAllSortedPages(
  request: APIRequestContext,
  sortParam: 'price,asc' | 'price,desc'
): Promise<ProductItem[]> {
  const first = await fetchSortedPage(request, sortParam, 1);
  expect(first.products.length, `page 1 (${sortParam}) should return products`).toBeGreaterThan(0);

  const allProducts: ProductItem[] = [...first.products];

  for (let page = 2; page <= first.lastPage; page++) {
    const next = await fetchSortedPage(request, sortParam, page);
    expect(next.products.length, `page ${page} (${sortParam}) should return products`).toBeGreaterThan(0);
    allProducts.push(...next.products);
  }

  return allProducts;
}

/** Extracts numeric prices and asserts monotonic ordering across the entire catalog (PO8 + A16). */
function assertCatalogPriceOrder(
  products: ProductItem[],
  direction: 'asc' | 'desc',
  sortParam: string
) {
  const prices = products.map((p) => {
    expect(typeof p.price, `product "${p.name ?? p.id ?? 'unknown'}" should have a numeric price`).toBe('number');
    return p.price as number;
  });

  for (let i = 1; i < prices.length; i++) {
    if (direction === 'asc') {
      expect(
        prices[i],
        `ascending price order (${sortParam}) violated between index ${i - 1} (${prices[i - 1]}) and ${i} (${prices[i]})`
      ).toBeGreaterThanOrEqual(prices[i - 1]);
    } else {
      expect(
        prices[i],
        `descending price order (${sortParam}) violated between index ${i - 1} (${prices[i - 1]}) and ${i} (${prices[i]})`
      ).toBeLessThanOrEqual(prices[i - 1]);
    }
  }
}

test('S24 API price sorting holds across all pages for ascending and descending order', async ({ request }) => {
  // Read-only GET check: no synthetic test records created, so no fixture cleanup is needed.
  // PO8: sort applies to all results across all pages; A16: equal prices are allowed in non-decreasing/non-increasing order.
  const ascProducts = await fetchAllSortedPages(request, 'price,asc');
  assertCatalogPriceOrder(ascProducts, 'asc', 'price,asc');

  const descProducts = await fetchAllSortedPages(request, 'price,desc');
  assertCatalogPriceOrder(descProducts, 'desc', 'price,desc');
});