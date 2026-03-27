import { Page } from '@playwright/test';

export class CheckoutOverviewPage {
  private readonly finishButton = this.page.getByRole('button', { name: /finish/i });

  constructor(private readonly page: Page) {}

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
