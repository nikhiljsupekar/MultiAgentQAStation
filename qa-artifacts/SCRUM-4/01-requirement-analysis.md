# Requirement Analysis — SCRUM-4

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-4
Story Title: User can add a product to the cart

## Business Requirement

Enable a shopper on https://demo.nopcommerce.com/ to add products to their cart so they can purchase them later.

## Functional Requirements

1. Adding an in-stock product increases the cart count and shows a confirmation.
2. Adding an out-of-stock product is blocked (disabled control or explicit message); item is not added.
3. Adding the same product a second time increases its quantity rather than creating a duplicate line item.
4. The cart persists across page navigation within the same session.
5. Requesting more than available stock is blocked/capped with a validation error rather than silently over-adding.

## Business Rules

- One line item per distinct product; repeat adds increment quantity, never duplicate rows.
- Cart state survives normal in-session navigation (not just the current page).
- Stock ceiling is enforced at add-time, not only at checkout.

## Acceptance Criteria (verbatim, unmodified)

- Clicking "Add to Cart" on an in-stock product increases the cart count and shows a confirmation toast.
- Attempting to add an out-of-stock product shows a disabled button or "Out of stock" message; item is not added.
- Adding the same product twice increases quantity rather than creating a duplicate line item.
- Cart persists across page navigation within the same session.
- Adding more than available stock quantity shows a validation error capping at max available.

## Preconditions

- User is on the product catalog (with or without being logged in — confirmed live that adding to cart does not require authentication on the current target).
- At least one in-stock product is available.

## Dependencies

- None beyond product-catalog reachability; unlike SCRUM-3, this story does not require an authenticated session to exercise its core flow.

## Test Data Requirements

- A known in-stock product ID.
- A known out-of-stock product ID (if one exists on the target).
- A product with a known, low maximum stock ceiling (to test AC5's over-quantity cap).

## Risks

- **Target application:** continuing on **https://www.automationexercise.com/**, the same target validated for SCRUM-2/SCRUM-3 (original target demo.nopcommerce.com remains bot-blocked, confirmed independently three times now).
- **Confirmed by live inspection before test design:** every product in this target's catalog is always "In Stock" — there is no out-of-stock item anywhere in the demo catalog. AC2 (out-of-stock handling) has no real scenario to exercise here.
- **Confirmed by live inspection:** there is no visible stock ceiling or maximum-quantity figure exposed anywhere in the UI (the quantity field on the product detail page is a free-form number input with no visible max). AC5's "available stock quantity" cap cannot be verified without knowing the real ceiling, which isn't surfaced.
- **Confirmed by live inspection (positive result):** AC1, AC3, and AC4 are all real, working behavior on this target — quantity increments correctly on a repeat add (verified: one row, quantity "2"), and cart state is a server-side session, so it should persist across navigation.

## Clarifications Required

- Since this target's catalog has no out-of-stock items and no exposed stock ceiling, should AC2 and AC5 remain `test.fixme()` indefinitely, or is there a target/test-data setup that would expose a genuine stock limit?
