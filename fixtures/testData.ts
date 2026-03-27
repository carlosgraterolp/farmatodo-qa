/**
 * Centralised test data for both API and E2E suites.
 *
 * Using a fixtures file keeps credentials and expected values out of
 * test logic and makes updates trivial.
 */

export const sauceCredentials = {
  username: 'standard_user',
  password: 'secret_sauce',
} as const;

export const checkoutForm = {
  firstName: 'Jane',
  lastName: 'Doe',
  postalCode: '10001',
} as const;

export const targetProduct = {
  name: 'Sauce Labs Fleece Jacket',
} as const;

export const squirtleEvolutionChain = ['blastoise', 'squirtle', 'wartortle'] as const;
