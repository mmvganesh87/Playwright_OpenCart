import { Locator, Page } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly loginHeading: Locator;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly loginError: Locator;

  /**
   * Creates the Leaftaps login page object.
   * @param page Playwright page used by this page object.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors and accessible page roles.
    this.loginHeading = page.getByRole("heading", {
      name: "Leaftaps Login",
      exact: true,
    });
    this.usernameInput = page.getByLabel("Username");
    this.passwordInput = page.getByLabel("Password");
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.loginError = page.getByText(
      /following error occurred during login:/i,
    );
  }

  /**
   * Submits the supplied credentials, leaving whitespace-only fields empty.
   * @param username CRM username from configured test data.
   * @param password CRM password from configured test data.
   * @returns A promise that resolves after the login action.
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username.trim() ? username : "");
    await this.passwordInput.fill(password.trim() ? password : "");
    await this.loginButton.click();
  }

  /**
   * Checks whether the Leaftaps login form is displayed.
   * @returns True when the heading, fields, and login control are visible.
   */
  async isLoginPageVisible(): Promise<boolean> {
    return (
      (await this.loginHeading.isVisible()) &&
      (await this.usernameInput.isVisible()) &&
      (await this.passwordInput.isVisible()) &&
      (await this.loginButton.isVisible())
    );
  }

  /**
   * Checks whether the application displays its login error.
   * @returns True when a login error message is visible.
   */
  async isLoginErrorVisible(): Promise<boolean> {
    return this.loginError.isVisible();
  }
}
