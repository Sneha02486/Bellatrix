import { Page } from "@playwright/test";

export class MyAccountPage {
  page: Page;
  usernameInput: any;
  passwordInput: any;
  loginButton: any;
  accountNavigation: any;
  alertNotices: any;
  lostPasswordLink: any;
  logoutButtonLink: any;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByLabel("Username or email address");
    this.passwordInput = page.getByLabel("Password").first();
    this.loginButton = page.getByRole("button", { name: "Log in" });
    this.accountNavigation = page.locator(".woocommerce-MyAccount-navigation");
    this.alertNotices = page.locator(
      ".woocommerce-error, .woocommerce-message, .woocommerce-info",
    );
    this.lostPasswordLink = page.getByRole("link", {
      name: "Lost your password?",
    });
    this.logoutButtonLink = this.accountNavigation.locator('.woocommerce-MyAccount-navigation-link--customer-logout a');
  }

  /** Opens My Account. */
  async open() {
    await this.page.goto("/my-account/");
  }

  /** Returns the username or email field. */
  getUsername() {
    return this.usernameInput;
  }

  /** Returns the password field. */
  getPassword() {
    return this.passwordInput;
  }

  /** Submits the account form. */
  async submitLogin() {
    await this.loginButton.click();
  }

  /** Signs in with the registered test account.
   * @param username Account login.
   * @param password Account password. */
  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitLogin();
  }

  /** Opens a My Account navigation item.
   * @param label Account menu item. */
  async openSection(label: string) {
    const menuLink = this.accountNavigation.getByRole("link", {
      name: label,
      exact: true,
    });
    await menuLink.click();
  }

  /** Returns account login or page-error notices. */
  getNotices() {
    return this.alertNotices;
  }

  /** Returns account navigation links. */
  getNavigation() {
    return this.accountNavigation;
  }

  /** Opens password recovery. */
  async openPasswordRecovery() {
    await this.lostPasswordLink.click();
  }

  /** Returns the logout control. */
  getLogoutLink() {
    return this.logoutButtonLink;
  }
}
