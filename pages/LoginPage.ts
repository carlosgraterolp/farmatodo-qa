import { Page } from '@playwright/test';

export class LoginPage {
  private readonly usernameInput = this.page.getByRole('textbox', { name: /username/i });
  private readonly passwordInput = this.page.getByRole('textbox', { name: /password/i });
  private readonly loginButton = this.page.getByRole('button', { name: /login/i });

  constructor(private readonly page: Page) {}

  async navigate(): Promise<void> {
    await this.page.goto('https://www.saucedemo.com');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
