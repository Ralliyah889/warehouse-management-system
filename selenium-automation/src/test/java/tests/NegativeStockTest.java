package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.AddProductPage;
import pages.DashboardPage;
import pages.ProductPage;

public class NegativeStockTest extends BaseTest {

    @Test(description = "TC05 - Validate Negative Stock Quantity")
    public void testRejectNegativeStockQuantity() {
        String uniqueSuffix = String.valueOf(System.currentTimeMillis()).substring(7);
        String productName = "Negative Stock Test Item " + uniqueSuffix;
        String sku = "WMS-TC05-" + uniqueSuffix;

        TestListener.logTestMetadata(
                "TC05",
                "Verify that entering a negative stock quantity displays a validation error and rejects creation.",
                "User is logged in and navigates to Add Product form.",
                "Validation message 'Stock quantity cannot be negative' appears and product is not saved."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        TestListener.logStep("Open Add Product form");
        AddProductPage addProductPage = dashboard.goToAddProductPage();

        TestListener.logStep("Fill product form with negative stock quantity (-10)");
        addProductPage.fillProductDetails(
                productName,
                sku,
                "Hardware",
                "Crown Equipment Corp",
                "120.00",
                "-10",
                "Negative stock validation check"
        );

        TestListener.logStep("Submit the Add Product form");
        addProductPage.clickSubmit();

        String fieldError = addProductPage.getFieldErrorMessage("error-stockQuantity");
        String bannerError = addProductPage.getErrorBannerMessage();

        TestListener.logAssertion("Verify validation error message rejects negative stock");
        Assert.assertTrue(fieldError.toLowerCase().contains("negative"),
                "Expected negative stock field error, got: " + fieldError);
        Assert.assertTrue(bannerError.toLowerCase().contains("negative"),
                "Expected negative stock banner error, got: " + bannerError);
        Assert.assertTrue(addProductPage.isStillOnAddProductPage(), "User should remain on Add Product form");

        TestListener.logStep("Verify invalid product SKU " + sku + " was not saved in inventory");
        ProductPage productPage = dashboard.goToProductsPage();
        productPage.searchProduct(sku);
        Assert.assertFalse(productPage.isProductRowVisibleBySku(sku),
                "Product with negative stock should never be persisted");

        TestListener.logActualResult("Validation rejected negative stock with message: '" + fieldError + "' and product was not created.");
    }
}
