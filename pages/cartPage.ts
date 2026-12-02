import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  page: Page;
  cartRows: Locator;
  updateCartButton: Locator;
  cartSubtotal: Locator;
  checkoutLink: Locator;
  returnToShopLink: Locator;
  couponInput: Locator;
  applyCouponButton: Locator;
  couponAlerts: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartRows = page.locator('.woocommerce-cart-form__cart-item');
    this.updateCartButton = page.getByRole('button', { name: 'Update cart' });
    this.cartSubtotal = page.locator('.cart-subtotal .amount');
    this.checkoutLink = page.getByRole('link', { name: 'Proceed to checkout' });
    this.returnToShopLink = page.getByRole('link', { name: 'Return to shop' });
    this.couponInput = page.locator('#coupon_code').first();
    this.applyCouponButton = page.getByRole('button', { name: 'Apply coupon' }).first();
    this.couponAlerts = page.locator('.woocommerce-error, .woocommerce-message, .woocommerce-info');
  }

  /** Opens the Cart page. */
  async open() {
    await this.page.goto('/cart/', { waitUntil: 'networkidle' });
  }

  /** Returns cart rows, excluding the table header. */
  getRows() {
    return this.cartRows;
  }

  /** Returns the cart row for a product. 
   * @param name Exact product name. 
   */
  getProductRow(name: string) {
    const productLink = this.page.getByRole('link', { name: name, exact: true });
    return this.cartRows.filter({ has: productLink });
  }

  /** Changes a cart quantity. 
   * @param name Product title. 
   * @param quantity New quantity text. */
  async setQuantity(name: string, quantity: string) {
    const productRow = this.getProductRow(name);
    const quantityBox = productRow.getByRole('spinbutton');
    await quantityBox.fill(quantity);
  }

  /** Saves cart quantity changes. */
  async update() {
    await this.updateCartButton.click();
  }

  /** Removes a product line from Cart. 
   * @param name Product title. */
  async remove(name: string) {
    const productRow = this.getProductRow(name);
    const removeLink = productRow.getByRole('link', { name: 'Remove this item' });
    await removeLink.click();
  }

  /** Reads the quantity from one cart line. 
   * @param name Product title. 
   */
  async getQuantity(name: string) {
    const productRow = this.getProductRow(name);
    const quantityBox = productRow.getByRole('spinbutton');
    return await quantityBox.inputValue();
  }

  /** Reads a product line subtotal. 
   * @param name Product title. 
   */
  getLineSubtotal(name: string) {
    const productRow = this.getProductRow(name);
    return productRow.locator('.product-subtotal');
  }

  /** Reads the cart subtotal. */
  getSubtotal() {
    return this.cartSubtotal;
  }

  /** Opens Checkout from a populated Cart. */
  async proceedToCheckout() {
    await this.checkoutLink.click();
  }

  /** Opens the storefront from the empty Cart message. */
  async returnToShop() {
    await this.returnToShopLink.click();
  }

  /** Applies a coupon in Cart and waits for page/DOM update and notice banner. 
   * @param code Coupon value. */
  async applyCoupon(code: string) {
    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
    await this.couponInput.fill(code);
    await expect(this.couponInput).toHaveValue(code);

    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      this.applyCouponButton.click(),
    ]);

    await expect(this.page.locator('.blockOverlay')).toHaveCount(0);
    await this.couponAlerts.first().waitFor({ state: 'visible', timeout: 10000 });
  }

  /** Returns the cart page body text. */
  async getBodyText() {
    const text = await this.page.locator('body').innerText();
    return text.trim();
  }

  /** Returns the coupon field. */
  getCouponField() {
    return this.couponInput;
  }

  /** Returns the most recent coupon message element. */
  getCouponMessages() {
    return this.couponAlerts.last();
  }
}
