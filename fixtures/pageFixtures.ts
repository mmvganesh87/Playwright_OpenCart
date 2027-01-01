import { test as base, expect } from "@playwright/test";
import dotenv from "dotenv";
import { HomePage } from "../pages/HomePage";
import { LeadsPage } from "../pages/LeadsPage";
import { LoginPage } from "../pages/LoginPage";

dotenv.config();

const APP_URL =
  process.env.LEAFTAPS_URL ||
  "https://leaftaps.com/opentaps/control/main";

type PageFixtures = {
  homePage: HomePage;
  leadsPage: LeadsPage;
  loginPage: LoginPage;
};

export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  leadsPage: async ({ page }, use) => {
    await use(new LeadsPage(page));
  },
  loginPage: async ({ page }, use) => {
    await page.goto(APP_URL);
    await use(new LoginPage(page));
  },
});

test.afterEach(async ({ page }) => {
  const context = page.context();

  if (!page.isClosed()) {
    await page.close();
  }

  if (context.pages().length === 0) {
    await context.close();
  }
});

export { expect } from "@playwright/test";
