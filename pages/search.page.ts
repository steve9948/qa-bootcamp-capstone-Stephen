import { type Page, type Locator, expect } from '@playwright/test';

const HOME = 'https://practicesoftwaretesting.com/';

/**
 * Page object for searching the Toolshop product list.
 * Holds the locators and actions, so the test reads like scenario S1.
 */
export class SearchPage {
  readonly page: Page;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(page: Page) {
    this.page = page;
    // Role-based locators: the same ones that worked in the Week 2 search test
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.productNames = page.getByRole('heading', { level: 5 });
  }

  /** Opens the home page and waits until products are shown. */
  async open() {
    await this.page.goto(HOME);
    //await expect(this.productNames.first()).toBeVisible();
    await expect(this.productNames.first()).toHaveText(/\S+/);
  }

  /** Types a term in the search box and submits it. */
  // async search(term: string) {
  //   await this.searchBox.fill(term);
  //   await this.searchButton.click();
  // }
  /** Types a term in the search box and submits it. */
  async search(term: string) {
    await this.searchBox.fill(term);
    await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/products/search') && res.status() === 200
      ),
      this.searchButton.click(),
    ]);
  }

  /** Names of the products currently shown, with spaces trimmed. */
  async readNames(): Promise<string[]> {
    const texts = await this.productNames.allTextContents();
    return texts.map((text) => text.trim());
  }

  /**
   * Retries until the list shows at least one product and EVERY product name
   * contains the term (case does not matter). Waiting for this condition stops
   * the check passing on the old, unfiltered list. No fixed wait is used.
   * Returns the names it found.
   */
  async expectOnlyProductsContaining(term: string): Promise<string[]> {
    let names: string[] = [];
    await expect(async () => {
      names = await this.readNames();
      expect(names.length, `search "${term}" should return at least one product`).toBeGreaterThan(0);
      for (const name of names) {
        expect(name.toLowerCase(), `product "${name}" should contain "${term}"`).toContain(term.trim().toLowerCase());
      }
    }).toPass({ timeout: 10_000 });
    return names;
  }
}
