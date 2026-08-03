# Requirement Analysis — SCRUM-5

_Produced by: Analysis Agent (`.claude/agents/analysis.md`)_

Jira Story ID: SCRUM-5
Story Title: User can complete checkout with a valid payment method

## Business Requirement

Enable a shopper with items in their cart on https://demo.nopcommerce.com/ to pay securely and complete their order.

## Functional Requirements

1. A valid card number, expiry, and CVV processes payment and shows an order confirmation.
2. Declined/invalid card details fail gracefully with a clear error.
3. Cart total, tax, and shipping are correctly summed and displayed before payment.
4. Double-clicking "Pay Now" does not create two orders.
5. The payment page times out securely after 10 minutes of inactivity.

## Business Rules

- Payment confirmation must be visible immediately after a successful charge (page and/or email).
- Invalid payment details must never silently succeed or silently fail with no feedback.
- Duplicate submission protection is required regardless of network/double-click timing.

## Acceptance Criteria (verbatim, unmodified)

- Given a valid card number, expiry, and CVV, payment is processed and an order confirmation page/email is shown.
- Payment fails gracefully with a clear error if the card is declined or details are invalid (e.g., expired card, wrong CVV format).
- Cart total, tax, and shipping are correctly summed and displayed before payment submission.
- Duplicate submission (double-clicking "Pay Now") does not create two orders.
- Session/payment page times out securely after 10 minutes of inactivity.

## Preconditions

- User is authenticated (depends on SCRUM-1/SCRUM-2's login/registration).
- At least one item is in the cart (depends on SCRUM-4's add-to-cart).

## Dependencies

- SCRUM-4 (cart) — checkout cannot be reached without items already in the cart.
- SCRUM-1/SCRUM-2 (auth) — checkout requires an authenticated session (confirmed live).

## Test Data Requirements

- A syntactically valid card number/expiry/CVV (this target has no real payment gateway, so any well-formed value is expected to succeed).
- Empty/malformed field combinations to test client-side validation.

## Risks

- **Target application:** continuing on **https://www.automationexercise.com/**, validated for SCRUM-2/3/4. Independently re-confirmed today that the originally-specified target, demo.nopcommerce.com, is still bot-blocked (HTTP 403, Cloudflare "Just a moment..." interstitial, no login form reachable) — this is the third confirmation of the same block across SCRUM-1, SCRUM-2, and now this direct re-check.
- **Confirmed by live inspection:** the full checkout → payment → confirmation flow is real and working end-to-end on this target (`/checkout` → `/payment` → `/payment_done/<id>` with an "ORDER PLACED!" confirmation). This is the most complete, realistic flow tested so far.
- **Confirmed by live inspection:** empty required payment fields are blocked client-side (HTML5 `required` attribute stops submission) — a genuine, testable negative case.
- **Not confirmed / likely absent:** this is a fake payment gateway with no real card network behind it. There is no evidence of server-side "declined card" logic (wrong CVV format, expired card) beyond basic required-field presence — a syntactically valid but fake card number is expected to always succeed.
- The 10-minute session-timeout criterion (AC5) is impractical to automate in a normal CI run, matching the same class of gap as SCRUM-1's 15-minute lockout wait.
- No tax or shipping line item is expected to be shown separately on this target (single "Total Amount" per product); AC3's tax/shipping sub-requirement is likely unverifiable even though the total itself is real and correct.

## Clarifications Required

- Since this target has no real card-decline logic, should AC2 be scoped down to "required-field validation only," or does the team want a genuinely payment-gateway-backed target for real decline/CVV-format testing?
- Confirm whether "tax and shipping displayed" (AC3) should be descoped for this target, since no such breakdown exists in the UI.
