# Requirement Analysis — SCRUM-3

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-3
Story Title: User can view their personalized dashboard after login

## Business Requirement

Enable a logged-in user of https://demo.nopcommerce.com/ to see an overview of their account activity (name, recent orders, balance/points) immediately after authenticating, so they can quickly access what matters to them.

## Functional Requirements

1. Display the authenticated user's name on the dashboard.
2. Display the user's 5 most recent orders.
3. Display account balance/points, if the target application has such a concept.
4. Show an explicit empty-state message when the user has no orders yet, instead of a blank list.
5. Load the dashboard within 3 seconds under normal network conditions.
6. Redirect unauthenticated/unauthorized users to the login page if they navigate directly to the dashboard URL.

## Business Rules

- "Recent orders" is capped at the last 5, most-recent-first (implied by "last 5").
- Empty order history must be communicated explicitly, never as an empty/blank list.
- The dashboard route must be treated as an authenticated-only resource.

## Acceptance Criteria (verbatim, unmodified)

- Dashboard displays the user's name, recent orders (last 5), and account balance/points if applicable.
- If the user has no orders yet, an empty state message is shown instead of a blank list.
- Dashboard loads within 3 seconds under normal network conditions.
- Unauthorized/unauthenticated users are redirected to the login page if they try to access the dashboard URL directly.

## Preconditions

- A registered, authenticated user account exists.
- User has successfully logged in (depends on SCRUM-1/SCRUM-2's login flow).

## Dependencies

- SCRUM-1 (login) and SCRUM-2 (registration) — a dashboard cannot be reached without an authenticated session.
- A way to produce both an order-history and a no-order-history account state to exercise both branches of AC2.

## Test Data Requirements

- A registered account with at least one prior order (for the populated-dashboard case).
- A freshly registered account with zero orders (for the empty-state case).
- No credentials at all (for the unauthenticated-redirect case).

## Risks

- **Target application mismatch (carried forward from SCRUM-1/SCRUM-2):** the originally-specified target, demo.nopcommerce.com, is bot-blocked and unreachable by automated browsers — confirmed independently on both prior stories. This story is being run against **https://www.automationexercise.com/**, the same target validated and approved for SCRUM-2, since SCRUM-3 continues that same logged-in user's journey.
- **No literal "dashboard" concept on the substitute target.** automationexercise.com's post-login state is the standard site chrome with "Logged in as <name>" in the header — there is no dedicated account-overview page showing recent orders or a balance/points figure. "Recent orders (last 5)" and "balance/points" have no corresponding feature on this target.
- The 3-second load-time criterion (AC3) requires a performance assertion this pipeline doesn't currently have a dedicated tool for; it will be approximated with a Playwright navigation-timing check rather than a proper performance-testing tool.
- Order-history state (populated vs. empty) is difficult to arrange deterministically on a public demo site without a full checkout flow already having run (see SCRUM-5, not yet processed) — order-dependent test cases may need to be sequenced after SCRUM-5's checkout automation exists, or run manually until then.

## Clarifications Required

- Since automationexercise.com has no orders/balance concept, does "dashboard" for this project mean the post-login home page + account info page bundle, or should this AC be treated as unverifiable on the current target (same disposition as SCRUM-1's AC4/AC5 and SCRUM-2's AC3/AC5)?
- Is there a target the team would accept that has a real customer account dashboard (order history, balance), or should AC1 (name/orders/balance) and AC2 (empty-state) remain permanently `test.fixme()` until one is chosen?
