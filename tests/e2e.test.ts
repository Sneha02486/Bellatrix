import { test, expect } from "../fixtures/customFixtures";
import testData from "../testData/bellatrixTestData.json";
import { parsePrice } from "../utils/utilsHelper";

test.describe("E2E", () => {
  test("E2E_02 - Verify the complete product-detail, category, Cart, and Checkout journey for an available product.", async ({
    page,
    homePage,
    cartPage,
    checkOutPage,
  }) => {
    const productName = "Falcon 9";

    await test.step("Open Shop and open the Falcon 9 product card.", async () => {
      await homePage.open();
      await homePage.openProduct(productName);
      await expect(
        homePage.getDetailHeading(),
        "Product heading should match Falcon 9",
      ).toHaveText(productName);
      await expect(
        homePage.getDetailPrice(),
        "Product detail price should be visible",
      ).toBeVisible();
    });

    await test.step("Open the related category link and verify Falcon 9 is listed, then return to the product page.", async () => {
      const isListedInCategory =
        await homePage.verifyProductCategoryContainsProduct(productName);
      expect(
        isListedInCategory,
        "Falcon 9 should appear in its category listing",
      ).toBe(true);
      await homePage.openProduct(productName);
    });

    await test.step("Add one Falcon 9 to Cart.", async () => {
      await homePage.addCurrentProduct("1");
      await expect(
        page.locator(".woocommerce-message"),
        "Confirmation banner should appear after adding product",
      ).toBeVisible();
    });

    await test.step("Open Cart from the header.", async () => {
      await cartPage.open();
      await expect(
        cartPage.getProductRow(productName),
        "Falcon 9 row should be visible in Cart",
      ).toBeVisible();
      expect(
        await cartPage.getQuantity(productName),
        "Cart quantity for Falcon 9 should be 1",
      ).toBe("1");
    });

    await test.step("Proceed from Cart to Checkout.", async () => {
      const cartSubtotalText = await cartPage.getSubtotal().innerText();
      await cartPage.proceedToCheckout();
      await expect(checkOutPage.getOrderRows(), "Checkout summary should have 1 product row").toHaveCount(1);
      const firstRow = checkOutPage.getOrderRows().first();
      const rowText = await firstRow.innerText();
      const rowPriceText = await firstRow.locator(".product-total").innerText();
      expect(rowText, "Checkout summary should contain Falcon 9").toContain(productName);
      await expect(firstRow.locator(".product-quantity"), "Checkout summary should show quantity 1").toContainText("1");
      expect(parsePrice(rowPriceText), "Checkout line total should match Cart subtotal").toBe(parsePrice(cartSubtotalText));
    });
  });

  test("E2E_03 - Verify the complete multi-product Cart journey, including quantity update, refresh persistence, removal, empty Cart, and return to Shop.", async ({
    page,
    homePage,
    cartPage,
  }) => {
    const firstProduct = "Falcon 9";
    const secondProduct = "Saturn V";

    await test.step("Open Shop and add Falcon 9 and Saturn V to Cart.", async () => {
      await homePage.open();
      await homePage.addProductFromCard(firstProduct);
      await expect(
        page
          .locator(`a.added_to_cart[data-product_sku], .added_to_cart`)
          .first(),
        "View cart link should appear after adding Falcon 9",
      ).toBeVisible();

      await homePage.addProductFromCard(secondProduct);
      await expect(
        page.locator(`.added_to_cart`).nth(1),
        "View cart link should appear after adding Saturn V",
      ).toBeVisible();

      await cartPage.open();
      await expect(
        cartPage.getProductRow(firstProduct),
        "Falcon 9 should be in Cart",
      ).toBeVisible();
      await expect(
        cartPage.getProductRow(secondProduct),
        "Saturn V should be in Cart",
      ).toBeVisible();
    });

      await test.step("Open Cart and change Falcon 9 quantity to 2, then update Cart.", async () => {
      await cartPage.open();
      await cartPage.setQuantity(firstProduct, "2");
      await cartPage.update();

      // Wait for WooCommerce AJAX to finish updating the cart subtotal to 220.00€
      await expect(cartPage.getSubtotal(), "Cart subtotal should update to 220.00€").toContainText("220.00");
      expect(await cartPage.getQuantity(firstProduct), "Falcon 9 quantity should update to 2").toBe("2");
      expect(await cartPage.getQuantity(secondProduct), "Saturn V quantity should stay 1").toBe("1");
    });

    await test.step("Refresh the Cart page.", async () => {
      const subtotalBeforeRefresh = await cartPage.getSubtotal().innerText();
      await page.reload();

      expect(
        await cartPage.getQuantity(firstProduct),
        "Falcon 9 quantity should stay 2 after refresh",
      ).toBe("2");
      expect(
        await cartPage.getQuantity(secondProduct),
        "Saturn V quantity should stay 1 after refresh",
      ).toBe("1");
      expect(
        await cartPage.getSubtotal().innerText(),
        "Cart subtotal should remain unchanged after refresh",
      ).toBe(subtotalBeforeRefresh);
    });

    await test.step("Remove Falcon 9.", async () => {
      await cartPage.remove(firstProduct);
      await expect(
        cartPage.getProductRow(firstProduct),
        "Falcon 9 should be removed from Cart",
      ).toHaveCount(0);
      await expect(
        cartPage.getProductRow(secondProduct),
        "Saturn V should still remain in Cart",
      ).toBeVisible();
    });

      await test.step("Remove Saturn V.", async () => {
      await cartPage.remove(secondProduct);
      await expect(page.locator("body"), "Cart should display the empty cart message").toContainText(
        "Your cart is currently empty.",
      );
      await expect(async () => {
        expect(await homePage.getHeaderCartCount(), "Header cart count should be 0 when cart is empty").toBe(0);
      }).toPass();
    });

    await test.step("Select Return to shop.", async () => {
      await cartPage.returnToShop();
      await expect(
        homePage.getProductCards().first(),
        "Shop product cards should be visible after returning to shop",
      ).toBeVisible();
    });
  });

  test("E2E_06 - Verify the complete My Account journey from signed-out validation through authenticated dashboard and account navigation.", async ({
    myAccountPage,
    ordersPage,
    downloadsPage,
    addressPage,
    accountDetailsPage,
  }) => {
    const invalidUsername = testData.search.noMatch; // 'QA-NoMatch-72941'
    const invalidPassword = "WrongPassword123!";

    await test.step("Open My Account.", async () => {
      await myAccountPage.open();
      await expect(
        myAccountPage.getUsername(),
        "Username input should be visible",
      ).toBeVisible();
      await expect(
        myAccountPage.getPassword(),
        "Password input should be visible",
      ).toBeVisible();
    });

    await test.step("Submit a username with a blank password.", async () => {
      await myAccountPage.getUsername().fill(invalidUsername);
      await myAccountPage.submitLogin();
      await expect(
        myAccountPage.getNotices(),
        "Error notice should appear for blank password",
      ).toBeVisible();
    });

    await test.step("Submit a password with a blank username or email.", async () => {
      await myAccountPage.getUsername().fill("");
      await myAccountPage.getPassword().fill(invalidPassword);
      await myAccountPage.submitLogin();
      await expect(
        myAccountPage.getNotices(),
        "Error notice should appear for blank username",
      ).toBeVisible();
    });

    await test.step("Open Lost your password?, verify the recovery page, and return to My Account.", async () => {
      await myAccountPage.openPasswordRecovery();
      await myAccountPage.open();
      await expect(
        myAccountPage.getUsername(),
        "Login form should be visible after returning to My Account",
      ).toBeVisible();
    });

    await test.step("Enter valid registered-user credentials and select Log in.", async () => {
      const username = process.env.QA_USERNAME ?? "";
      const password = process.env.QA_PASSWORD ?? "";
      if (!username || !password) {
        throw new Error(
          "Set QA_USERNAME and QA_PASSWORD in env/.env.qa to run E2E_06.",
        );
      }
      await myAccountPage.login(username, password);
      await expect(myAccountPage.getLogoutLink(), "Log out link should appear after successful login").toBeVisible();
    });

    await test.step("Open Orders and view an order.", async () => {
      await ordersPage.open();
      await expect(
        ordersPage.getContent(),
        "Orders content panel should be visible",
      ).toBeVisible();
    });

    await test.step("Open Downloads.", async () => {
      await downloadsPage.open();
      await expect(
        downloadsPage.getContent(),
        "Downloads content panel should be visible",
      ).toBeVisible();
    });

    await test.step("Open Addresses.", async () => {
      await addressPage.open();
      await expect(
        addressPage.getContent(),
        "Addresses content panel should be visible",
      ).toBeVisible();
    });

    await test.step("Open Account details without changing any values.", async () => {
      await accountDetailsPage.open();
      await expect(
        accountDetailsPage.firstNameInput,
        "First name input field should be visible",
      ).toBeVisible();
      await expect(
        myAccountPage.getLogoutLink(),
        "Log out link should be visible",
      ).toBeVisible();
    });
  });
});
