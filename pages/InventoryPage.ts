import { Page, Locator } from '@playwright/test';

export class InventoryPage {
  private readonly inventoryItems = this.page.locator('.inventory_item');

  constructor(private readonly page: Page) {}

  /**
   * Finds an inventory card by exact product name.
   */
  private getItemCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async getProductName(productName: string): Promise<string> {
    return this.getItemCard(productName)
      .locator('.inventory_item_name')
      .innerText();
  }

  async getProductPrice(productName: string): Promise<string> {
    return this.getItemCard(productName)
      .locator('.inventory_item_price')
      .innerText();
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.getItemCard(productName)
      .getByRole('button', { name: /add to cart/i })
      .click();
  }

  async openCart(): Promise<void> {
    await this.page.locator('.shopping_cart_link').click();
  }
}
