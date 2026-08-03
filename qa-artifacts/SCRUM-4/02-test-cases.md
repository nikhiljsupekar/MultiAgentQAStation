# Test Case Design — SCRUM-4

_Produced by: Test Case Designer Agent (`.claude/agents/test-case-designer.md`)_
_Input: `01-requirement-analysis.md`_

Jira Story ID: SCRUM-4
Story Title: User can add a product to the cart

## Suite Assignment

| Suite | Test Cases |
|---|---|
| `@smoke` | TC-SCRUM-4-001 |
| `@regression` (executing) | TC-SCRUM-4-001, 003, 004, 006, 007 |
| `@regression` (`test.fixme()` — blocked by target gap) | TC-SCRUM-4-002, 005 |

This is the best-covered story so far (5 of 7 designed cases execute for real) — unlike SCRUM-3's dashboard, cart add/quantity/persistence behavior is real, working functionality on the current target.

## Test Cases

### TC-SCRUM-4-001 — Adding an in-stock product increases cart count and confirms
- Acceptance Criterion: AC1
- Test Type: Positive
- Priority: High
- Preconditions: User is on the product catalog.
- Test Data: Any in-stock product (all products on this target are always in stock).
- Test Steps:
  1. Navigate to the products page.
  2. Click "Add to Cart" on a product.
- Expected Result: A confirmation ("Added!") is shown, with an option to view the cart.
- Automation Candidate: Yes

### TC-SCRUM-4-002 — Attempting to add an out-of-stock product is blocked
- Acceptance Criterion: AC2
- Test Type: Negative
- Priority: Medium
- Preconditions: An out-of-stock product exists.
- Test Data: A known out-of-stock product ID.
- Test Steps:
  1. Navigate to an out-of-stock product.
  2. Attempt to add it to the cart.
- Expected Result: The control is disabled or an "Out of stock" message is shown; the item is not added.
- Automation Candidate: No — confirmed live that every product in this target's catalog is always "In Stock"; no out-of-stock product exists to exercise this case against.

### TC-SCRUM-4-003 — Adding the same product twice increments quantity, not a duplicate row
- Acceptance Criterion: AC3
- Test Type: Positive
- Priority: High
- Preconditions: Cart is empty.
- Test Data: Same product added twice.
- Test Steps:
  1. Add a product to the cart.
  2. Add the exact same product to the cart again.
  3. View the cart.
- Expected Result: One line item for that product, with quantity 2 — not two separate rows.
- Automation Candidate: Yes

### TC-SCRUM-4-004 — Cart persists across page navigation within the session
- Acceptance Criterion: AC4
- Test Type: Positive
- Priority: High
- Preconditions: At least one item already added to cart.
- Test Data: Any product.
- Test Steps:
  1. Add a product to the cart.
  2. Navigate to a different page (e.g. home, then back to products).
  3. Return to the cart.
- Expected Result: The previously added item is still present.
- Automation Candidate: Yes

### TC-SCRUM-4-005 — Requesting more than available stock is capped with a validation error
- Acceptance Criterion: AC5
- Test Type: Negative / Boundary
- Priority: Medium
- Preconditions: A product with a known, finite stock ceiling.
- Test Data: A quantity value exceeding that product's available stock.
- Test Steps:
  1. Set a quantity greater than the product's available stock.
  2. Attempt to add to cart.
- Expected Result: A validation error is shown; the added quantity is capped at the maximum available, not silently accepted.
- Automation Candidate: No — no stock ceiling is exposed anywhere in this target's UI, so there is no known maximum to test the cap against.

### TC-SCRUM-4-006 — Multiple distinct products each get their own line item
- Acceptance Criterion: AC3 (extended, distinguishing products)
- Test Type: Edge
- Priority: Medium
- Preconditions: Cart is empty.
- Test Data: Two different products.
- Test Steps:
  1. Add Product A to the cart.
  2. Add a different Product B to the cart.
  3. View the cart.
- Expected Result: Two distinct line items, each with quantity 1 — confirms the quantity-increment behavior (AC3) is keyed per-product, not global.
- Automation Candidate: Yes

### TC-SCRUM-4-007 — Adding a product with the minimum valid quantity (1) succeeds
- Acceptance Criterion: AC1 (boundary)
- Test Type: Boundary
- Priority: Low
- Preconditions: Product detail page's quantity field defaults to 1.
- Test Data: Quantity = 1 (the field's own default/minimum).
- Test Steps:
  1. Open a product detail page (quantity field defaults to 1).
  2. Add to cart without changing the quantity.
- Expected Result: Cart shows exactly quantity 1 for that product.
- Automation Candidate: Yes

## Coverage Mapping

| Acceptance Criterion | Covered By |
|---|---|
| AC1 — add in-stock product, confirmation shown | TC-SCRUM-4-001, TC-SCRUM-4-007 (boundary) |
| AC2 — out-of-stock blocked | TC-SCRUM-4-002 (blocked) |
| AC3 — duplicate add increments quantity | TC-SCRUM-4-003, TC-SCRUM-4-006 (extended) |
| AC4 — cart persists across navigation | TC-SCRUM-4-004 |
| AC5 — over-stock quantity capped | TC-SCRUM-4-005 (blocked) |

## Coverage Gaps

- TC-SCRUM-4-002 and TC-SCRUM-4-005 are `test.fixme()`: the current target's catalog has no out-of-stock product and exposes no stock ceiling anywhere in the UI, so neither AC2 nor AC5 has a real scenario to test against. This is a target-data gap, not an application defect.
- Everything else in this story is genuinely, verifiably working — the strongest AC-coverage result of the four stories processed so far.
