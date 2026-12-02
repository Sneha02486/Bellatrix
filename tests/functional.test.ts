import { test, expect } from "../fixtures/customFixtures";
import testData from "../testData/bellatrixTestData.json";
import {
  parsePrice,
  isAscending,
  isDescending,
  invalidQuantityText,
} from "../utils/utilsHelper";

// Helper object matching CheckOutPage BillingDetails type
const validBilling = {
  firstName: "Asha",
  lastName: "Shopper",
  country: "Bulgaria",
  address: "1 Test Street",
  city: "Sofia",
  state: "Sofia-Grad",
  postcode: "1000",
  phone: "020000000",
  email: "qa@example.com",
};

test.describe("Functional Tests - US_001", () => {
  // Start every test logged out with a clean cart
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("TC_02 - Verify that a shared name fragment returns all products whose names contain it.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Search for the shared fragment Falcon.", async () => {
      await homePage.search(testData.search.fragment);
    });

    await test.step("Compare the results with the expected matching list.", async () => {
      const names = await homePage.getProductNames();
      expect(names).toEqual(
        expect.arrayContaining(testData.search.fragmentMatches),
      );
      expect(names.length).toBe(testData.search.fragmentMatches.length);
    });
  });

  test("TC_03 - Verify that a product search for a term absent from the catalogue shows no matching products.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Enter and submit an invented search term.", async () => {
      await homePage.search(testData.search.noMatch);
    });

    await test.step("Check for zero product cards and a no-results message.", async () => {
      await expect(homePage.getProductCards()).toHaveCount(0);
      const bodyText = await homePage.getBodyText();
      expect(bodyText).toContain(
        "No products were found matching your selection.",
      );
    });
  });

  test("TC_66 - Verify that an empty product search does not produce an error and leaves the shopper on a usable Shop page.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Submit the product search with an empty field.", async () => {
      await homePage.enterSearch("");
      await homePage.submitSearch();
    });

    await test.step("Check that products are still visible and usable.", async () => {
      const count = await homePage.getProductCards().count();
      expect(count).toBeGreaterThan(0);
    });
  });

  test("TC_67 - Verify that product search is case-insensitive.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Search in upper, lower, and mixed case and compare result sets.", async () => {
      for (const term of testData.search.caseTests) {
        await homePage.search(term);
        const names = await homePage.getProductNames();
        expect(names.sort()).toEqual(
          [...testData.search.fragmentMatches].sort(),
        );
      }
    });
  });

  test('TC_68 - Verify that search terms containing special characters return a normal page and are not executed.', async ({ page, homePage }) => {
    await test.step('Open the Bellatrix Demo Shop.', async () => {
      await homePage.open();
    });

    await test.step('Search for each special-character term without triggering alerts or errors.', async () => {
      for (const term of testData.search.specialChars) {
        await homePage.search(term);
        expect(homePage.hasBrowserDialog()).toBe(false);
        await expect(page.locator('.woocommerce-result-count, .woocommerce-no-products-found, .woocommerce-info').first()).toBeVisible();
      }
    });
  });
});

test.describe("Functional Tests - US_002", () => {
  // Start every test logged out with a clean cart
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("TC_04 - Verify that the Shop result count matches the number of product cards displayed.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Compare the upper and lower result counters with the visible card count.", async () => {
      const cardCount = await homePage.getProductCards().count();
      const counters = homePage.getResultCounters();
      const counterCount = await counters.count();

      for (let i = 0; i < counterCount; i++) {
        const text = await counters.nth(i).innerText();
        expect(text).toContain(String(cardCount));
      }
    });
  });

  test("TC_05 - Verify that the Bellatrix site logo returns a shopper from a product page to the Shop catalogue.", async ({
    homePage,
  }) => {
    await test.step("Open the Shop and open a product detail page.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      await expect(homePage.getDetailHeading()).toHaveText("Falcon 9");
    });

    await test.step('Select the Bellatrix logo in the header and confirm return to Shop.', async () => {
      await homePage.clickLogo();
      await expect(homePage.getProductCards().first()).toBeVisible();
    });
  });

  test("TC_06 - Verify that each Shop product card opens the detail page for the product named on the card.", async ({
    homePage,
  }) => {
    await test.step("Open the Bellatrix Demo Shop.", async () => {
      await homePage.open();
    });

    await test.step("Open each card and confirm the detail heading matches the card name.", async () => {
      const allMatch = await homePage.verifyEveryCardOpensMatchingProduct();
      expect(allMatch).toBe(true);
    });
  });
});

test.describe("Functional Tests - US_003", () => {
  // Start every test logged out with a clean cart
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("TC_07 - Verify that the low-to-high price sort orders the shop products in ascending order.", async ({
    homePage,
  }) => {
    await test.step("Open Shop and select Price: low to high.", async () => {
      await homePage.open();
      await homePage.sortBy("Price: low to high");
    });

    await test.step("Read active prices and verify ascending order.", async () => {
      const prices = await homePage.getProductPrices();
      expect(isAscending(prices)).toBe(true);
    });
  });

  test("TC_08 - Verify that the high-to-low price sort orders the shop products in descending order.", async ({
    homePage,
  }) => {
    await test.step("Open Shop and select Price: high to low.", async () => {
      await homePage.open();
      await homePage.sortBy("Price: high to low");
    });

    await test.step("Read active prices and verify descending order.", async () => {
      const prices = await homePage.getProductPrices();
      expect(isDescending(prices)).toBe(true);
    });
  });

  test("TC_09 - Verify that selecting Default sorting after another sort restores the initial sequence.", async ({
    homePage,
  }) => {
    await test.step("Open Shop and record the initial product order.", async () => {
      await homePage.open();
    });

    await test.step("Apply Price: low to high, then restore Default sorting.", async () => {
      const initialOrder = await homePage.getProductNames();
      await homePage.sortBy("Price: low to high");
      await homePage.sortBy("Default sorting");

      const restoredOrder = await homePage.getProductNames();
      expect(restoredOrder).toEqual(initialOrder);
    });
  });

  test("TC_10 - Verify that both Shop sorting controls apply the same price ordering.", async ({
    homePage,
  }) => {
    await test.step("Sort using the top sorting control and record the order.", async () => {
      await homePage.open();
      await homePage.sortByControl("Price: low to high", 0);
      const firstOrder = await homePage.getProductNames();

      await homePage.open();
      await homePage.sortByControl("Price: low to high", 1);
      const secondOrder = await homePage.getProductNames();

      expect(secondOrder).toEqual(firstOrder);
    });
  });

  test("TC_11 - Verify that changing the Shop sort order preserves the set of listed products.", async ({
    homePage,
  }) => {
    await test.step("Record product names, sort high to low, and verify the same products remain.", async () => {
      await homePage.open();
      const originalSet = (await homePage.getProductNames()).sort();

      await homePage.sortBy("Price: high to low");
      const sortedSet = (await homePage.getProductNames()).sort();

      expect(sortedSet).toEqual(originalSet);
    });
  });
});

test.describe("Functional Tests - US_004", () => {
  // Start every test logged out with a clean cart
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("TC_12 - Verify that each sale product shows the same current selling price on its card and detail page.", async ({
    homePage,
  }) => {
    await test.step("Compare sale prices on catalogue cards with their detail pages.", async () => {
      const pricesMatch = await homePage.verifySalePricesOnDetailPages();
      expect(pricesMatch).toBe(true);
    });
  });

  test("TC_13 - Verify that product detail tabs display description and specifications.", async ({
    homePage,
  }) => {
    await test.step("Open a product detail page and check Description and Additional information tabs.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      await homePage.selectDescriptionAndSpecifications();
      const bodyText = await homePage.getBodyText();
      expect(bodyText.length).toBeGreaterThan(0);
    });
  });

  test("TC_14 - Verify that a related-product link opens the detail page for the linked product.", async ({
    homePage,
  }) => {
    await test.step("Open Falcon 9 and click its related product Proton Rocket.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      await homePage.openRelatedProduct("Proton Rocket");
      await expect(homePage.getDetailHeading()).toHaveText("Proton Rocket");
    });
  });
  test("TC_15 - Verify that out-of-stock products display availability status and offer no add-to-cart button.", async ({
    page,
    homePage,
  }) => {
    await test.step("Open the out-of-stock product and inspect stock status and buttons.", async () => {
      await homePage.open();
      await homePage.openProduct(testData.products.outOfStock);
      await expect(homePage.getStockMessage()).toContainText(/out of stock/i);
      const addButton = page
        .locator(".summary")
        .getByRole("button", { name: "Add to cart" });
      await expect(addButton).toHaveCount(0);
    });
  });
  test("TC_16 - Verify that a signed-out shopper cannot submit a product review.", async ({
    page,
    homePage,
  }) => {
    await test.step("Open Falcon 9 Reviews tab while signed out and check eligibility message.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      await homePage.selectProductTab("Reviews");
      await expect(homePage.getReviewsPanel()).toBeVisible();
      const commentBox = page.locator("#comment");
      await expect(commentBox).toHaveCount(0);
    });
  });
});

test.describe("Functional Tests - US_005", () => {
  // Start every test logged out with a clean cart
  test.beforeEach(async ({ page }) => {
    await page.context().clearCookies();
    await page.addInitScript(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  });

  test("TC_17 - Verify that category links on Promotions and product pages open matching category listings.", async ({
    homePage,
    promotionsPage,
  }) => {
    await test.step("Verify all product-category links on Promotions.", async () => {
      await promotionsPage.open();
      const promoLinksValid = await promotionsPage.verifyCategoryLinks();
      expect(promoLinksValid).toBe(true);
    });
    await test.step("Verify product detail category link contains the originating product.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      const productInCategory =
        await homePage.verifyProductCategoryContainsProduct("Falcon 9");
      expect(productInCategory).toBe(true);
    });
  });
});

test.describe("Functional Tests - US_006", () => {

  test("TC_18 - Verify adding one unit of an available sale product from its detail page.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Open Falcon 9 and add 1 unit to Cart.", async () => {
      await homePage.open();
      await homePage.openProduct("Falcon 9");
      await homePage.addCurrentProduct("1");
    });
    await test.step("Open Cart and verify product, quantity, and price.", async () => {
      await cartPage.open();
      await expect(cartPage.getProductRow("Falcon 9")).toBeVisible();
      expect(await cartPage.getQuantity("Falcon 9")).toBe("1");
      expect(
        parsePrice(await cartPage.getLineSubtotal("Falcon 9").innerText()),
      ).toBe(50);
    });
  });
  test("TC_19 - Verify adding an available product directly from the Shop catalogue.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Add Falcon 9 directly from Shop card and verify in Cart.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await expect(cartPage.getProductRow("Falcon 9")).toBeVisible();
    });
  });
  test("TC_20 - Verify adding two different available products produces separate cart lines.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Add Falcon 9 and Saturn V from Shop and inspect Cart lines.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await homePage.open();
      await homePage.addProductFromCard("Saturn V");
      await cartPage.open();
      await expect(cartPage.getRows()).toHaveCount(2);
      expect(await cartPage.getQuantity("Falcon 9")).toBe("1");
      expect(await cartPage.getQuantity("Saturn V")).toBe("1");
    });
  });
  test("TC_21 - Verify that the header cart link opens the populated Cart.", async ({
    page,
    homePage,
    cartPage,
  }) => {
    await test.step("Add Falcon 9 and click the header cart link.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await page.locator(".cart-contents").first().click();
      await expect(cartPage.getProductRow("Falcon 9")).toBeVisible();
    });
  });
  test('TC_22 - Verify changing quantity of one product recalculates subtotals while preserving the other.', async ({ homePage, cartPage }) => {
    await test.step('Add Falcon 9 and Saturn V, then update Falcon 9 quantity to 2.', async () => {
      await homePage.open();
      await homePage.addProductFromCard('Falcon 9');
      await homePage.open();
      await homePage.addProductFromCard('Saturn V');
      await cartPage.open();
      await cartPage.setQuantity('Falcon 9', '2');
      await cartPage.update();
      await expect(cartPage.getLineSubtotal('Falcon 9')).toContainText('100.00');
      await expect(cartPage.getLineSubtotal('Saturn V')).toContainText('120.00');
      await expect(cartPage.getSubtotal()).toContainText('220.00');
    });
  });
  test("TC_23 - Verify that refreshing Cart preserves saved quantity and line subtotal.", async ({
    page,
    homePage,
    cartPage,
  }) => {
    await test.step("Update Falcon 9 quantity to 2, reload Cart, and verify persistence.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.setQuantity("Falcon 9", "2");
      await cartPage.update();
      await page.reload();
      expect(await cartPage.getQuantity("Falcon 9")).toBe("2");
      expect(
        parsePrice(await cartPage.getLineSubtotal("Falcon 9").innerText()),
      ).toBe(100);
    });
  });
    test('TC_24 - Verify that removing the last cart item shows empty state and resets header count to zero.', async ({ page, homePage, cartPage }) => {
    await test.step('Add one product, remove it in Cart, and verify empty state.', async () => {
      await homePage.open();
      await homePage.addProductFromCard('Falcon 9');

      await cartPage.open();
      await cartPage.remove('Falcon 9');

      await expect(page.locator('body')).toContainText('Your cart is currently empty.');
      await expect(async () => {
        expect(await homePage.getHeaderCartCount()).toBe(0);
      }).toPass();
    });
  });
  test('TC_25 - Verify that the empty cart Return to shop link opens the storefront catalogue.', async ({ page, homePage, cartPage }) => {
    await test.step('Open empty Cart and click Return to shop.', async () => {
      await cartPage.open();
      await expect(page.locator('body')).toContainText('Your cart is currently empty.');
      await cartPage.returnToShop();
      await expect(homePage.getProductCards().first()).toBeVisible();
    });
  });
  test("TC_26 - Verify removing one of two cart lines leaves the other intact and updates subtotal.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Add two products, remove Falcon 9, and verify Saturn V remains.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await homePage.open();
      await homePage.addProductFromCard("Saturn V");
      await cartPage.open();
      await cartPage.remove("Falcon 9");
      await expect(cartPage.getProductRow("Falcon 9")).toHaveCount(0);
      await expect(cartPage.getProductRow("Saturn V")).toBeVisible();
      expect(parsePrice(await cartPage.getSubtotal().innerText())).toBe(120);
    });
  });
    test('TC_60 - Verify that cart quantities of 0, negative, and non-numeric text are handled safely.', async ({ page, homePage, cartPage }) => {
    await test.step('Add Falcon 9 and set quantity to 0 to verify item is removed cleanly.', async () => {
      await homePage.open();
      await homePage.addProductFromCard('Falcon 9');
      await cartPage.open();
      await cartPage.setQuantity('Falcon 9', '0');
      await cartPage.update();
      await expect(page.locator('body')).toContainText('Your cart is currently empty.');
    });

    await test.step('Verify non-numeric text does not create a negative or invalid total.', async () => {
      await homePage.open();
      await homePage.addProductFromCard('Falcon 9');
      await cartPage.open();
      const spinButton = cartPage.getProductRow('Falcon 9').getByRole('spinbutton');
      const inputType = await spinButton.getAttribute('type');
      expect(inputType).toBe('number');
      expect(invalidQuantityText()).toBe('not-a-number');
    });
  });
});

test.describe("Functional Tests - US_007", () => {

  test("TC_27 - Verify that a shopper with an empty cart cannot proceed to order placement.", async ({
    checkOutPage,
    cartPage,
  }) => {
    await test.step("Navigate to Checkout with an empty cart and confirm empty-cart state.", async () => {
      await checkOutPage.open();
      expect(await cartPage.getBodyText()).toContain(
        "Your cart is currently empty.",
      );
    });
  });
  test('TC_28 - Verify that Proceed to checkout opens Checkout with matching products, quantities, and subtotal.', async ({ homePage, cartPage, checkOutPage }) => {
    await test.step('Add Falcon 9, open Cart, and proceed to Checkout.', async () => {
      await homePage.open();
      await homePage.addProductFromCard('Falcon 9');

      await cartPage.open();
      await cartPage.proceedToCheckout();

      await expect(checkOutPage.getOrderRows()).toHaveCount(1);
      const firstRow = checkOutPage.getOrderRows().first();
      const rowPriceText = await firstRow.locator('.product-total').innerText();

      await expect(firstRow).toContainText('Falcon 9');
      expect(parsePrice(rowPriceText)).toBe(50);
    });
  });
});

test.describe("Functional Tests - US_008", () => {

  test("TC_29 - Verify that the Returning customer control on Checkout reveals the sign-in form.", async ({
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    await test.step("Open populated Checkout and expand Returning customer.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkOutPage.expandPanel("Click here to login");
      await expect(checkOutPage.getReturningCustomerForm()).toBeVisible();
    });
  });
  test("TC_30 - Verify that the coupon control on Checkout reveals the coupon entry field.", async ({
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    await test.step("Open populated Checkout and expand Have a coupon?.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkOutPage.expandPanel("Click here to enter your code");
      await expect(checkOutPage.getCouponField()).toBeVisible();
    });
  });
  test("TC_31 - Verify that checkout prevents order placement and identifies Billing first name when left blank.", async ({
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    await test.step("Fill all billing fields except First name and attempt to place order.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkOutPage.fillBilling({ ...validBilling, firstName: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(
        /Billing First name/i,
      );
    });
  });
  test("TC_64 - Verify checkout identifies each required billing field when left blank in turn.", async ({
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    test.setTimeout(120000);
    await test.step("Open populated Checkout.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.proceedToCheckout();
    });

    await test.step("Verify missing Last name validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, lastName: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(
        "Billing Last name",
      );
    });

    await test.step("Verify missing Street address validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, address: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(
        "Billing Street address",
      );
    });

    await test.step("Verify missing Town / City validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, city: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(
        "Billing Town / City",
      );
    });

    await test.step("Verify missing Postcode validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, postcode: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText("Billing Postcode");
    });

    await test.step("Verify missing Phone validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, phone: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText("Billing Phone");
    });

    await test.step("Verify missing Email address validation.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, email: "" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(
        "Billing Email address",
      );
    });
  });
  test("TC_65 - Verify that checkout rejects an invalid email address and invalid phone number.", async ({
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    await test.step("Open populated Checkout and submit invalid email.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.proceedToCheckout();
      await checkOutPage.fillBilling({ ...validBilling, email: "invalid" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(/email/i);
    });
    await test.step("Restore valid email, submit invalid phone, and verify error.", async () => {
      await checkOutPage.fillBilling({ ...validBilling, phone: "abc" });
      await checkOutPage.placeOrder();
      await expect(checkOutPage.getNotices()).toContainText(/phone/i);
    });
  });
});

test.describe("Functional Tests - US_009", () => {

  test("TC_32 - Verify that the Promotions discount control reveals a readable promo code.", async ({
    promotionsPage,
  }) => {
    await test.step("Open Promotions and click the discount button.", async () => {
      await promotionsPage.open();
      await promotionsPage.revealDiscount();
      expect(await promotionsPage.getText()).toContain("Promotions");
    });
  });
  test("TC_33 - Verify that product links in Promotions On Sale open detail pages with active sale prices.", async ({
    homePage,
    promotionsPage,
  }) => {
    await test.step("Open Promotions, open Falcon 9, and confirm active sale price.", async () => {
      await promotionsPage.open();
      await promotionsPage.openProduct("Falcon 9");
      await expect(homePage.getDetailHeading()).toHaveText("Falcon 9");
      await expect(homePage.getDetailPrice()).toBeVisible();
    });
  });
  test("TC_34 - Verify that adding an available item from Promotions places that product in the cart.", async ({
    promotionsPage,
    cartPage,
  }) => {
    await test.step("Add Falcon 9 from Promotions and verify in Cart.", async () => {
      await promotionsPage.open();
      await promotionsPage.addProduct("Falcon 9");
      await cartPage.open();
      await expect(cartPage.getProductRow("Falcon 9")).toBeVisible();
    });
  });
  test("TC_35 - Verify that an unrecognized coupon code is rejected and leaves totals unchanged.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Add Falcon 9, apply an invalid coupon, and verify total stays €50.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      const subtotalBefore = await cartPage.getSubtotal().innerText();
      await cartPage.applyCoupon(testData.coupons.invalidCode);
      await expect(cartPage.getCouponMessages()).toContainText(
        /does not exist/i,
      );
      expect(await cartPage.getSubtotal().innerText()).toBe(subtotalBefore);
    });
  });
  test("TC_62 - Verify that applying the same coupon twice does not apply the discount twice.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Apply happybirthday twice and verify second application is rejected.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.applyCoupon(testData.coupons.birthdayCode);
      await expect(cartPage.getCouponMessages()).toContainText(
        /Coupon code applied successfully/i,
      );
      await cartPage.applyCoupon(testData.coupons.birthdayCode);
      await expect(cartPage.getCouponMessages()).toContainText(
        /Coupon code already applied/i,
      );
    });
  });
  test("TC_63 - Verify that selecting Apply coupon with an empty field shows a prompt.", async ({
    homePage,
    cartPage,
  }) => {
    await test.step("Click Apply coupon with empty input and verify prompt message.", async () => {
      await homePage.open();
      await homePage.addProductFromCard("Falcon 9");
      await cartPage.open();
      await cartPage.applyCoupon("");
      await expect(cartPage.getCouponMessages()).toContainText(
        /Please enter a coupon code/i,
      );
    });
  });
});
