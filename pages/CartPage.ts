import { Page } from '@playwright/test';

export class CartPage {
  private readonly cartItems = this.page.locator('.cart_item');
  private readonly checkoutButton = this.page.getByRole('button', { name: /checkout/i });

  constructor(private readonly page: Page) {}

  async getCartItemName(): Promise<string> {
    return this.cartItems.locator('.inventory_item_name').first().innerText();
  }

  async getCartItemPrice(): Promise<string> {
    return this.cartItems.locator('.inventory_item_price').first().innerText();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
