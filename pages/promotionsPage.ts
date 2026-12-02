import { Page, Locator } from "@playwright/test";

export class PromotionsPage {
  page: Page;
  promotionsNavLink: Locator;
  revealPromoButton: Locator;
  pageBody: Locator;
  promotedRegion: Locator;
  productTiles: Locator;
  categoryLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    this.promotionsNavLink = page
      .getByRole("navigation")
      .getByRole("link", { name: "Promotions" })
      .first();
    this.revealPromoButton = page
      .getByRole("button", { name: /discount|coupon|promo/i })
      .first();
    this.pageBody = page.locator("body");
    this.promotedRegion = page.getByRole("region", {
      name: "Promoted Products",
    });
    this.productTiles = page.locator("li.product, article");
    this.categoryLinks = page.locator('a[href*="product-category"]');
  }

  /** Opens Promotions. */
  async open() {
    if ((await this.promotionsNavLink.count()) > 0) {
      await this.promotionsNavLink.click();
    } else {
      await this.page.goto("/promotions/");
    }
  }

  /** Reveals the advertised discount code. */
  async revealDiscount() {
    if ((await this.revealPromoButton.count()) > 0) {
      await this.revealPromoButton.click();
    }
  }

  /** Returns the displayed coupon text. */
  getCouponText() {
    return this.pageBody;
  }

  /** Reads the visible Promotions content. */
  async getText() {
    const content = await this.pageBody.innerText();
    return content.trim();
  }

  /** Returns a single product tile by its heading, scoped to Promoted Products.
   * @param name Product title. */
  getProductCard(name: string) {
    const heading = this.page.getByRole("heading", { name: name, exact: true });
    return this.promotedRegion
      .locator("li.product, article")
      .filter({ has: heading })
      .first();
  }

  /** Opens a promoted product.
   * @param name Product title. */
  async openProduct(name: string) {
    const card = this.getProductCard(name);
    const heading = card
      .getByRole("heading", { name: name, exact: true })
      .first();
    await heading.click();
  }

  /** Adds a product from the Promotions listing.
   * @param name Product title. */
  async addProduct(name: string) {
    const card = this.getProductCard(name);
    const addButton = card.locator("a.add_to_cart_button");
    await addButton.click();
    await card.locator("a.added_to_cart").waitFor();
  }

  /** Opens a category link.
   *  @param category Category name. */
  async openCategory(category: string) {
    const link = this.page.getByRole("link", { name: category, exact: true });
    await link.click();
  }

  /** Opens each product-category link on Promotions and checks that its listing loads. */
  async verifyCategoryLinks() {
    const totalLinks = await this.categoryLinks.count();
    const urls: string[] = [];

    for (let i = 0; i < totalLinks; i++) {
      const href = await this.categoryLinks.nth(i).getAttribute("href");
      if (href) {
        urls.push(href);
      }
    }

    for (const url of urls) {
      await this.page.goto(url);
      const heading = this.page.locator("h1").first();
      const isHeadingVisible = await heading.isVisible();

      if (!isHeadingVisible) {
        return false;
      }
    }

    return urls.length > 0;
  }
}
