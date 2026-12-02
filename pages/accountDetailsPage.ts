import { Page } from '@playwright/test';

export class AccountDetailsPage {
  page: Page;
  accountMenu: any;
  accountDetailsLink: any;
  firstNameInput: any;
  lastNameInput: any;
  displayNameInput: any;
  emailInput: any;
  currentPasswordInput: any;

  constructor(page: Page) {
    this.page = page;
    this.accountMenu = page.locator('.woocommerce-MyAccount-navigation');
    this.accountDetailsLink = this.accountMenu.locator('.woocommerce-MyAccount-navigation-link--edit-account a');
    this.firstNameInput = page.locator('#account_first_name');
    this.lastNameInput = page.locator('#account_last_name');
    this.displayNameInput = page.locator('#account_display_name');
    this.emailInput = page.locator('#account_email');
    this.currentPasswordInput = page.locator('#password_current');
  }

  /** Opens Account details from the account menu. */
  async open() {
    await this.accountDetailsLink.click();
  }

  /** Returns editable account fields. */
  getAllFields() {
    return [
      this.firstNameInput,
      this.lastNameInput,
      this.displayNameInput,
      this.emailInput,
      this.currentPasswordInput
    ];
  }
}
