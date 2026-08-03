# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: regression/SCRUM-1/TC-SCRUM-1-009.spec.ts >> TC-SCRUM-1-009 - Account locks exactly at the 5th consecutive failed attempt @regression
- Location: tests/regression/SCRUM-1/TC-SCRUM-1-009.spec.ts:8:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: Test timeout of 30000ms exceeded.
Call log:
  - navigating to "https://www.automationexercise.com/login", waiting until "load"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e5]:
      - link "Website for automation practice" [ref=e8] [cursor=pointer]:
        - /url: /
        - img "Website for automation practice" [ref=e9]
      - list [ref=e12]:
        - listitem [ref=e13]:
          - link " Home" [ref=e14] [cursor=pointer]:
            - /url: /
            - generic [ref=e15]: 
            - text: Home
        - listitem [ref=e16]:
          - link " Products" [ref=e17] [cursor=pointer]:
            - /url: /products
            - generic [ref=e18]: 
            - text: Products
        - listitem [ref=e19]:
          - link " Cart" [ref=e20] [cursor=pointer]:
            - /url: /view_cart
            - generic [ref=e21]: 
            - text: Cart
        - listitem [ref=e22]:
          - link " Signup / Login" [ref=e23] [cursor=pointer]:
            - /url: /login
            - generic [ref=e24]: 
            - text: Signup / Login
        - listitem [ref=e25]:
          - link " Test Cases" [ref=e26] [cursor=pointer]:
            - /url: /test_cases
            - generic [ref=e27]: 
            - text: Test Cases
        - listitem [ref=e28]:
          - link " API Testing" [ref=e29] [cursor=pointer]:
            - /url: /api_list
            - generic [ref=e30]: 
            - text: API Testing
        - listitem [ref=e31]:
          - link " Video Tutorials" [ref=e32] [cursor=pointer]:
            - /url: https://www.youtube.com/c/AutomationExercise
            - generic [ref=e33]: 
            - text: Video Tutorials
        - listitem [ref=e34]:
          - link " Contact us" [ref=e35] [cursor=pointer]:
            - /url: /contact_us
            - generic [ref=e36]: 
            - text: Contact us
  - generic [ref=e39]:
    - generic [ref=e41]:
      - heading "Login to your account" [level=2] [ref=e42]
      - generic [ref=e43]:
        - textbox "Email Address" [ref=e44]
        - textbox "Password" [ref=e45]
        - button "Login" [ref=e46] [cursor=pointer]
    - heading "OR" [level=2] [ref=e48]
    - generic [ref=e50]:
      - heading "New User Signup!" [level=2] [ref=e51]
      - generic [ref=e52]:
        - textbox "Name" [ref=e53]
        - textbox "Email Address" [ref=e54]
        - button "Signup" [ref=e55] [cursor=pointer]
  - contentinfo [ref=e56]:
    - generic [ref=e61]:
      - heading "Subscription" [level=2] [ref=e62]
      - generic [ref=e63]:
        - textbox "Your email address" [ref=e64]
        - button "" [ref=e65] [cursor=pointer]:
          - generic [ref=e66]: 
        - paragraph [ref=e67]:
          - text: Get the most recent updates from
          - text: our site and be updated your self...
    - paragraph [ref=e71]: Copyright © 2021 All rights reserved
  - text: 
  - generic:
    - insertion:
      - generic:
        - iframe
  - insertion [ref=e72]:
    - iframe [ref=e75]:
      - generic [ref=f50e2]:
        - iframe [ref=f50e5]:
          - generic [ref=f58e1]:
            - img [ref=f58e3]
            - img [ref=f58e7]
        - generic [ref=f50e6]:
          - generic:
            - img [ref=f50e10] [cursor=pointer]
            - button [ref=f50e14] [cursor=pointer]:
              - img [ref=f50e15]
```

# Test source

```ts
  1  | import { Page, Locator } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * Locators verified live against https://www.automationexercise.com/ —
  5  |  * covers login and the logged-in/logged-out header state shared by
  6  |  * SCRUM-3 (dashboard/identity), SCRUM-4/5 (checkout-gated flows), and
  7  |  * SCRUM-6 (logout). automationexercise.com has no fixed demo credentials;
  8  |  * accounts must be self-registered via SignupPage first.
  9  |  */
  10 | export class AccountPage {
  11 |   readonly page: Page;
  12 |   readonly emailInput: Locator;
  13 |   readonly passwordInput: Locator;
  14 |   readonly loginButton: Locator;
  15 |   readonly loginErrorMessage: Locator;
  16 |   readonly loggedInAsLink: Locator;
  17 |   readonly logoutLink: Locator;
  18 |   readonly signupLoginNavLink: Locator;
  19 | 
  20 |   constructor(page: Page) {
  21 |     this.page = page;
  22 |     this.emailInput = page.locator('input[data-qa="login-email"]');
  23 |     this.passwordInput = page.locator('input[data-qa="login-password"]');
  24 |     this.loginButton = page.locator('button[data-qa="login-button"]');
  25 |     this.loginErrorMessage = page.getByText('Your email or password is incorrect!');
  26 |     this.loggedInAsLink = page.locator('a:has-text("Logged in as")');
  27 |     this.logoutLink = page.locator('a[href="/logout"]');
  28 |     this.signupLoginNavLink = page.locator('a:has-text("Signup / Login")');
  29 |   }
  30 | 
  31 |   async goto() {
> 32 |     await this.page.goto('https://www.automationexercise.com/login');
     |                     ^ Error: page.goto: Test timeout of 30000ms exceeded.
  33 |   }
  34 | 
  35 |   async login(email: string, password: string) {
  36 |     await this.emailInput.fill(email);
  37 |     await this.passwordInput.fill(password);
  38 |     await this.loginButton.click();
  39 |   }
  40 | 
  41 |   async logout() {
  42 |     await this.logoutLink.click();
  43 |   }
  44 | }
  45 | 
```