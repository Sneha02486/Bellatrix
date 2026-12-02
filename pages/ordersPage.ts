import { Page } from '@playwright/test';

export class OrdersPage {
  page: Page;
  accountMenu: any;
  ordersLink: any;
  ordersContent: any;

  constructor(page: Page) {
    this.page = page;
    this.accountMenu = page.locator('.woocommerce-MyAccount-navigation');
    this.ordersLink = this.accountMenu.locator('.woocommerce-MyAccount-navigation-link--orders a');
    this.ordersContent = page.locator('.woocommerce-MyAccount-content');
  }

  /** Opens Orders from the account menu. */
  async open() {
    await this.ordersLink.click();
  }

  /** Returns the order list or its empty-state message. */
  getContent() {
    return this.ordersContent;
  }
}
