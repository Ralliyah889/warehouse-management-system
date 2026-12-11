package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.DashboardPage;
import pages.ProductPage;

public class SearchProductTest extends BaseTest {

    @Test(description = "TC02 - Search for a Product")
    public void testSearchExistingProduct() {
        String targetSku = "WMS-EL-1001";
        String targetName = "Industrial Barcode Scanner Pro";

        TestListener.logTestMetadata(
                "TC02",
                "Verify that searching inventory by existing product name or SKU displays the matching product.",
                "User is logged in and seeded inventory contains SKU WMS-EL-1001.",
                "Inventory table filters to show Industrial Barcode Scanner Pro (WMS-EL-1001)."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        TestListener.logStep("Navigate to Products / Inventory page");
        ProductPage productPage = dashboard.goToProductsPage();

        TestListener.logStep("Search using existing SKU: " + targetSku);
        productPage.searchProduct(targetSku);

        TestListener.logAssertion("Verify matching product appears for SKU search");
        Assert.assertTrue(productPage.isProductRowVisibleBySku(targetSku), "Matching product row should appear");
        Assert.assertTrue(productPage.isProductNameDisplayed(targetName), "Matching product name should appear");

        TestListener.logStep("Search using existing product name: " + targetName);
        productPage.searchProduct(targetName);

        TestListener.logAssertion("Verify matching product appears for product name search");
        Assert.assertEquals(productPage.getProductCount(), 1, "Exact product name search should return 1 matching row");
        Assert.assertTrue(productPage.isProductRowVisibleBySku(targetSku), "Row SKU should match WMS-EL-1001");

        TestListener.logActualResult("Search accurately filtered and displayed '" + targetName + "' (" + targetSku + ").");
    }
}
