import { Locator, Page } from "@playwright/test";

export interface LeadData {
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  source: string;
  description: string;
}

export class LeadsPage {
  private readonly page: Page;

  // Locators
  private readonly leadsLink: Locator;
  private readonly createLeadLink: Locator;
  private readonly findLeadsLink: Locator;
  private readonly createLeadForm: Locator;
  private readonly findLeadsForm: Locator;
  private readonly searchButton: Locator;
  private readonly leadListHeading: Locator;

  /**
   * Creates the CRM leads page object.
   * @param page Playwright page used by this page object.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors and accessible page roles.
    this.leadsLink = page.getByRole("link", {
      name: "Leads",
      exact: true,
    });
    this.createLeadLink = page.getByRole("link", {
      name: "Create Lead",
      exact: true,
    });
    this.findLeadsLink = page.getByRole("link", {
      name: "Find Leads",
      exact: true,
    });
    this.createLeadForm = page
      .locator("form")
      .filter({ has: page.locator("#createLeadForm_companyName") });
    this.findLeadsForm = page
      .locator("form")
      .filter({ has: page.locator('input[name="id"]') });
    this.searchButton = page.getByRole("button", {
      name: "Find Leads",
      exact: true,
    });
    this.leadListHeading = page.getByText("Lead List", { exact: true });
  }

  /**
   * Opens the CRM Leads module.
   * @returns A promise that resolves after the Leads page loads.
   */
  async openLeads(): Promise<void> {
    if (new URL(this.page.url()).pathname.includes("/crmsfa/control/leadsMain")) {
      await this.createLeadLink.waitFor({ state: "visible" });
      return;
    }

    await this.leadsLink.click();
    await this.createLeadLink.waitFor({ state: "visible" });
  }

  /**
   * Opens the full lead creation form.
   * @returns A promise that resolves after the create form loads.
   */
  async openCreateLeadForm(): Promise<void> {
    await this.createLeadLink.click();
    await this.createLeadForm
      .locator("#createLeadForm_companyName")
      .waitFor({ state: "visible" });
  }

  /**
   * Creates a lead using the values supplied by the test.
   * @param lead Lead details to enter in the CRM form.
   * @returns A promise that resolves after the form is submitted.
   */
  async createLead(lead: LeadData): Promise<void> {
    await this.openCreateLeadForm();
    await this.createLeadForm
      .locator("#createLeadForm_companyName")
      .fill(lead.companyName);
    await this.createLeadForm
      .locator("#createLeadForm_firstName")
      .fill(lead.firstName);
    await this.createLeadForm
      .locator("#createLeadForm_lastName")
      .fill(lead.lastName);
    await this.createLeadForm
      .locator("#createLeadForm_primaryPhoneNumber")
      .fill(lead.phone);
    await this.createLeadForm
      .locator("#createLeadForm_primaryEmail")
      .fill(lead.email);
    await this.createLeadForm
      .locator("#createLeadForm_dataSourceId")
      .selectOption({ label: lead.source });
    await this.createLeadForm
      .locator("#createLeadForm_description")
      .fill(lead.description);
    await this.createLeadForm
      .getByRole("button", { name: "Create Lead", exact: true })
      .click();
    await this.leadListHeading.waitFor({ state: "visible" });
  }

  /**
   * Checks that submitted lead details are visible on the lead record page.
   * @param lead Lead details that should appear on the record.
   * @returns True when the key submitted values are visible.
   */
  async areLeadDetailsVisible(lead: LeadData): Promise<boolean> {
    const exactValues = [
      lead.firstName,
      lead.lastName,
      lead.email,
      lead.source,
      lead.description,
    ];

    for (const value of exactValues) {
      if (!(await this.page.getByText(value, { exact: true }).isVisible())) {
        return false;
      }
    }

    return (
      (await this.page.getByText(lead.companyName, { exact: false }).isVisible()) &&
      (await this.page.getByText(lead.phone, { exact: false }).isVisible())
    );
  }

  /**
   * Checks whether the saved lead has the expected initial status.
   * @returns True when the Assigned status is visible.
   */
  async isAssignedStatusVisible(): Promise<boolean> {
    return this.page.getByText("Assigned", { exact: true }).isVisible();
  }

  /**
   * Searches leads by first name using the CRM Find Leads form.
   * @param firstName Full or partial first name to search for.
   * @returns A promise that resolves after the results are loaded.
   */
  async searchByFirstName(firstName: string): Promise<void> {
    await this.openLeads();
    await this.findLeadsLink.click();
    await this.findLeadsForm.locator('input[name="firstName"]').fill(firstName);
    await this.searchButton.click();
    await this.leadListHeading.waitFor({ state: "visible" });
  }

  /**
   * Checks whether a lead matching all submitted identity fields appears in results.
   * @param lead Lead identity fields to locate in a result row.
   * @returns True when a matching result row is visible.
   */
  async isLeadSearchResultVisible(lead: LeadData): Promise<boolean> {
    const matchingRows = this.page
      .getByRole("row")
      .filter({ hasText: lead.firstName })
      .filter({ hasText: lead.lastName })
      .filter({ hasText: lead.companyName });
    const count = await matchingRows.count();

    return count > 0 && matchingRows.first().isVisible();
  }

  /**
   * Opens the matching lead record from the search results.
   * @param lead Lead identity fields to locate in a result row.
   * @returns A promise that resolves after the lead record loads.
   */
  async openLeadRecord(lead: LeadData): Promise<void> {
    const matchingRow = this.page
      .getByRole("row")
      .filter({ hasText: lead.firstName })
      .filter({ hasText: lead.lastName })
      .filter({ hasText: lead.companyName });

    await matchingRow
      .getByRole("link", { name: lead.firstName, exact: true })
      .click();
    await this.page
      .getByText("View Lead", { exact: true })
      .waitFor({ state: "visible" });
  }

  /**
   * Checks whether a lead row with the supplied first name appears in results.
   * @param firstName First name to look for.
   * @returns True when at least one matching result row is visible.
   */
  async hasLeadResult(firstName: string): Promise<boolean> {
    const matchingRows = this.page
      .getByRole("row")
      .filter({ hasText: firstName });
    const count = await matchingRows.count();

    return count > 0 && matchingRows.first().isVisible();
  }

  /**
   * Checks that the lead search results section remains available.
   * @returns True when the Lead List heading is visible.
   */
  async isLeadListVisible(): Promise<boolean> {
    return this.leadListHeading.isVisible();
  }
}
