import { Page, Locator } from '@playwright/test';

/**
 * Home page object for SCRUM-10 (visual regression coverage).
 *
 * Selector verification caveat: unlike AccountPage/CartPage/SignupPage (whose locators carry a
 * "verified live" note from earlier stories), the region locators below (header, banner, product
 * section, footer) were authored from this target's documented, publicly known page structure —
 * this Test Generator Agent run had no browser/network tool available to confirm them against the
 * live DOM. Before relying on these for a real baseline, run once and confirm each locator
 * resolves to exactly one element; adjust here if not. See
 * qa-artifacts/SCRUM-10/03-test-generation-summary.md, Automation Limitations.
 */
export class HomePage {
  readonly page: Page;
  readonly header: Locator;
  readonly banner: Locator;
  readonly productSection: Locator;
  readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = page.locator('#header');
    this.banner = page.locator('#slider');
    this.productSection = page.locator('.features_items');
    this.footer = page.locator('#footer');
  }

  async goto() {
    await this.page.goto('/');
  }

  /**
   * Waits for the page to reach a settled, screenshot-ready state without an arbitrary fixed
   * delay: network activity finished (best-effort), and web fonts loaded (a common source of
   * visual-diff flakiness if a screenshot is captured before font swap completes).
   *
   * The 'networkidle' wait is bounded to a short explicit timeout rather than the full test
   * timeout: this target page keeps third-party ad/analytics network activity running
   * indefinitely in the background, so a true, unbounded "no network activity for 500ms" state
   * is not reliably reachable and an unbounded wait here was timing tests out entirely
   * (30000ms+) rather than settling faster once the page's own content had finished loading.
   * Bounding it keeps the intent (prefer a network-settled capture when reachable) without
   * letting an always-busy third-party network starve every screenshot-based test of its whole
   * timeout budget — this is a real explicit wait condition with a shorter timeout, not an
   * arbitrary fixed delay.
   */
  async waitForStableState() {
    await this.page.waitForLoadState('load');
    await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => undefined);
    await this.page.evaluate(() => document.fonts && document.fonts.ready).catch(() => undefined);
  }

  /**
   * Best-effort attempt to pin the home page banner/carousel to its first slide and stop it from
   * auto-advancing, so banner region captures are deterministic across runs. This target's
   * carousel is expected to be a jQuery/Bootstrap-driven `setInterval` rotation (not a pure CSS
   * animation), which Playwright's `animations: 'disabled'` screenshot option does not stop — so
   * this uses the jQuery Bootstrap carousel API directly, if present, and is a no-op (silently
   * swallowed) if that assumption about the underlying implementation doesn't hold. Not verified
   * live in this run — see the class-level caveat above.
   */
  async pinBannerToFirstSlide() {
    await this.page
      .evaluate(() => {
        const w = window as unknown as { jQuery?: (selector: string) => { carousel: (arg: string | number) => void } };
        if (w.jQuery) {
          const $slider = w.jQuery('#slider-carousel');
          $slider.carousel('pause');
          $slider.carousel(0);
        }
      })
      .catch(() => undefined);
  }
}
