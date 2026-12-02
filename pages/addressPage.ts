import { Page } from '@playwright/test';

export class AddressPage {
  page: Page;
  accountMenu: any;
  addressesLink: any;
  addressesContent: any;

  constructor(page: Page) {
    this.page = page;
    this.accountMenu = page.locator('.woocommerce-MyAccount-navigation');
    this.addressesLink = this.accountMenu.locator('.woocommerce-MyAccount-navigation-link--edit-address a');
    this.addressesContent = page.locator('.woocommerce-MyAccount-content');
  }

  /** Opens Addresses from the account menu. */
  async open() {
    await this.addressesLink.click();
  }

  /** Returns the addresses panel. */
  getContent() {
    return this.addressesContent;
  }
}
