import path from "node:path";
import { randomUUID } from "node:crypto";
import { test, expect } from "../../fixtures/pageFixtures";
import { LeadData } from "../../pages/LeadsPage";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { DataProvider } from "../../utils/DataReader";

type LoginTestData = {
  testName: string;
  username: string;
  password: string;
  expected: "success" | "failure";
};

const loginData = DataProvider.readJson(
  path.resolve(process.cwd(), "testdata", "leaftaps_logindata.json"),
) as LoginTestData[];
const validLogin = loginData.find((row) => row.expected === "success");
const invalidLogin = loginData.find(
  (row) =>
    row.expected === "failure" &&
    row.username.trim().length > 0 &&
    row.password.trim().length > 0,
);

if (!validLogin || !invalidLogin) {
  throw new Error(
    "Leaftaps login test data must include valid and invalid login rows.",
  );
}

function createLeadData(): LeadData {
  const suffix = randomUUID().replace(/-/g, "").slice(0, 12);

  return {
    firstName: `${RandomDataUtil.getFirstName()}${suffix}`,
    lastName: `${RandomDataUtil.getLastName()}${suffix}`,
    companyName: `Leaftaps QA ${suffix}`,
    email: `leaftaps.${suffix}@example.com`,
    phone: `555${Date.now().toString().slice(-7)}`,
    source: "Cold Call",
    description: `Automated CRM lead ${suffix}`,
  };
}

test("Valid Leaftaps CRM login @master @sanity @regression @web", async ({
  loginPage,
  homePage,
}) => {
  await test.step("1) Verify the Leaftaps login page", async () => {
    expect(await loginPage.isLoginPageVisible()).toBeTruthy();
  });

  await test.step("2) Sign in with valid CRM test data", async () => {
    await loginPage.login(validLogin.username, validLogin.password);
    expect(await homePage.isWelcomePageVisible()).toBeTruthy();
  });

  await test.step("3) Verify authenticated CRM identity and modules", async () => {
    await homePage.openCrmWorkspace();
    expect(
      await homePage.isUserIdentityVisible(validLogin.username),
    ).toBeTruthy();
    expect(
      await homePage.isAuthenticatedNavigationVisible(),
    ).toBeTruthy();
  });

  console.log("Leaftaps valid login flow completed.");
});

test("Invalid Leaftaps CRM login @master @regression @web", async ({
  loginPage,
  homePage,
}) => {
  await test.step("1) Verify the Leaftaps login page", async () => {
    expect(await loginPage.isLoginPageVisible()).toBeTruthy();
  });

  await test.step("2) Submit invalid CRM credentials", async () => {
    await loginPage.login(invalidLogin.username, invalidLogin.password);
    expect(await loginPage.isLoginErrorVisible()).toBeTruthy();
    expect(await loginPage.isLoginPageVisible()).toBeTruthy();
  });

  await test.step("3) Verify protected CRM access is denied", async () => {
    await homePage.navigateToProtectedCrm();
    expect(await homePage.isCrmLoginPromptVisible()).toBeTruthy();
    expect(
      await homePage.isAuthenticatedNavigationVisible(),
    ).toBeFalsy();
  });

  console.log("Leaftaps invalid login flow completed.");
});

test("Leaftaps CRM logout expires the session @master @sanity @regression @web", async ({
  loginPage,
  homePage,
}) => {
  await test.step("1) Authenticate and open the CRM workspace", async () => {
    await loginPage.login(validLogin.username, validLogin.password);
    expect(await homePage.isWelcomePageVisible()).toBeTruthy();
    await homePage.openCrmWorkspace();
    expect(
      await homePage.isAuthenticatedNavigationVisible(),
    ).toBeTruthy();
  });

  await test.step("2) Log out and verify the CRM login prompt", async () => {
    await homePage.logout();
    expect(await homePage.isCrmLoginPromptVisible()).toBeTruthy();
  });

  await test.step("3) Verify a protected CRM page cannot reuse the session", async () => {
    await homePage.navigateToProtectedCrm();
    expect(await homePage.isCrmLoginPromptVisible()).toBeTruthy();
    expect(
      await homePage.isAuthenticatedNavigationVisible(),
    ).toBeFalsy();
  });

  console.log("Leaftaps logout flow completed.");
});

test("Create a CRM lead with unique details @master @regression @web", async ({
  loginPage,
  homePage,
  leadsPage,
}) => {
  const lead = createLeadData();

  await test.step("1) Authenticate and navigate to Leads", async () => {
    await loginPage.login(validLogin.username, validLogin.password);
    expect(await homePage.isWelcomePageVisible()).toBeTruthy();
    await homePage.openCrmWorkspace();
    await leadsPage.openLeads();
  });

  await test.step("2) Create a lead with unique test data", async () => {
    await leadsPage.createLead(lead);
    expect(await leadsPage.isLeadListVisible()).toBeTruthy();
    await leadsPage.searchByFirstName(lead.firstName);
    expect(await leadsPage.isLeadSearchResultVisible(lead)).toBeTruthy();
    await leadsPage.openLeadRecord(lead);
    expect(await leadsPage.areLeadDetailsVisible(lead)).toBeTruthy();
    expect(await leadsPage.isAssignedStatusVisible()).toBeTruthy();
  });

  console.log("Leaftaps lead creation flow completed.");
});

test("Search for a CRM lead by full and partial name @master @regression @web", async ({
  loginPage,
  homePage,
  leadsPage,
}) => {
  const lead = createLeadData();

  await test.step("1) Authenticate and create this test's lead", async () => {
    await loginPage.login(validLogin.username, validLogin.password);
    expect(await homePage.isWelcomePageVisible()).toBeTruthy();
    await homePage.openCrmWorkspace();
    await leadsPage.openLeads();
    await leadsPage.createLead(lead);
  });

  await test.step("2) Search by the complete first name and open the record", async () => {
    await leadsPage.searchByFirstName(lead.firstName);
    expect(await leadsPage.isLeadSearchResultVisible(lead)).toBeTruthy();
    await leadsPage.openLeadRecord(lead);
    expect(await leadsPage.areLeadDetailsVisible(lead)).toBeTruthy();
  });

  await test.step("3) Search by a partial name and verify the match", async () => {
    await leadsPage.searchByFirstName(lead.firstName.slice(0, 3));
    expect(await leadsPage.isLeadSearchResultVisible(lead)).toBeTruthy();
  });

  await test.step("4) Search for a nonexistent lead", async () => {
    const missingLead = `Missing${randomUUID().replace(/-/g, "").slice(0, 12)}`;
    await leadsPage.searchByFirstName(missingLead);
    expect(await leadsPage.isLeadListVisible()).toBeTruthy();
    expect(await leadsPage.hasLeadResult(missingLead)).toBeFalsy();
  });

  console.log("Leaftaps lead search flow completed.");
});

for (const [index, row] of loginData.entries()) {
  test(`${row.testName} external data row ${index + 1} @master @datadriven @web`, async ({
    loginPage,
    homePage,
  }) => {
    await test.step("1) Verify the Leaftaps login page", async () => {
      expect(await loginPage.isLoginPageVisible()).toBeTruthy();
    });

    await test.step("2) Submit the current external data row", async () => {
      await loginPage.login(row.username, row.password);
    });

    await test.step("3) Validate the observed authentication result", async () => {
      if (row.expected === "success") {
        expect(await homePage.isWelcomePageVisible()).toBeTruthy();
        await homePage.openCrmWorkspace();
        expect(
          await homePage.isAuthenticatedNavigationVisible(),
        ).toBeTruthy();
      } else {
        expect(await loginPage.isLoginPageVisible()).toBeTruthy();
        expect(
          await homePage.isAuthenticatedNavigationVisible(),
        ).toBeFalsy();

        const hasBlankCredential =
          row.username.trim().length === 0 ||
          row.password.trim().length === 0;
        if (!hasBlankCredential) {
          expect(await loginPage.isLoginErrorVisible()).toBeTruthy();
        }
      }
    });

    console.log(`Leaftaps data-driven login row ${index + 1} completed.`);
  });
}
