import { type Page, type Locator } from '@playwright/test';
import { accounts, type customer } from './data';

export class LoginPage {
  readonly error: Locator;
  constructor(readonly page: Page) { this.error = page.getByTestId('error'); }
  async goto() { await this.page.goto('/'); }
  async login(username: string = accounts.standard, password: string = accounts.password) {
    await this.page.getByRole('textbox', { name: 'Username', exact: true }).fill(username);
    await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(password);
    await this.page.getByRole('button', { name: 'Login', exact: true }).click();
  }
}

export class ShopPage {
  readonly items: Locator;
  readonly badge: Locator;
  constructor(readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.badge = page.getByTestId('shopping-cart-badge');
  }
  item(name: string) {
    return this.items.filter({ has: this.page.getByTestId('inventory-item-name').filter({ hasText: name }) });
  }
  async add(name: string) { await this.item(name).getByRole('button', { name: 'Add to cart', exact: true }).click(); }
  async remove(name: string) { await this.item(name).getByRole('button', { name: 'Remove', exact: true }).click(); }
  async openCart() { await this.page.getByTestId('shopping-cart-link').click(); }
  async sort(value: 'az' | 'za' | 'lohi' | 'hilo') {
    await this.page.getByRole('combobox', { name: 'Sort products' }).selectOption(value);
  }
  async logout() {
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}

export class CheckoutPage {
  constructor(readonly page: Page) {}
  async start() { await this.page.getByRole('button', { name: 'Checkout', exact: true }).click(); }
  async fillCustomer(details: typeof customer) {
    await this.page.getByRole('textbox', { name: 'First Name' }).fill(details.firstName);
    await this.page.getByRole('textbox', { name: 'Last Name' }).fill(details.lastName);
    await this.page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill(details.postalCode);
  }
  async continue() { await this.page.getByRole('button', { name: 'Continue', exact: true }).click(); }
  async finish() { await this.page.getByRole('button', { name: 'Finish', exact: true }).click(); }
}
