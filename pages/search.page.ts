import { type Page, type Locator, expect } from '@playwright/test';

const HOME = 'https://practicesoftwaretesting.com/';

/**
 * Page object for searching the Toolshop product list.
 */
export class SearchPage {
  readonly page: Page;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.productNames = page.getByRole('heading', { level: 5 });
  }

  /** Opens the home page and waits until products are shown. */
  async open() {
    await this.page.goto(HOME);
    await expect(this.productNames.first()).toHaveText(/\S+/, { timeout: 15_000 });
  }

  /**
   * Types a term in the search box, submits, and waits for a response from /products/search.
   * Defaults to expecting HTTP 200 unless allowedStatuses is specified.
   */
  async search(term: string, allowedStatuses: number[] = [200], waitForSearchResponse = true) {
    await this.searchBox.fill(term);
    if (!waitForSearchResponse) {
      await this.searchButton.click();
      return;
    }
    await Promise.all([
      this.page.waitForResponse(
        (res) =>
          res.url().includes('/products/search') &&
          allowedStatuses.includes(res.status()),
        { timeout: 15_000 }
      ),
      this.searchButton.click(),
    ]);
  }

  /** Names of the products currently shown, with spaces trimmed. */
  async readNames(): Promise<string[]> {
    const texts = await this.productNames.allTextContents();
    return texts.map((text) => text.trim()).filter((text) => text.length > 0);
  }

  /**
   * Retries until the list shows at least one product and EVERY product name
   * contains the expected substring (case-insensitive).
   */
  async expectOnlyProductsContaining(term: string, matchTerm = term): Promise<string[]> {
    let names: string[] = [];
    const needle = matchTerm.trim().toLowerCase();
    await expect(async () => {
      names = await this.readNames();
      expect(names.length, `search "${term}" should return at least one product`).toBeGreaterThan(0);
      for (const name of names) {
        expect(name.toLowerCase(), `product "${name}" should contain "${needle}"`).toContain(needle);
      }
    }).toPass({ timeout: 10_000 });
    return names;
  }

  /** Asserts the page stays non-blank and no HTML markup is rendered inside product headings. */
  async expectSafeNonBlankState(rawInput: string) {
    await expect(async () => {
      const bodyText = ((await this.page.locator('body').textContent()) ?? '').trim();
      expect(bodyText.length, `page body should not be blank after searching "${rawInput}"`).toBeGreaterThan(0);

      if (rawInput.includes('<b>')) {
        const htmlMatches = await this.page.locator('h5 b').count();
        expect(htmlMatches, `HTML tag from "${rawInput}" should not render as a <b> element`).toBe(0);
      }
    }).toPass({ timeout: 10_000 });
  }
}