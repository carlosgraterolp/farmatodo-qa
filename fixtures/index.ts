import { test as base } from '@playwright/test';
import type { SauceCredentials, CheckoutFormData } from '../types/sauce';

/**
 * Typed test fixtures for the SauceDemo E2E suite.
 *
 * Benefits over raw imports from testData.ts:
 *   1. Credentials and form values are injected as Playwright fixtures,
 *      so they can be overridden per-project via environment variables
 *      without touching any test file.
 *   2. The test signature documents its data dependencies explicitly.
 *   3. TypeScript enforces the shape at the call site.
 *
 * Environment-variable overrides (all optional):
 *   SAUCE_USERNAME, SAUCE_PASSWORD
 *   CHECKOUT_FIRST_NAME, CHECKOUT_LAST_NAME, CHECKOUT_POSTAL_CODE
 *   TARGET_PRODUCT_NAME
 */

type E2EFixtures = {
  credentials: SauceCredentials;
  checkoutFormData: CheckoutFormData;
  productName: string;
};

export const test = base.extend<E2EFixtures>({
  credentials: async ({}, use) => {
    await use({
      username: process.env.SAUCE_USERNAME ?? 'standard_user',
      password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
    });
  },

  checkoutFormData: async ({}, use) => {
    await use({
      firstName: process.env.CHECKOUT_FIRST_NAME ?? 'Jane',
      lastName: process.env.CHECKOUT_LAST_NAME ?? 'Doe',
      postalCode: process.env.CHECKOUT_POSTAL_CODE ?? '10001',
    });
  },

  productName: async ({}, use) => {
    await use(process.env.TARGET_PRODUCT_NAME ?? 'Sauce Labs Fleece Jacket');
  },
});

export { expect } from '@playwright/test';
