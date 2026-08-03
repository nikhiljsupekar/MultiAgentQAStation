# Requirement Analysis — SCRUM-6

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-6
Story Title: User can log out of their account

## Business Requirement

Enable a logged-in user of https://demo.nopcommerce.com/ to log out so their session is securely ended on shared devices.

## Functional Requirements

1. Clicking "Logout" ends the session and redirects to the login/home page.
2. After logout, the browser back button must not reveal cached authenticated pages.
3. A logout control is accessible from every authenticated page.
4. Logout's effect on the pre-login cart preview is defined explicitly (cleared or retained), not left ambiguous.

## Business Rules

- Session termination must be immediate and server-acknowledged, not just a client-side UI change.
- No authenticated content should be viewable via back/forward navigation after logout.
- The logout control's placement must be consistent (persistent header/menu) across authenticated pages.

## Acceptance Criteria (verbatim, unmodified)

- Clicking "Logout" ends the session and redirects to the login/home page.
- After logout, pressing the browser back button does not show authenticated pages (no cached session data).
- Logout is accessible from every authenticated page (e.g., in a persistent header/menu).
- Logging out clears the cart preview visible pre-login, if applicable (or explicitly define whether cart is retained — flag this with the team).

## Preconditions

- A registered, authenticated user session exists (depends on SCRUM-1/SCRUM-2).

## Dependencies

- SCRUM-1/SCRUM-2 (auth) — logout cannot be tested without first being logged in.
- SCRUM-4 (cart) — AC4 requires an item already in the cart to observe logout's effect on it.

## Test Data Requirements

- A freshly registered account (this target has no fixed demo credentials).
- At least one item added to the cart before logout, to observe AC4's effect.

## Risks

- **Target application:** continuing on **https://www.automationexercise.com/**, validated across SCRUM-2/3/4/5.
- **Confirmed by live inspection, all positive results:** logout (`a[href="/logout"]`) redirects to `/login` (satisfies AC1's "login page" branch directly); the "Logged in as" header link and the logout link both disappear after logout, including when reached via the browser back button (satisfies AC2); the cart is empty when viewed immediately after logout (resolves AC4's built-in ambiguity — on this target, the cart is **cleared/inaccessible** after logout, not retained).
- AC3 ("every authenticated page") requires spot-checking the logout control's presence across more than one page (home, products, cart) rather than just one, to genuinely support "every."
- This is the first story in the backlog where every acceptance criterion has a real, confirmed, verifiable target behavior — no structural gaps like SCRUM-3's dashboard.

## Clarifications Required

- AC4's own wording anticipates ambiguity ("...or explicitly define whether cart is retained — flag this with the team"). Live behavior confirms the cart is cleared/inaccessible after logout on this target; recommend closing this ambiguity in the story itself rather than carrying it forward as an open question.
