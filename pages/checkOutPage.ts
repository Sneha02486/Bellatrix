import { Page, Locator, expect } from '@playwright/test';

export type BillingDetails = {
  firstName: string;
  lastName: string;
  country: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  phone: string;
  email: string;
};

export class CheckOutPage {
  page: Page;
  firstNameInput: Locator;
  lastNameInput: Locator;
  countryDropdown: Locator;
  addressInput: Locator;
  cityInput: Locator;
  stateField: Locator;
  postcodeInput: Locator;
  phoneInput: Locator;
  emailInput: Locator;
  couponInput: Locator;
  applyCouponButton: Locator;
  orderSummaryRows: Locator;
  loginForm: Locator;
  alertMessages: Locator;
  placeOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator('#billing_first_name');
    this.lastNameInput = page.locator('#billing_last_name');
    this.countryDropdown = page.locator('#billing_country');
    this.addressInput = page.locator('#billing_address_1');
    this.cityInput = page.locator('#billing_city');
    this.stateField = page.locator('#billing_state');
    this.postcodeInput = page.locator('#billing_postcode');
    this.phoneInput = page.locator('#billing_phone');
    this.emailInput = page.locator('#billing_email');
    this.couponInput = page.locator('#coupon_code');
    this.applyCouponButton = page.getByRole('button', { name: 'Apply coupon' });
    this.orderSummaryRows = page.locator('.woocommerce-checkout-review-order-table tbody tr');
    this.loginForm = page.locator('.woocommerce-form-login');
    this.alertMessages = page.locator('ul.woocommerce-error, .woocommerce-error').first();
    this.placeOrderButton = page.locator('#place_order');
  }

  /** Opens Checkout and waits for initial order review AJAX to settle. */
  async open() {
    await this.page.goto('/checkout/', { waitUntil: 'networkidle' });
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
  }

  /** Expands a Checkout panel.
   * @param label Panel heading such as Returning customer? 
   */
  async expandPanel(label: string) {
    await this.page.waitForLoadState('networkidle');
    const link = this.page.getByRole('link', { name: label }).first();
    await link.click();
  }

  /** Fills the required billing fields from test data. 
   * @param details Billing input values. 
   */
  async fillBilling(details: BillingDetails) {
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);

    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);

    // Select country and wait for WooCommerce update_order_review AJAX to complete
    const orderReviewUpdate = this.page
      .waitForResponse((res) => res.url().includes('wc-ajax=update_order_review'), { timeout: 5000 })
      .catch(() => {});
    await this.countryDropdown.selectOption({ label: details.country });
    await orderReviewUpdate;
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);

    await this.addressInput.fill(details.address);
    await this.cityInput.fill(details.city);

    if (await this.stateField.isVisible()) {
      const tagName = await this.stateField.evaluate((el) => el.tagName);
      if (tagName === 'SELECT') {
        await this.stateField.selectOption({ label: details.state });
      } else {
        await this.stateField.fill(details.state);
      }
    }

    await this.postcodeInput.fill(details.postcode);
    await this.phoneInput.fill(details.phone);
    await this.emailInput.fill(details.email);
  }

  /** Fills one billing input. 
   * @param label Field label. 
   * @param value Input value. */
  async fillField(label: string, value: string) {
    const field = this.page.getByLabel(label).first();
    const tagName = await field.evaluate((el) => el.tagName);

    if (tagName === 'SELECT') {
      await field.selectOption({ label: value });
    } else {
      await field.fill(value);
    }
  }

  /** Fills the coupon entry and applies it. 
   * @param code Coupon value. 
   */
  async applyCoupon(code: string) {
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
    await this.couponInput.fill(code);
    await expect(this.couponInput).toHaveValue(code);

    const couponAjax = this.page
      .waitForResponse((res) => res.url().includes('wc-ajax=apply_coupon'), { timeout: 5000 })
      .catch(() => {});
    await this.applyCouponButton.click();
    await couponAjax;
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
  }

  /** Returns Checkout order-summary rows. */
  getOrderRows() {
    return this.orderSummaryRows;
  }

  /** Returns the returning-customer login fields in the Checkout panel. */
  getReturningCustomerForm() {
    return this.loginForm;
  }

  /** Returns the coupon input on Checkout. */
  getCouponField() {
    return this.couponInput;
  }

  /** Returns visible WooCommerce notices. */
  getNotices() {
    return this.alertMessages;
  }

  /** Submits the order and waits for checkout validation/submission response. */
  async placeOrder() {
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
    await this.placeOrderButton.click();

    // Wait for either validation errors to appear or order confirmation URL
    await Promise.race([
      this.alertMessages.waitFor({ state: 'visible', timeout: 15000 }),
      this.page.waitForURL(/order-received/, { timeout: 15000 }),
    ]).catch(() => {});

    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
  }

}
