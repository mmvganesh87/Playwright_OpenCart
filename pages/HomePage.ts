import { Locator, Page } from "@playwright/test";

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly welcomeHeading: Locator;
  private readonly crmWorkspaceLink: Locator;
  private readonly moduleLinks: Locator[];
  private readonly logoutLink: Locator;
  private readonly crmLoginPrompt: Locator;

  /**
   * Creates the Leaftaps authenticated home page object.
   * @param page Playwright page used by this page object.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors and accessible page roles.
    this.welcomeHeading = page.getByRole("heading", { name: /^Welcome / });
    this.crmWorkspaceLink = page.getByRole("link", { name: "CRM/SFA" });
    this.moduleLinks = [
      page.getByRole("link", { name: "Leads", exact: true }),
      page.getByRole("link", { name: "Contacts", exact: true }),
      page.getByRole("link", { name: "Accounts", exact: true }),
      page.getByRole("link", { name: "Cases", exact: true }),
      page.getByRole("link", { name: "Activities", exact: true }),
      page.getByRole("link", { name: "Opportunities", exact: true }),
    ];
    this.logoutLink = page.getByRole("link", {
      name: "Logout",
      exact: true,
    });
    this.crmLoginPrompt = page.getByText("Opentaps CRMSFA Login", {
      exact: true,
    });
  }

  /**
   * Checks that the post-login welcome screen is displayed.
   * @returns True when the CRM welcome heading and workspace link are visible.
   */
  async isWelcomePageVisible(): Promise<boolean> {
    return (
      (await this.welcomeHeading.isVisible()) &&
      (await this.crmWorkspaceLink.isVisible())
    );
  }

  /**
   * Opens the CRM/SFA workspace from the Leaftaps welcome screen.
   * @returns A promise that resolves after the CRM home page loads.
   */
  async openCrmWorkspace(): Promise<void> {
    await this.crmWorkspaceLink.click();
    await this.moduleLinks[0].waitFor({ state: "visible" });
  }

  /**
   * Checks that all expected CRM modules are available to the user.
   * @returns True when the requested CRM module links are visible.
   */
  async isAuthenticatedNavigationVisible(): Promise<boolean> {
    for (const moduleLink of this.moduleLinks) {
      if (!(await moduleLink.isVisible())) {
        return false;
      }
    }

    return true;
  }

  /**
   * Checks that the authenticated CRM header displays the supplied username.
   * @param username CRM username to find in the authenticated header.
   * @returns True when the username is visible.
   */
  async isUserIdentityVisible(username: string): Promise<boolean> {
    return this.page.getByText(username, { exact: false }).isVisible();
  }

  /**
   * Ends the current authenticated CRM session.
   * @returns A promise that resolves after the logout route is reached.
   */
  async logout(): Promise<void> {
    await this.logoutLink.click();
    await this.crmLoginPrompt.waitFor({ state: "visible" });
  }

  /**
   * Navigates directly to the protected CRM home page.
   * @returns A promise that resolves after navigation completes.
   */
  async navigateToProtectedCrm(): Promise<void> {
    const protectedUrl = new URL(
      "/crmsfa/control/main",
      this.page.url(),
    ).toString();
    await this.page.goto(protectedUrl);
  }

  /**
   * Checks that the protected CRM route displays its login prompt.
   * @returns True when access remains outside the authenticated CRM workspace.
   */
  async isCrmLoginPromptVisible(): Promise<boolean> {
    return this.crmLoginPrompt.isVisible();
  }
}
