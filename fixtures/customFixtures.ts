import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/homePage';
import { CartPage } from '../pages/cartPage';
import { CheckOutPage } from '../pages/checkOutPage';
import { PromotionsPage } from '../pages/promotionsPage';
import { BlogPage } from '../pages/blogPage';
import { MyAccountPage } from '../pages/myAccountPage';
import { OrdersPage } from '../pages/ordersPage';
import { DownloadsPage } from '../pages/downloadsPage';
import { AddressPage } from '../pages/addressPage';
import { AccountDetailsPage } from '../pages/accountDetailsPage';
import { ContactFormPage } from '../pages/contactFormPage';

export type BellatrixPages = {
  homePage: HomePage;
  cartPage: CartPage;
  checkOutPage: CheckOutPage;
  promotionsPage: PromotionsPage;
  blogPage: BlogPage;
  myAccountPage: MyAccountPage;
  ordersPage: OrdersPage;
  downloadsPage: DownloadsPage;
  addressPage: AddressPage;
  accountDetailsPage: AccountDetailsPage;
  contactFormPage: ContactFormPage;
};

export const test = base.extend<BellatrixPages>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkOutPage: async ({ page }, use) => use(new CheckOutPage(page)),
  promotionsPage: async ({ page }, use) => use(new PromotionsPage(page)),
  blogPage: async ({ page }, use) => use(new BlogPage(page)),
  myAccountPage: async ({ page }, use) => use(new MyAccountPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),
  downloadsPage: async ({ page }, use) => use(new DownloadsPage(page)),
  addressPage: async ({ page }, use) => use(new AddressPage(page)),
  accountDetailsPage: async ({ page }, use) => use(new AccountDetailsPage(page)),
  contactFormPage: async ({ page }, use) => use(new ContactFormPage(page)),
});

export { expect };
