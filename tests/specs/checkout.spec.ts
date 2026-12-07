import { test, expect } from '../fixtures';
import { customer, products, money } from '../data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ signedIn, shop, checkout }) => {
    await shop.add(products.backpack.name);
    await shop.add(products.bikeLight.name);
    await shop.openCart();
    await checkout.start();
  });
  test('CHECK-01 completes purchase with independently calculated totals @smoke', async ({ checkout, page, shop }) => {
    await test.step('Enter customer details', async () => {
      await checkout.fillCustomer(customer);
      await checkout.continue();
    });
    await test.step('Verify items, subtotal, tax and total before purchase', async () => {
      await expect(shop.items).toHaveCount(2);
      for (const product of Object.values(products)) {
        await expect(shop.item(product.name).getByTestId('inventory-item-price')).toHaveText(money(product.priceCents));
        await expect(shop.item(product.name).getByTestId('item-quantity')).toHaveText('1');
      }
      const subtotal = products.backpack.priceCents + products.bikeLight.priceCents;
      const tax = Math.round(subtotal * 0.08);
      await expect(page.getByTestId('subtotal-label')).toHaveText(`Item total: ${money(subtotal)}`);
      await expect(page.getByTestId('tax-label')).toHaveText(`Tax: ${money(tax)}`);
      await expect(page.getByTestId('total-label')).toHaveText(`Total: ${money(subtotal + tax)}`);
    });
    await test.step('Finish order and verify cart is cleared', async () => {
      await checkout.finish();
      await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(shop.badge).toHaveCount(0);
      await page.getByRole('button', { name: 'Back Home' }).click();
      await expect(page.getByTestId('title')).toHaveText('Products');
    });
  });
  for (const scenario of [
    { id: 'CHECK-02', field: 'firstName', error: 'First Name is required' },
    { id: 'CHECK-03', field: 'lastName', error: 'Last Name is required' },
    { id: 'CHECK-04', field: 'postalCode', error: 'Postal Code is required' },
  ] as const) {
    test(`${scenario.id} validates missing ${scenario.field}`, async ({ checkout, page }) => {
      await checkout.fillCustomer({ ...customer, [scenario.field]: '' });
      await checkout.continue();
      await expect(page.getByTestId('error')).toContainText(scenario.error);
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  }
  test('CHECK-05 cancelling checkout preserves the cart', async ({ page, shop }) => {
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(page.getByTestId('title')).toHaveText('Your Cart');
    await expect(shop.items).toHaveCount(2);
    await expect(shop.badge).toHaveText('2');
  });
});
