import { Page } from '@playwright/test';

export class DownloadsPage {
  page: Page;
  accountMenu: any;
  downloadsLink: any;
  downloadsContent: any;

  constructor(page: Page) {
    this.page = page;
    this.accountMenu = page.locator('.woocommerce-MyAccount-navigation');
    this.downloadsLink = this.accountMenu.locator('.woocommerce-MyAccount-navigation-link--downloads a');
    this.downloadsContent = page.locator('.woocommerce-MyAccount-content');
  }

  /** Opens Downloads from the account menu. */
  async open() {
    await this.downloadsLink.click();
  }

  /** Returns the download list or its empty-state message. */
  getContent() {
    return this.downloadsContent;
  }
}
