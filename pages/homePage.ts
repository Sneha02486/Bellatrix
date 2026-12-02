import { expect, Page } from "@playwright/test";
import { parsePrice } from "../utils/utilsHelper";

export class HomePage {
  page: Page;
  dialogWasShown: boolean;
  allProductCards: any;
  searchInput: any;
  searchResultsHeader: any;
  sortDropdowns: any;
  siteLogo: any;
  headerCartCounter: any;
  productDetailPrice: any;
  productDetailHeading: any;
  stockMessageText: any;
  reviewsSection: any;
  resultCountLabels: any;

  constructor(page: Page) {
    this.page = page;
    this.dialogWasShown = false;
    this.page.on("dialog", async (dialog) => {
      this.dialogWasShown = true;
      await dialog.dismiss();
    });
    this.allProductCards = page.locator("ul.products li.product");
    this.searchInput = page.getByRole("searchbox").first();
    this.searchResultsHeader = page
      .locator(
        ".woocommerce-result-count, .woocommerce-no-products-found, .woocommerce-info",
      )
      .first();
    this.sortDropdowns = page.getByLabel("Shop order");
    this.siteLogo = page
      .locator(".site-branding a, a.custom-logo-link")
      .first();
    this.headerCartCounter = page
      .locator(
        "#site-header-cart .cart-contents .count, .site-header .cart-contents .count",
      )
      .first();
    this.productDetailPrice = page.locator(".summary .price").first();
    this.productDetailHeading = page.locator(".product_title");
    this.stockMessageText = page.locator(".stock");
    this.reviewsSection = page.locator("#reviews");
    this.resultCountLabels = page.locator(".woocommerce-result-count");
  }

  /** Opens the storefront catalogue. */
  async open() {
    await this.page.goto("/", { waitUntil: "domcontentloaded" });
    await this.allProductCards.first().waitFor();
  }

  /** Returns the currently visible WooCommerce product cards. */
  getProductCards() {
    return this.allProductCards;
  }

  /** Returns a product card by its displayed product name.
   * @param name Product title. */
  getProductCard(name: string) {
    const heading = this.page.getByRole("heading", { name: name, exact: true });
    return this.allProductCards.filter({ has: heading });
  }

  /** Searches the catalogue.
   * @param term Text entered into the product search field. */
  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchInput.press("Enter");
    await expect(this.searchResultsHeader).toBeVisible();
  }

  /** Enters a catalogue search term without submitting it.
   * @param term Text to enter. */
  async enterSearch(term: string) {
    await this.searchInput.fill(term);
  }

  /** Submits the current catalogue search term. */
  async submitSearch() {
    await this.searchInput.press("Enter");
    await expect(this.searchResultsHeader).toBeVisible();
  }

  /** Chooses a catalogue ordering. @param label Visible sorting option. */
  async sortBy(label: string) {
    await this.sortByControl(label, 0);
  }

  /** Returns product names in their current catalogue order. */
  async getProductNames() {
    const titleElements = this.allProductCards.locator(
      ".woocommerce-loop-product__title",
    );
    const rawNames = await titleElements.allTextContents();
    const cleanNames: string[] = [];

    for (const rawName of rawNames) {
      cleanNames.push(rawName.trim());
    }

    return cleanNames;
  }

  /** Reads current prices from visible product cards. */
  async getProductPrices() {
    const count = await this.allProductCards.count();
    const prices: number[] = [];

    for (let i = 0; i < count; i++) {
      const card = this.allProductCards.nth(i);
      const priceBox = card.locator(".price");
      const salePrice = priceBox.locator("ins .amount");

      let priceText = "";
      if ((await salePrice.count()) > 0) {
        priceText = await salePrice.last().innerText();
      } else {
        priceText = await priceBox.locator(".amount").last().innerText();
      }

      prices.push(parsePrice(priceText));
    }

    return prices;
  }

  /** Opens a product detail page from a catalogue card.
   * @param name Exact product name. */
  async openProduct(name: string) {
    const card = this.getProductCard(name);
    const titleHeading = card.getByRole("heading", { name: name, exact: true });
    await titleHeading.click();
  }

  /** Adds a product directly from its catalogue card.
   * @param name Exact product name. */
  async addProductFromCard(name: string) {
    const card = this.getProductCard(name);
    const addButton = card.locator("a.add_to_cart_button");
    await addButton.click();
    await card.locator("a.added_to_cart").waitFor();
  }

  /** Opens the Shop from the site logo. */
  async clickLogo() {
    await this.siteLogo.click();
  }

  /** Opens a header navigation destination.
   * @param label Visible navigation label. */
  async openNavigation(label: string) {
    const navBar = this.page.getByRole("navigation");
    const link = navBar.getByRole("link", { name: label, exact: true });
    await link.click();
  }

  /** Reads the cart count shown in the header. */
  async getHeaderCartCount() {
    const text = await this.headerCartCounter.textContent();
    if (!text) {
      return 0;
    }
    const numbersOnly = text.replace(/\D/g, "");
    return Number(numbersOnly) || 0;
  }

  /** Returns the active price on a product detail page. */
  getDetailPrice() {
    return this.productDetailPrice;
  }

  /** Selects a product information tab.
   * @param label Tab label such as Description. */
  async selectProductTab(label: string) {
    const tab = this.page.getByRole("tab", { name: label });
    await tab.click();
  }

  /** Opens Description and any Specifications or Additional information tab that is present. */
  async selectDescriptionAndSpecifications() {
    await this.selectProductTab("Description");
    const specsTab = this.page.getByRole("tab", {
      name: /specifications|additional information/i,
    });
    if ((await specsTab.count()) > 0) {
      await specsTab.first().click();
    }
  }

  /** Opens the first related product with the given name.
   * @param name Related product title. */
  async openRelatedProduct(name: string) {
    const relatedSection = this.page.locator(".related");
    const heading = relatedSection
      .getByRole("heading", { name: name, exact: true })
      .first();
    await heading.click();
  }

  /** Adds the currently displayed product to Cart.
   * @param quantity Unit count. */
  async addCurrentProduct(quantity = "1") {
    const summarySection = this.page.locator(".summary");
    const quantityBox = summarySection.getByRole("spinbutton");

    if ((await quantityBox.count()) > 0) {
      await quantityBox.fill(quantity);
    }

    const addButton = summarySection.getByRole("button", {
      name: "Add to cart",
    });
    await addButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  /** Returns the main product heading on a detail page. */
  getDetailHeading() {
    return this.productDetailHeading;
  }

  /** Returns the current product stock message, if present. */
  getStockMessage() {
    return this.stockMessageText;
  }

  /** Returns a product review panel. */
  getReviewsPanel() {
    return this.reviewsSection;
  }

  /** Returns a short body text snapshot for page-level checks. */
  async getBodyText() {
    const text = await this.page.locator("body").innerText();
    return text.trim();
  }

  /** Reports whether a browser dialog appeared during this test. */
  hasBrowserDialog() {
    return this.dialogWasShown;
  }

  /** Selects one of the two price ordering controls.
   * @param label Option label.
   * @param index Control index, starting at zero. */
  async sortByControl(label: string, index: number) {
    const dropdown = this.sortDropdowns.nth(index);
    const lower = label.toLowerCase();

    if (lower.includes("low to high")) {
      await dropdown.selectOption("price");
      await this.page.waitForURL(/orderby=price/);
    } else if (lower.includes("high to low")) {
      await dropdown.selectOption("price-desc");
      await this.page.waitForURL(/orderby=price-desc/);
    } else if (lower.includes("default")) {
      await dropdown.selectOption("menu_order");
      await this.page.waitForLoadState("domcontentloaded");
    } else {
      await dropdown.selectOption({ label: label });
    }

    await this.allProductCards.first().waitFor();
  }

  /** Returns the catalogue result-count text. */
  getResultCountText() {
    return this.resultCountLabels;
  }

  /** Returns all result counters shown above and below the product grid. */
  getResultCounters() {
    return this.resultCountLabels;
  }

  /** Opens the first product category link on the current detail page. */
  async openFirstCategory() {
    const categoryLink = this.page
      .locator(".posted_in a, .product_meta a")
      .first();
    await categoryLink.click();
  }

  /** Verifies each product card opens the detail page with the same product heading. */
  async verifyEveryCardOpensMatchingProduct() {
    const names = await this.getProductNames();

    for (const name of names) {
      await this.open();
      await this.openProduct(name);

      const headingText = await this.productDetailHeading.innerText();
      if (headingText.trim() !== name) {
        return false;
      }
    }

    return names.length > 0;
  }

  /** Compares sale-card active prices with each corresponding detail-page price. */
  async verifySalePricesOnDetailPages() {
    await this.open();
    const names = await this.getProductNames();
    let checkedCount = 0;

    for (const name of names) {
      const card = this.getProductCard(name);
      const cardSalePrice = card.locator(".price ins .amount");

      if ((await cardSalePrice.count()) === 0) {
        continue;
      }

      checkedCount++;
      const cardPriceText = await cardSalePrice.last().innerText();
      const cardPrice = parsePrice(cardPriceText);

      await this.openProduct(name);
      const detailSalePrice = this.page.locator(".summary .price ins .amount");
      let detailPriceText = "";
      if ((await detailSalePrice.count()) > 0) {
        detailPriceText = await detailSalePrice.last().innerText();
      } else {
        detailPriceText = await this.page
          .locator(".summary .price .amount")
          .last()
          .innerText();
      }
      const detailPrice = parsePrice(detailPriceText);
      if (cardPrice !== detailPrice) {
        return false;
      }
      await this.open();
    }
    return checkedCount > 0;
  }
  /** Opens the product category and checks that the originating product is listed there.
• @param productName Product title. */
  async verifyProductCategoryContainsProduct(productName: string) {
    await this.productDetailHeading.waitFor();
    const categoryLink = this.page
      .locator(".posted_in a, .product_meta a")
      .first();
    if ((await categoryLink.count()) === 0) {
      return false;
    }
    await categoryLink.click();
    await this.allProductCards.first().waitFor();
    const productListing = this.getProductCard(productName);
    const productCount = await productListing.count();
    return productCount > 0;
  }
}
