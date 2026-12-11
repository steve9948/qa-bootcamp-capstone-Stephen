import { test } from '@playwright/test';
import { SearchPage } from '../pages/search.page';

const edgeInputs: Array<{ label: string; value: string }> = [
  { label: 'percent', value: '%' },
  { label: 'single-quote', value: "'" },
  { label: 'double-quote', value: '"' },
  { label: 'bold-html-tag', value: '<b>x</b>' },
  { label: 'long-string-250-chars', value: 'a'.repeat(250) },
];

for (const item of edgeInputs) {
  test(`S14 special/edge input (${item.label}) keeps UI non-blank and safe`, async ({ page }) => {
    const search = new SearchPage(page);
    await search.open();

    await search.search(item.value, [200, 400, 422], false);
    await search.expectSafeNonBlankState(item.value);
  });
}