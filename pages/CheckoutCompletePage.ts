import { Page } from '@playwright/test';

export class CheckoutCompletePage {
  private readonly confirmationHeader = this.page.getByRole('heading', {
    name: /thank you for your order/i,
  });

  constructor(private readonly page: Page) {}

  async getConfirmationMessage(): Promise<string> {
    return this.confirmationHeader.innerText();
  }

  async isVisible(): Promise<boolean> {
    return this.confirmationHeader.isVisible();
  }
}
