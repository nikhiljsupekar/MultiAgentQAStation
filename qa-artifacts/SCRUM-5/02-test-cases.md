# Test Case Design — SCRUM-5

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-5
Story Title: User can complete checkout with a valid payment method

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-5-001 |
| `@regression` (executing) | TC-SCRUM-5-001, 002, 004, 006 |
| `@regression` (`test.fixme()` — blocked by target gap) | TC-SCRUM-5-003, 005 |

## Test Cases

### TC-SCRUM-5-001 — Valid card completes payment and shows confirmation
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: Authenticated user with at least one item in cart.
- Test Data: Syntactically valid card number/expiry/CVV.
- Test Steps:
  1. Register/log in, add a product to the cart, proceed to checkout.
  2. Click "Place Order", fill in valid card details, click "Pay and Confirm Order".
- Expected Result: Order confirmation page is shown ("ORDER PLACED!") at `/payment_done/<order-id>`.
- Automation Candidate: Yes

### TC-SCRUM-5-002 — Empty required payment fields are blocked
- Acceptance Criterion: AC2 (scoped to required-field validation — see Coverage Gaps)
- Test Type: Negative
- Priority: High
- Preconditions: On the payment page with an active order in progress.
- Test Data: All payment fields left empty.
- Test Steps:
  1. Reach the payment page with a valid cart/checkout flow.
  2. Click "Pay and Confirm Order" without filling any field.
- Expected Result: Submission is blocked (client-side required validation); the order is not placed; the user remains on `/payment`.
- Automation Candidate: Yes

### TC-SCRUM-5-003 — Declined/invalid card (wrong CVV format, expired date) fails gracefully
- Acceptance Criterion: AC2 (decline-logic portion)
- Test Type: Negative
- Priority: Medium
- Preconditions: On the payment page.
- Test Data: A card number/CVV/expiry combination that a real gateway would decline.
- Test Steps:
  1. Enter a deliberately invalid-but-non-empty card (e.g. expired date, non-numeric CVV).
  2. Submit payment.
- Expected Result: A clear decline error is shown; no order is placed.
- Automation Candidate: No — confirmed live that this is a fake payment gateway with no real card-network validation behind it; a syntactically well-formed but fake card is expected to always succeed, so there is no real decline path to test.

### TC-SCRUM-5-004 — Cart total is correctly summed and displayed before payment
- Acceptance Criterion: AC3 (total portion; tax/shipping portion unverifiable — see Coverage Gaps)
- Test Type: Positive
- Priority: Medium
- Preconditions: Cart contains a known product at a known price and quantity.
- Test Data: One product at a known price, quantity 2.
- Test Steps:
  1. Add a known-price product to the cart at quantity 2.
  2. Proceed to checkout.
- Expected Result: The displayed total equals price × quantity for the cart contents.
- Automation Candidate: Yes

### TC-SCRUM-5-005 — Cart total's tax and shipping breakdown is displayed
- Acceptance Criterion: AC3 (tax/shipping portion)
- Test Type: Positive
- Priority: Low
- Preconditions: Items in cart, on the checkout page.
- Test Data: N/A.
- Test Steps:
  1. Proceed to checkout with items in the cart.
  2. Inspect the order-review section for tax and shipping line items.
- Expected Result: Tax and shipping are itemized separately from the product subtotal.
- Automation Candidate: No — confirmed live that this target shows only a single "Total Amount" per line item with no separate tax or shipping breakdown anywhere in the checkout flow.

### TC-SCRUM-5-006 — Double-clicking "Pay and Confirm Order" does not create two orders
- Acceptance Criterion: AC4
- Test Type: Edge
- Priority: High
- Preconditions: Valid payment details filled in on the payment page.
- Test Data: Same valid card details as TC-SCRUM-5-001.
- Test Steps:
  1. Fill in valid payment details.
  2. Click "Pay and Confirm Order" twice in rapid succession.
- Expected Result: Exactly one order confirmation results — no duplicate order/charge.
- Automation Candidate: Yes

### TC-SCRUM-5-007 — Payment page times out after 10 minutes of inactivity
- Acceptance Criterion: AC5
- Test Type: Edge
- Priority: Low
- Preconditions: On the payment page, idle.
- Test Data: N/A.
- Test Steps:
  1. Reach the payment page.
  2. Wait 10 minutes without interacting.
  3. Attempt to submit payment.
- Expected Result: The session/page is expired/timed out; payment cannot be completed without re-authenticating.
- Automation Candidate: No — a real 10-minute wait is impractical in a normal CI run, the same class of gap as SCRUM-1's 15-minute lockout wait. Recommend manual/scheduled verification.

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — valid payment processed, confirmation shown | TC-SCRUM-5-001 |
| AC2 — graceful failure on declined/invalid card | TC-SCRUM-5-002 (required-field proxy, automated); TC-SCRUM-5-003 (real decline, blocked) |
| AC3 — total/tax/shipping correctly summed and displayed | TC-SCRUM-5-004 (total, automated); TC-SCRUM-5-005 (tax/shipping, blocked) |
| AC4 — no duplicate order on double-click | TC-SCRUM-5-006 |
| AC5 — 10-minute inactivity timeout | TC-SCRUM-5-007 (blocked) |

## Coverage Gaps

- **AC2 is only partially covered.** This target has no real payment gateway behind it — a syntactically valid fake card always succeeds, so there's no genuine "declined card" behavior to test. TC-SCRUM-5-002 (empty-field validation) is the closest real, automatable proxy; TC-SCRUM-5-003 (true decline logic) stays `test.fixme()`.
- **AC3's tax/shipping sub-requirement has no equivalent on this target** — only a single summed total is shown, no itemized tax/shipping breakdown. TC-SCRUM-5-005 stays `test.fixme()`.
- **AC5 (10-minute timeout)** is impractical to automate in CI, the same class of gap as SCRUM-1's TC-SCRUM-1-008 — carried forward as manual/scheduled verification.
- Despite these gaps, this story has the **most complete core-flow coverage yet**: the actual payment-and-confirmation path (AC1) and duplicate-submission protection (AC4) are both real, working, and fully automated.
