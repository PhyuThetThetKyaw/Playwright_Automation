import { test, expect } from '../fixtures';
import { products, money } from '../data';

test.describe('Catalog', () => {
  test.beforeEach(async ({ signedIn }) => {});
  test('CAT-01 displays the six demo products @smoke', async ({ shop }) => {
    await expect(shop.items).toHaveCount(6);
    await expect(shop.item(products.backpack.name).getByTestId('inventory-item-price')).toHaveText(money(products.backpack.priceCents));
  });
  for (const [value, direction] of [['lohi', 'ascending'], ['hilo', 'descending']] as const) {
    test(`CAT-02-${value} sorts prices ${direction}`, async ({ shop, page }) => {
      await shop.sort(value);
      const prices = await page.getByTestId('inventory-item-price').allTextContents();
      const cents = prices.map(price => Math.round(Number(price.replace('$', '')) * 100));
      expect(cents).toHaveLength(6);
      expect(cents).toEqual([...cents].sort((a, b) => value === 'lohi' ? a - b : b - a));
    });
  }
  for (const value of ['az', 'za'] as const) {
    test(`CAT-03-${value} sorts names`, async ({ shop, page }) => {
      await shop.sort(value);
      const names = await page.getByTestId('inventory-item-name').allTextContents();
      expect(names).toHaveLength(6);
      const sorted = [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
      expect(names).toEqual(value === 'az' ? sorted : sorted.reverse());
    });
  }
  test('CAT-04 details retain product identity and price', async ({ shop, page }) => {
    await shop.item(products.backpack.name).getByTestId('item-4-title-link').click();
    // Both screens reuse name/price attributes. Wait for the detail screen
    // before resolving those attributes, which match six nodes in the catalog.
    await expect(page.getByRole('button', { name: 'Back to products' })).toBeVisible();
    await expect(page.getByTestId('inventory-item-name')).toHaveText(products.backpack.name);
    await expect(page.getByTestId('inventory-item-price')).toHaveText(money(products.backpack.priceCents));
    await page.getByRole('button', { name: 'Back to products' }).click();
    await expect(shop.items).toHaveCount(6);
  });
});
