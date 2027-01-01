# Leaftaps CRM – Web Test Scenarios

**Application URL:** `https://leaftaps.com/opentaps/control/main`

**Application:** Leaftaps / OpenTaps CRM-SFA

Implement these scenarios following the existing project conventions defined in `playwright-mcp-context.md` (fixtures, Page Object Model, locators, test data, reporting, and configuration). Do not introduce a second framework or hard-code credentials in the test specifications.

## Scope and Test Notes

- The public application entry page displays a Leaftaps login form with **Username** and **Password** fields.
- This is a CRM application. Customer self-registration, product catalogue search, shopping cart, and checkout scenarios from the OpenCart prompt are not applicable. The corresponding business workflows below cover lead creation, lead qualification/conversion, account/contact management, and sales opportunities.
- Use an authorized CRM test account from the project's configuration or secret store. Do not assume that credentials from another OpenTaps demo environment work on this Leaftaps instance.
- The CRM features described below follow the standard OpenTaps CRM workflow. Confirm exact labels, mandatory fields, and permissions against the running Leaftaps instance before finalizing selectors.
- Use unique data for records created by tests (for example, append a timestamp or UUID to lead email addresses, account names, and opportunity names).
- Keep tests independent. Each test must create or load its own data and must not depend on execution order.

---

# 1. Valid Login Flow

Validate successful authentication into the Leaftaps CRM application.

1. Open the application URL.
2. Verify that the Leaftaps login page is displayed.
3. Verify that the **Username** and **Password** fields and the login/submit control are visible.
4. Read valid CRM credentials from the project's configured test data or secret configuration.
5. Enter the valid username and password.
6. Submit the login form.
7. Verify that authentication succeeds.
8. Verify that the user is redirected to the CRM home/dashboard or the configured landing page.
9. Verify that the authenticated user identity and expected CRM navigation are visible.
10. Verify that the user can access the CRM modules permitted by the test account, such as **Leads**, **Contacts**, **Accounts**, **Cases**, **Activities**, and **Opportunities**.

## Expected Result

Valid credentials are accepted and the user reaches the authenticated Leaftaps CRM area. The navigation available to the user matches the account's permissions.

---

# 2. Invalid Login Flow

Verify that authentication is rejected when invalid CRM credentials are supplied.

1. Open the application URL.
2. Verify that the Leaftaps login page is displayed.
3. Enter an invalid username and/or password.
4. Submit the login form.
5. Verify that authentication fails.
6. Verify that the application displays an appropriate login warning or error message.
7. Verify that the user remains on the login page or is otherwise kept outside the authenticated CRM area.
8. Verify that authenticated CRM navigation and protected pages are not available.

## Expected Result

Invalid credentials are rejected, an appropriate error is displayed, and the user is not authenticated.

---

# 3. Logout Flow

Validate that an authenticated CRM user can log out successfully.

1. Open the application URL.
2. Log in using valid CRM credentials.
3. Verify that authentication succeeds and the CRM home/dashboard is displayed.
4. Locate the user/profile navigation or logout option.
5. Click **Logout** (or the equivalent sign-out control displayed by the application).
6. Verify that the session is terminated and the login page is displayed.
7. Attempt to navigate directly to a previously visited protected CRM page.
8. Verify that the application redirects the user to login or denies access.
9. Verify that the previous authenticated session cannot be reused without logging in again.

## Expected Result

The user is logged out successfully. Protected CRM pages are not accessible through the expired session.

---

# 4. Lead Creation Flow

Validate creation of a new sales lead in the CRM.

1. Open the application and log in with a user who has permission to create leads.
2. Navigate to **Leads**.
3. Open the **Create Lead** action from the module navigation or shortcuts area.
4. Verify that the lead creation form is displayed.
5. Generate unique lead test data for the current run.
6. Enter valid lead details in the fields supported by the form, such as:
   - First Name
   - Last Name
   - Company Name
   - Email Address
   - Phone Number
   - Lead Source
   - Description
   - Any other mandatory fields displayed by the application
7. Submit the lead form using the application's create/save control.
8. Verify that the lead is created successfully.
9. Verify that the lead details page or success confirmation is displayed.
10. Verify that the saved name, company, email, phone, and source match the submitted values.
11. Verify that the newly created lead appears in the appropriate lead list or can be found through lead search.
12. Verify that the lead begins in the expected initial status (the standard OpenTaps workflow describes newly created leads as **Assigned**).

## Expected Result

A new lead is saved successfully with the supplied details and is available from the CRM Leads area.

---

# 5. Lead Search Flow

Validate searching for an existing lead using a unique lead attribute.

1. Open the application and log in with valid CRM credentials.
2. Navigate to **Leads**.
3. Open the lead search/find function.
4. Enter a known value from an existing test lead, such as its first name, last name, company name, or email address, according to the search fields available in the application.
5. Submit the search.
6. Verify that the lead search results are displayed.
7. Verify that the expected lead appears in the result set.
8. Open the lead record.
9. Verify that the lead details match the test data used when the lead was created.
10. Repeat the search using a partial value, where supported, and verify that the matching record is returned.
11. Search for a value that does not exist and verify that no unrelated lead is returned and that the application shows its normal empty-results behavior.

## Expected Result

Lead search returns the matching CRM record for valid search criteria and does not display unrelated records for a non-matching search.

# 6. Login Flow (Data Driven Using an External File)

Validate Leaftaps login using external test data, with one independent test generated for each data row.

## Test Data

Load rows from one external data file, according to the existing framework's supported data utility:

- `testdata/leaftaps_logindata.csv`
- `testdata/leaftaps_logindata.xlsx`
- `testdata/leaftaps_logindata.json`

Each row contains:

- `testName` or `TestName` — scenario name
- `username` — CRM login username
- `password` — CRM login password
- `expected` — `success` or `failure`

Do not hard-code credentials in the spec. Keep secrets out of source control and use the project's approved secret/configuration mechanism for any real account credentials.

## Test Flow

For each data row:

1. Open the Leaftaps login page: `https://leaftaps.com/opentaps/control/main`.
2. Enter the username from the current data row.
3. Enter the password from the current data row.
4. If a value is blank or contains only whitespace, leave that field empty; do not replace it with dummy data.
5. Submit the login form.
6. Validate the result based on the row's `expected` value.
7. Log out after a successful login so the next data row starts with an unauthenticated session. Alternatively, create an isolated browser context for each data row according to the framework conventions.

## Validation

**For `expected: success`:**

- Verify that authentication succeeds.
- Verify that the CRM home/dashboard or configured authenticated landing page is displayed.
- Verify that authenticated user navigation is visible.

**For `expected: failure`:**

- Verify that authentication is unsuccessful.
- Verify that an appropriate login warning/error is displayed.
- Verify that protected CRM navigation is not available.

**For blank username/password:**

- Verify the application's actual validation behavior for the blank field(s).
- Do not insert dummy values or assume a particular validation message unless confirmed in the running application.

## Expected Result

Loading the external test data produces one independent login test per row, and the observed Leaftaps authentication result matches that row's `expected` value.

---

## Reference Notes

The public Leaftaps entry page was checked and exposes a login form with Username and Password fields. The post-login CRM workflows in this scenario pack are aligned to standard OpenTaps CRM documentation; the secured Leaftaps instance was not authenticated during preparation. Validate exact page labels, required fields, alerts, and permission-dependent actions in the target environment before implementing assertions.

Relevant OpenTaps documentation:

- [Opentaps Users Manual – Customer Management](https://docs.opentaps.org/docs/index.php?title=Opentaps_Users_Manual)
- [The Leads Tab](https://docs.opentaps.org/docs/index.php?title=The_Leads_Tab)
- [View Lead Screen](https://docs.opentaps.org/docs/index.php?title=View_Lead_Screen)
- [The Contacts Tab](https://docs.opentaps.org/docs/index.php?title=The_Contacts_Tab)
- [The Accounts Tab](https://docs.opentaps.org/docs/index.php?title=The_Accounts_Tab)
- [The Opportunities Tab](https://docs.opentaps.org/docs/index.php?title=The_Opportunities_Tab)
- [The Activities Tab](https://docs.opentaps.org/docs/index.php?title=The_Activities_Tab)
- [The Cases Tab](https://docs.opentaps.org/docs/index.php?title=The_Cases_Tab)
