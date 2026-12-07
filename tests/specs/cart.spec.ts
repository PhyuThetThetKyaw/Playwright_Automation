import { test, expect } from '../fixtures';
import { products, money } from '../data';

test.describe('Shopping cart', () => {
  test.beforeEach(async ({ signedIn }) => {});
  test('CART-01 adds two distinct items with correct prices @smoke', async ({ shop }) => {
    await shop.add(products.backpack.name);
    await shop.add(products.bikeLight.name);
    await expect(shop.badge).toHaveText('2');
    await shop.openCart();
    await expect(shop.items).toHaveCount(2);
    for (const product of Object.values(products)) {
      await expect(shop.item(product.name).getByTestId('inventory-item-price')).toHaveText(money(product.priceCents));
    }
  });
  test('CART-02 removing the last item clears the badge and cart', async ({ shop }) => {
    await shop.add(products.backpack.name);
    await shop.openCart();
    await shop.remove(products.backpack.name);
    await expect(shop.items).toHaveCount(0);
    await expect(shop.badge).toHaveCount(0);
  });
  test('CART-03 cart persists after reload and return to catalog', async ({ shop, page }) => {
    await shop.add(products.bikeLight.name);
    await page.reload();
    await expect(shop.badge).toHaveText('1');
    await shop.openCart();
    await expect(shop.item(products.bikeLight.name)).toBeVisible();
    await page.getByRole('button', { name: 'Continue Shopping' }).click();
    await expect(shop.item(products.bikeLight.name).getByRole('button', { name: 'Remove', exact: true })).toBeVisible();
  });
});
