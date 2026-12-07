// Public credentials published by SauceDemo, not private account secrets.
export const accounts = {
  standard: 'standard_user',
  locked: 'locked_out_user',
  password: 'secret_sauce',
} as const;
export const products = {
  backpack: { name: 'Sauce Labs Backpack', priceCents: 2999 },
  bikeLight: { name: 'Sauce Labs Bike Light', priceCents: 999 },
} as const;
export const customer = { firstName: 'Demo', lastName: 'Tester', postalCode: '10110' };
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
