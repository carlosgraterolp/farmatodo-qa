import { Page } from '@playwright/test';

export class CheckoutPage {
  private readonly firstNameInput = this.page.getByRole('textbox', { name: /first name/i });
  private readonly lastNameInput = this.page.getByRole('textbox', { name: /last name/i });
  private readonly postalCodeInput = this.page.getByRole('textbox', { name: /zip\/postal code/i });
  private readonly continueButton = this.page.getByRole('button', { name: /continue/i });

  constructor(private readonly page: Page) {}

  async fillForm(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
