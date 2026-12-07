import { test as base, expect } from '@playwright/test';
import { LoginPage, ShopPage, CheckoutPage } from './pages';

type Fixtures = { login: LoginPage; shop: ShopPage; checkout: CheckoutPage; signedIn: void };
export const test = base.extend<Fixtures>({
  login: async ({ page }, use) => { await use(new LoginPage(page)); },
  shop: async ({ page }, use) => { await use(new ShopPage(page)); },
  checkout: async ({ page }, use) => { await use(new CheckoutPage(page)); },
  // Opt in per test/describe. Every test owns a fresh browser context and cart.
  signedIn: async ({ login, page }, use) => {
    await login.goto();
    await login.login();
    await expect(page.getByTestId('title')).toHaveText('Products');
    await use();
  },
});
export { expect };
