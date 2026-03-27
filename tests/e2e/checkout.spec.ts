import { test, expect } from '../../fixtures/index';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage } from '../../pages/CheckoutPage';
import { CheckoutOverviewPage } from '../../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../../pages/CheckoutCompletePage';

test.describe('SauceDemo — Sauce Labs Fleece Jacket purchase', () => {
  test('adds the jacket to cart and completes checkout successfully', async ({
    page,
    credentials,
    checkoutFormData,
    productName,
  }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const overviewPage = new CheckoutOverviewPage(page);
    const completePage = new CheckoutCompletePage(page);

    // ── Step 1: Navigate and log in ───────────────────────────────────────────
    await test.step('Navigate to SauceDemo and log in', async () => {
      await loginPage.navigate();
      await loginPage.login(credentials.username, credentials.password);
      await expect(page).toHaveURL(/inventory/);
    });

    // ── Step 2: Capture product details from inventory ────────────────────────
    let capturedName: string;
    let capturedPrice: string;

    await test.step(`Capture name and price of "${productName}"`, async () => {
      capturedName = await inventoryPage.getProductName(productName);
      capturedPrice = await inventoryPage.getProductPrice(productName);

      expect(capturedName).toBe(productName);
      expect(capturedPrice).toMatch(/^\$[\d.]+$/);
    });

    // ── Step 3: Add to cart ───────────────────────────────────────────────────
    await test.step('Add product to cart', async () => {
      await inventoryPage.addProductToCart(productName);
    });

    // ── Step 4: Open cart and validate name + price ───────────────────────────
    await test.step('Open cart and validate captured values', async () => {
      await inventoryPage.openCart();
      await expect(page).toHaveURL(/cart/);

      const cartName = await cartPage.getCartItemName();
      const cartPrice = await cartPage.getCartItemPrice();

      expect(cartName, 'Cart item name must match inventory name').toBe(capturedName!);
      expect(cartPrice, 'Cart item price must match inventory price').toBe(capturedPrice!);
    });

    // ── Step 5: Proceed to checkout and fill form ─────────────────────────────
    await test.step('Proceed to checkout and fill personal details', async () => {
      await cartPage.proceedToCheckout();
      await expect(page).toHaveURL(/checkout-step-one/);

      await checkoutPage.fillForm(
        checkoutFormData.firstName,
        checkoutFormData.lastName,
        checkoutFormData.postalCode,
      );
      await checkoutPage.continue();
      await expect(page).toHaveURL(/checkout-step-two/);
    });

    // ── Step 6: Confirm overview and finish ───────────────────────────────────
    await test.step('Review order overview and finish', async () => {
      await overviewPage.finish();
      await expect(page).toHaveURL(/checkout-complete/);
    });

    // ── Step 7: Assert confirmation page is displayed ─────────────────────────
    await test.step('Assert order confirmation is displayed', async () => {
      const isConfirmed = await completePage.isVisible();
      expect(isConfirmed, 'Checkout complete page must show confirmation heading').toBe(true);

      const message = await completePage.getConfirmationMessage();
      expect(message.toLowerCase()).toContain('thank you for your order');
    });
  });
});
