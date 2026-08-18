# Test Case Design — SCRUM-12

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-12
Story Title: User Login to OrangeHRM Application

## Assumption Carried Forward from Requirement Analysis (Clarification #1)

The requirement analysis flags that **no valid test credentials were supplied in the Jira story**
(Clarification #1). No credentials of any kind were provided to this agent by the task requester either.

To avoid blocking design of the positive-path test cases (AC1, AC5, AC6, and the security checks in
AC7 that require a successful login to reach an authenticated state), this design uses the
**standard OrangeHRM demo credentials that OrangeHRM itself publishes on the demo site's own login
page** (`Admin` / `admin123`) for the target instance `https://opensource-demo.orangehrmlive.com/`.
These are not secret, not a real user's credentials, and are the publicly documented, intended-for-testing
login for this exact public demo instance — this is the standard, expected way to exercise this specific
demo site and is called out explicitly here as an **assumption**, not a fabricated/invented value, per
the task instruction. If the demo instance's shared/mutable data (see Analysis Agent's "Shared/public
demo environment risk") ever rotates these credentials, the Test Executor Agent should flag the
mismatch rather than silently substitute a different value.

All other test data below (invalid usernames/passwords, empty-field combinations, injection-style
strings, long strings) is synthetic/generic negative-path data with no bearing on the credential
question.

| Data Element | Value | Source |
|---|---|---|
| Valid username | `Admin` | OrangeHRM published demo credential — assumption, see above |
| Valid password | `admin123` | OrangeHRM published demo credential — assumption, see above |
| Invalid username | `InvalidUser999` | Synthetic |
| Invalid password | `WrongPass!234` | Synthetic |
| Empty value | `""` (field left blank) | Per AC3 |
| Long-string input | 300-character alphanumeric string | Synthetic, for boundary case |
| Injection-style input | `' OR '1'='1`, `<script>alert(1)</script>` | Synthetic, for edge/security case |

## Suite Assignment (recommendation)

| Suite | Test Cases |
|---|---|
| `@smoke` (candidate) | TC-SCRUM-12-001, TC-SCRUM-12-002, TC-SCRUM-12-005, TC-SCRUM-12-010 |
| `@regression` (candidate) | All 22 test cases below |

## Test Cases

### TC-SCRUM-12-001 — Valid credentials redirect to the Dashboard
- Acceptance Criterion: AC1
- Test Scenario: A user on the login page enters a valid username and password and clicks "Login".
- Test Type: Positive
- Priority: High
- Preconditions: User is on the login page (`https://opensource-demo.orangehrmlive.com/`) and is not already authenticated.
- Test Data: Valid username `Admin`, valid password `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the valid username in the Username field.
  3. Enter the valid password in the Password field.
  4. Click "Login".
- Expected Result: The user is redirected to the Dashboard page (URL contains `/dashboard`), and the page renders the authenticated Dashboard layout.
- Automation Candidate: Yes

### TC-SCRUM-12-002 — Invalid username with a valid password shows "Invalid credentials"
- Acceptance Criterion: AC2
- Test Scenario: A user submits a username that does not exist together with an otherwise valid-format password.
- Test Type: Negative
- Priority: High
- Preconditions: User is on the login page, not authenticated.
- Test Data: Invalid username `InvalidUser999`, valid password `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the invalid username.
  3. Enter the valid password.
  4. Click "Login".
- Expected Result: An error message reading "Invalid credentials" is displayed, and the user remains on the login page (no redirect occurs).
- Automation Candidate: Yes

### TC-SCRUM-12-003 — Valid username with an invalid password shows "Invalid credentials"
- Acceptance Criterion: AC2
- Test Scenario: A user submits a known-valid username with an incorrect password.
- Test Type: Negative
- Priority: High
- Preconditions: User is on the login page, not authenticated.
- Test Data: Valid username `Admin`, invalid password `WrongPass!234`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the valid username.
  3. Enter the invalid password.
  4. Click "Login".
- Expected Result: An error message reading "Invalid credentials" is displayed, and the user remains on the login page.
- Automation Candidate: Yes

### TC-SCRUM-12-004 — Invalid username and invalid password together show "Invalid credentials"
- Acceptance Criterion: AC2
- Test Scenario: A user submits both an unknown username and an incorrect password in the same attempt.
- Test Type: Negative
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: Invalid username `InvalidUser999`, invalid password `WrongPass!234`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the invalid username.
  3. Enter the invalid password.
  4. Click "Login".
- Expected Result: An error message reading "Invalid credentials" is displayed (identical wording to TC-SCRUM-12-002/003, per the Analysis Agent's observation that the system does not differentiate error text by failure cause), and the user remains on the login page.
- Automation Candidate: Yes

### TC-SCRUM-12-005 — Both username and password left empty show "Required" for each field
- Acceptance Criterion: AC3
- Test Scenario: A user clicks "Login" without entering any value in either field.
- Test Type: Negative
- Priority: High
- Preconditions: User is on the login page, not authenticated; both fields are empty (default state).
- Test Data: Username = `""`, Password = `""`.
- Test Steps:
  1. Navigate to the login page.
  2. Leave both the Username and Password fields empty.
  3. Click "Login".
- Expected Result: A "Required" validation message is displayed under both the Username field and the Password field; no authentication attempt/redirect occurs.
- Automation Candidate: Yes

### TC-SCRUM-12-006 — Username left empty with password filled shows "Required" for username only
- Acceptance Criterion: AC3
- Test Scenario: A user fills in the password but leaves the username blank.
- Test Type: Negative
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: Username = `""`, Password = `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Leave the Username field empty.
  3. Enter a value in the Password field.
  4. Click "Login".
- Expected Result: A "Required" validation message is displayed under the Username field only; no "Required" message appears under the Password field; no authentication attempt/redirect occurs.
- Automation Candidate: Yes

### TC-SCRUM-12-007 — Password left empty with username filled shows "Required" for password only
- Acceptance Criterion: AC3
- Test Scenario: A user fills in the username but leaves the password blank.
- Test Type: Negative
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: Username = `Admin`, Password = `""`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter a value in the Username field.
  3. Leave the Password field empty.
  4. Click "Login".
- Expected Result: A "Required" validation message is displayed under the Password field only; no "Required" message appears under the Username field; no authentication attempt/redirect occurs.
- Automation Candidate: Yes

### TC-SCRUM-12-008 — "Forgot your password?" navigates to the password reset request page
- Acceptance Criterion: AC4
- Test Scenario: A user on the login page clicks the "Forgot your password?" control.
- Test Type: Positive
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: None (no credentials required for this navigation).
- Test Steps:
  1. Navigate to the login page.
  2. Click "Forgot your password?".
- Expected Result: The user is navigated away from the login page to a password reset request page (e.g., a page prompting for a username/email to request a reset); the page loads successfully. Only navigation is verified per this story's scope — the reset page's own submission behavior is out of scope (Analysis Agent risk note).
- Automation Candidate: Yes

### TC-SCRUM-12-009 — Dashboard top navigation displays the logged-in user's name/avatar after successful login
- Acceptance Criterion: AC5
- Test Scenario: Immediately after a successful login, the Dashboard's top navigation area shows an identifier for the authenticated user.
- Test Type: Positive
- Priority: Medium
- Preconditions: A valid login has just completed (builds on TC-SCRUM-12-001).
- Test Data: Valid username `Admin`, valid password `admin123`.
- Test Steps:
  1. Log in with valid credentials.
  2. Wait for the Dashboard page to fully load.
  3. Inspect the top navigation bar.
- Expected Result: The top navigation displays the logged-in user's name and/or avatar element (e.g., a user-menu dropdown showing the account name), confirming the authenticated identity is visibly reflected in the UI. Exact content (username vs. display name vs. placeholder avatar) should be confirmed against the live page (Analysis Agent Clarification #5) and asserted on presence/non-empty rather than a hardcoded string if the exact value is not contractually specified.
- Automation Candidate: Yes

### TC-SCRUM-12-010 — Logout returns the user to the login page
- Acceptance Criterion: AC6
- Test Scenario: An authenticated user clicks Logout.
- Test Type: Positive
- Priority: High
- Preconditions: User is logged in (authenticated session active).
- Test Data: Valid username `Admin`, valid password `admin123`.
- Test Steps:
  1. Log in with valid credentials.
  2. Locate and click the Logout action (typically under the user-menu dropdown in the top navigation).
- Expected Result: The user is redirected to the login page; the login form (Username/Password/Login) is displayed, and no authenticated UI elements (Dashboard nav, user menu) remain visible.
- Automation Candidate: Yes

### TC-SCRUM-12-011 — Browser back navigation after logout does not restore access to a protected page
- Acceptance Criterion: AC6
- Test Scenario: After logging out, the user presses the browser's back button and attempts to reach a previously-visited authenticated page.
- Test Type: Negative / Edge
- Priority: High
- Preconditions: User was authenticated, then logged out (builds on TC-SCRUM-12-010).
- Test Data: Same account as TC-SCRUM-12-010.
- Test Steps:
  1. Log in with valid credentials and land on the Dashboard.
  2. Click Logout (returns to the login page).
  3. Click the browser's back button.
  4. Observe the resulting page state; if a cached/stale Dashboard view is momentarily rendered, attempt to interact with it or reload.
- Expected Result: The user is not granted access to protected/authenticated content — either the back navigation itself lands back on the login page, or any cached page shown is non-functional and a reload/any protected action redirects to the login page. Session/cache invalidation must hold regardless of which specific behavior the target implements.
- Automation Candidate: Yes (flagged by the Analysis Agent as inherently browser/cache-dependent and a potential source of flakiness — implement with an explicit reload-and-assert step rather than relying on the back-navigation DOM state alone).

### TC-SCRUM-12-012 — Password field masks input characters
- Acceptance Criterion: AC7
- Test Scenario: Characters typed into the Password field are not displayed in plain text.
- Test Type: Positive / Security
- Priority: Medium
- Preconditions: User is on the login page.
- Test Data: Any non-empty string, e.g., `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Type a value into the Password field.
  3. Inspect the rendered field visually and via the DOM.
- Expected Result: The field visually displays masked characters (dots/asterisks), and the underlying `<input>` element's `type` attribute is `password` (not `text`); the typed value is never rendered as plain text on screen.
- Automation Candidate: Yes

### TC-SCRUM-12-013 — Credentials are not exposed in the URL during login submission
- Acceptance Criterion: AC7
- Test Scenario: Submitting the login form does not place the username or password as visible query-string/GET parameters in the browser's address bar or the request URL.
- Test Type: Positive / Security
- Priority: High
- Preconditions: User is on the login page.
- Test Data: Valid username `Admin`, valid password `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter valid credentials.
  3. Open network request monitoring (or use Playwright request interception) before submitting.
  4. Click "Login".
  5. Inspect the browser address bar after submission and the captured network request(s) used to submit credentials.
- Expected Result: The post-submission URL contains no username/password values as query parameters, and the authentication request is not a GET request with credentials in the URL (credentials are sent via the request body / a non-URL channel). This is verified via DOM/URL inspection and network-request inspection, not a standard UI assertion, per the Analysis Agent's flag.
- Automation Candidate: Yes

### TC-SCRUM-12-014 — Leading/trailing whitespace in valid credentials is handled predictably
- Acceptance Criterion: AC1, AC2
- Test Scenario: A user enters otherwise-valid credentials with accidental leading/trailing spaces (e.g., from copy-paste) to observe whether the system trims them or treats them as invalid.
- Test Type: Edge
- Priority: Low
- Preconditions: User is on the login page, not authenticated.
- Test Data: Username = `" Admin "` (with surrounding spaces), Password = `admin123`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the username with leading/trailing spaces.
  3. Enter the correct password.
  4. Click "Login".
- Expected Result: The system behaves consistently and predictably — either it trims the whitespace and logs the user in successfully (AC1), or it treats the padded value as a non-matching username and shows "Invalid credentials" (AC2). Either outcome is acceptable as long as it is consistent and does not error/crash; the actual behavior should be recorded as an observed fact for this target rather than assumed.
- Automation Candidate: Yes

### TC-SCRUM-12-015 — Injection-style input in the username field does not authenticate or error unsafely
- Acceptance Criterion: AC2
- Test Scenario: A user submits a SQL-injection-style or script-injection-style string in the Username field instead of a real username.
- Test Type: Edge / Security
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: Username = `' OR '1'='1`, Password = `anything`; separately, Username = `<script>alert(1)</script>`, Password = `anything`.
- Test Steps:
  1. Navigate to the login page.
  2. Enter the injection-style string into the Username field.
  3. Enter any password.
  4. Click "Login".
- Expected Result: The login attempt fails with the standard "Invalid credentials" message (no authentication bypass), the string is not executed/rendered as script on the page (no alert popup, no unescaped HTML injection), and no server error page (e.g., stack trace) is shown.
- Automation Candidate: Yes

### TC-SCRUM-12-016 — Repeated invalid login attempts are handled without exposing internal errors
- Acceptance Criterion: AC2
- Test Scenario: A user submits multiple consecutive invalid-credential attempts to observe whether a lockout/rate-limit mechanism engages and, if so, how it is communicated.
- Test Type: Edge
- Priority: Medium
- Preconditions: User is on the login page, not authenticated.
- Test Data: Invalid username `InvalidUser999`, invalid password `WrongPass!234`, submitted 5 times consecutively.
- Test Steps:
  1. Navigate to the login page.
  2. Submit the same invalid credentials 5 times in a row.
  3. Observe the response on each attempt, including the final one.
- Expected Result: Each attempt shows a clear, user-facing message ("Invalid credentials" or, if a lockout policy exists, an explicit lockout/rate-limit message) — no unhandled server error or blank page. Whether a lockout policy exists is unresolved (Analysis Agent Clarification #3); this test observes and records actual behavior rather than asserting a specific unconfirmed policy.
- Automation Candidate: Partial — automatable for the "no unhandled error" assertion; the lockout-specific assertion should remain flagged/skipped until Clarification #3 is resolved, to avoid a flaky/incorrect hard assertion on undocumented behavior.

### TC-SCRUM-12-017 — Navigating directly to the login page while already authenticated
- Acceptance Criterion: AC1, AC6
- Test Scenario: An already-logged-in user manually navigates (types the URL or uses a bookmark) back to the login page URL.
- Test Type: Edge
- Priority: Low
- Preconditions: User is currently authenticated (logged in).
- Test Data: Valid username `Admin`, valid password `admin123`.
- Test Steps:
  1. Log in with valid credentials, landing on the Dashboard.
  2. Manually navigate to the login page URL.
- Expected Result: The application behaves consistently for an already-authenticated session — either it redirects the user straight back to the Dashboard (since they are already authenticated) or re-renders the login form without breaking the existing session; it must not show a broken/error state. The observed behavior should be recorded rather than assumed.
- Automation Candidate: Yes

### TC-SCRUM-12-018 — Correcting only one of two "Required" errors and resubmitting re-validates correctly
- Acceptance Criterion: AC3
- Test Scenario: After triggering "Required" errors on both fields, the user fills in only one field and resubmits, to confirm the remaining field still shows "Required" and the corrected field's error clears.
- Test Type: Edge
- Priority: Low
- Preconditions: User is on the login page, not authenticated.
- Test Data: Step 1: both fields empty. Step 2: Username = `Admin`, Password left empty.
- Test Steps:
  1. Click "Login" with both fields empty (triggers "Required" on both, per TC-SCRUM-12-005).
  2. Enter a value in the Username field only.
  3. Click "Login" again.
- Expected Result: The "Required" message under Username clears/disappears, while the "Required" message under Password remains displayed; no authentication attempt/redirect occurs.
- Automation Candidate: Yes

### TC-SCRUM-12-019 — Very long input in the username/password fields is handled without crashing or truncating unsafely
- Acceptance Criterion: AC1, AC3
- Test Scenario: A user pastes an abnormally long string (well beyond any expected username/password length) into each field.
- Test Type: Boundary
- Priority: Low
- Preconditions: User is on the login page, not authenticated.
- Test Data: A 300-character alphanumeric string for Username; a 300-character alphanumeric string for Password.
- Test Steps:
  1. Navigate to the login page.
  2. Paste the 300-character string into the Username field.
  3. Paste the 300-character string into the Password field.
  4. Click "Login".
- Expected Result: The application does not crash, does not show an unhandled server error, and responds with either a standard "Invalid credentials" message or a client-side length-limit behavior (e.g., an enforced `maxlength` truncating input before submission). No specific maximum length is documented in the story, so this test records observed behavior as the boundary reference point.
- Automation Candidate: Yes

### TC-SCRUM-12-020 — Username and password are treated case-sensitively (or not) consistently
- Acceptance Criterion: AC2
- Test Scenario: A user submits the valid username/password with altered letter casing (e.g., `admin` instead of `Admin`, or `ADMIN123` instead of `admin123`) to observe case-sensitivity behavior.
- Test Type: Edge
- Priority: Low
- Preconditions: User is on the login page, not authenticated.
- Test Data: Username = `admin` (lowercase), Password = `admin123`; separately, Username = `Admin`, Password = `ADMIN123` (uppercase).
- Test Steps:
  1. Navigate to the login page.
  2. Enter the case-altered username with the correct password.
  3. Click "Login" and observe the result.
  4. Repeat with the correct username and a case-altered password.
- Expected Result: The system's case-sensitivity behavior is consistent for both fields on every run (either both accept the given casing and authenticate, or both reject with "Invalid credentials") — the actual behavior is recorded as an observed fact for this target.
- Automation Candidate: Yes

### TC-SCRUM-12-021 — Direct navigation to the Dashboard URL without an active session is blocked
- Acceptance Criterion: AC1, AC6
- Test Scenario: An unauthenticated user (no active session, e.g., a fresh/incognito browser context) attempts to navigate directly to the Dashboard URL rather than going through the login form.
- Test Type: Negative / Authorization
- Priority: High
- Preconditions: No active session/cookies for the target site (fresh browser context).
- Test Data: Direct Dashboard URL (e.g., `https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index`).
- Test Steps:
  1. Using a fresh, unauthenticated browser context, navigate directly to the Dashboard URL.
- Expected Result: The user is redirected to the login page (or shown an unauthorized/access-denied state) rather than being granted access to the Dashboard content — confirming protected pages are not reachable without authentication, consistent with the AC6 post-logout expectation and reinforcing that access control is enforced server-side, not just by hiding the link after logout.
- Automation Candidate: Yes

### TC-SCRUM-12-022 — Navigating back from the password reset request page returns to the login page cleanly
- Acceptance Criterion: AC4
- Test Scenario: A user who clicked "Forgot your password?" changes their mind and navigates back without submitting anything.
- Test Type: Edge
- Priority: Low
- Preconditions: User has navigated to the password reset request page via TC-SCRUM-12-008.
- Test Data: None.
- Test Steps:
  1. Navigate to the login page, then click "Forgot your password?".
  2. Without submitting the reset form, click the browser back button (or an in-page "Cancel"/"Back to Login" control, if present).
- Expected Result: The user returns to the login page in a clean, usable state (empty or previously-entered fields, no leftover error state), and can attempt a normal login immediately afterward.
- Automation Candidate: Yes

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — Valid credentials redirect to Dashboard | TC-SCRUM-12-001, TC-SCRUM-12-014, TC-SCRUM-12-017, TC-SCRUM-12-019, TC-SCRUM-12-021 |
| AC2 — Invalid credentials show "Invalid credentials" and stay on login page | TC-SCRUM-12-002, TC-SCRUM-12-003, TC-SCRUM-12-004, TC-SCRUM-12-014, TC-SCRUM-12-015, TC-SCRUM-12-016, TC-SCRUM-12-020 |
| AC3 — Empty field(s) show "Required" per field | TC-SCRUM-12-005, TC-SCRUM-12-006, TC-SCRUM-12-007, TC-SCRUM-12-018, TC-SCRUM-12-019 |
| AC4 — "Forgot your password?" navigates to reset request page | TC-SCRUM-12-008, TC-SCRUM-12-022 |
| AC5 — Dashboard top nav shows logged-in user's name/avatar | TC-SCRUM-12-009 |
| AC6 — Logout returns to login page; no protected-page access via back navigation | TC-SCRUM-12-010, TC-SCRUM-12-011, TC-SCRUM-12-017, TC-SCRUM-12-021 |
| AC7 — Password masked; credentials not exposed in URL | TC-SCRUM-12-012, TC-SCRUM-12-013 |

Every acceptance criterion has at least one Positive and one Negative/Edge scenario mapped, except
AC5 and AC7, which are each single, narrowly-scoped UI/security assertions (a presence check and two
technical inspections, respectively) rather than multi-path input/output behaviors — consistent with
how AC7-equivalent narrow criteria were scoped in prior stories (see SCRUM-10's AC7 note). Boundary
scenarios are applied to AC1/AC3 (input length) since AC2/AC4/AC5/AC6/AC7 have no meaningful
minimum/maximum-value dimension per the story text.

## Test Type / Category Summary

| Category | Count | Test Case IDs |
|---|---|---|
| Positive | 7 | TC-SCRUM-12-001, 008, 009, 010, 012, 013 |
| Negative | 8 | TC-SCRUM-12-002, 003, 004, 005, 006, 007, 011*, 021 |
| Edge | 9 | TC-SCRUM-12-011*, 014, 015, 016, 017, 018, 020, 022 |
| Boundary | 1 | TC-SCRUM-12-019 |
| **Total** | **22** | — |

\* TC-SCRUM-12-011 is dual-tagged Negative/Edge (back-navigation session-invalidation guardrail) and is
counted once in the 22-item total but appears in both category lists above, consistent with the
dual-tagging pattern used for prior stories (e.g., SCRUM-6's TC-SCRUM-6-002, SCRUM-10's
TC-SCRUM-10-012).

## Coverage Gaps

1. **Valid test credentials are an assumption, not a story-confirmed value (Clarification #1).** All
   positive-path test cases (TC-SCRUM-12-001, 009, 010, 011, 012, 013, 014, 017, 019, 020, 021)
   depend on `Admin` / `admin123` being valid on the live target at execution time. If the demo
   instance's credentials are ever rotated (a stated risk in the Analysis Agent's report), these test
   cases will need their Test Data updated — this is a data dependency, not a missing scenario design.
2. **Account lockout / rate-limit policy is unconfirmed (Clarification #3).** TC-SCRUM-12-016 is
   designed to observe actual behavior but cannot assert a specific lockout outcome (message text,
   attempt threshold, cooldown duration) until this policy is confirmed or observed live.
3. **Exact reset-page URL/behavior is unconfirmed (Clarification #4).** TC-SCRUM-12-008 and
   TC-SCRUM-12-022 verify navigation only, per the story's explicit scope boundary — the reset page's
   own form behavior is intentionally not designed here and would need a separate story/AC if required.
4. **Exact expected content of the "name/avatar" element is unconfirmed (Clarification #5).**
   TC-SCRUM-12-009 asserts presence/non-emptiness rather than an exact string, to avoid a brittle
   hardcoded assertion; the Test Generator Agent should confirm the live selector/content before
   finalizing a strict assertion.
5. **List of "protected pages" beyond Dashboard is unconfirmed (Clarification #6).** AC6 coverage
   (TC-SCRUM-12-011, TC-SCRUM-12-021) is designed against the Dashboard page only, per the story's
   available detail; if additional protected pages are explicitly in scope, equivalent back-navigation
   and direct-URL-access test cases should be cloned for each.
6. **AC6 back-navigation behavior is inherently browser/cache-dependent (Analysis Agent risk).**
   TC-SCRUM-12-011 is designed with an explicit reload-and-assert step to reduce flakiness, but the
   Test Generator/Executor Agents should still expect this scenario to be the most execution-sensitive
   case in this suite.
7. **AC7's "not expose credentials in the URL" scope (Clarification #8).** TC-SCRUM-12-013 is scoped to
   the login submission request itself, per the story's plain-text wording; verifying that no
   subsequent authenticated request ever leaks credentials in a URL is not designed here, as it would
   require broader application-wide request auditing beyond this login-flow story's stated scope.

None of these gaps represent missed acceptance criteria — all 7 ACs have explicit test scenarios
designed above. The gaps are unresolved *input data/policy* dependencies inherited directly from the
Analysis Agent's Clarifications Required, and should be resolved or confirmed live before the Test
Generator Agent finalizes concrete assertions for the flagged test cases.
