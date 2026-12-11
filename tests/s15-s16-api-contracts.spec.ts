import { test, expect } from '@playwright/test';

const API = process.env.API_BASE_URL ?? 'https://api.practicesoftwaretesting.com';

test('S16 requesting a page beyond last_page returns clean empty data without 5xx', async ({ request }) => {
  const firstPageRes = await request.get(`${API}/products`, {
    params: { page: 1 },
    headers: { Accept: 'application/json' },
  });
  expect(firstPageRes.status()).toBe(200);
  const firstPageBody = await firstPageRes.json();
  const lastPage = Number(firstPageBody.last_page ?? 1);

  const res = await request.get(`${API}/products`, {
    params: { page: lastPage + 990 },
    headers: { Accept: 'application/json' },
  });
  expect(res.status()).toBeLessThan(500);
  const body = await res.json();
  expect(Array.isArray(body.data)).toBe(true);
  expect(body.data).toHaveLength(0);
});

test('S15 GET /products/search without q should reject with 4xx (DEF-01 / A15)', async ({ request }) => {
  test.fail(true, 'DEF-01 / A15: GET /products/search with missing q returns 200 empty instead of 4xx');

  const res = await request.get(`${API}/products/search`, {
    headers: { Accept: 'application/json' },
  });
  expect(res.status()).toBeGreaterThanOrEqual(400);
  expect(res.status()).toBeLessThan(500);
});