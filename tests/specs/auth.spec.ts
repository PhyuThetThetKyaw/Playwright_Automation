import { test, expect } from '../fixtures';
import { accounts } from '../data';

test.describe('Authentication', () => {
  test('AUTH-01 valid user reaches the catalog @smoke', async ({ login, page }) => {
    await login.goto();
    await login.login();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });
  for (const scenario of [
    { id: 'AUTH-02', label: 'locked user', username: accounts.locked, password: accounts.password, error: 'Sorry, this user has been locked out.' },
    { id: 'AUTH-03', label: 'incorrect password', username: accounts.standard, password: 'incorrect-password', error: 'Username and password do not match any user in this service' },
    { id: 'AUTH-04', label: 'missing username', username: '', password: accounts.password, error: 'Username is required' },
    { id: 'AUTH-05', label: 'missing password', username: accounts.standard, password: '', error: 'Password is required' },
  ]) {
    test(`${scenario.id} rejects ${scenario.label}`, async ({ login, page }) => {
      await login.goto();
      await login.login(scenario.username, scenario.password);
      await expect(login.error).toContainText(scenario.error);
      await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeVisible();
    });
  }
  test('AUTH-06 logout prevents direct catalog access', async ({ signedIn, shop, page }) => {
    await shop.logout();
    await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeVisible();
    await page.goto('/inventory.html');
    await expect(page.getByTestId('error')).toContainText("You can only access '/inventory.html' when you are logged in.");
  });
});
