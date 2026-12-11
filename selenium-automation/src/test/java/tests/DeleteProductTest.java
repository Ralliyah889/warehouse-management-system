package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.AddProductPage;
import pages.DashboardPage;
import pages.ProductPage;

public class DeleteProductTest extends BaseTest {

    @Test(description = "TC04 - Delete a Product")
    public void testDeleteExistingProduct() {
        String uniqueSuffix = String.valueOf(System.currentTimeMillis()).substring(7);
        String productName = "Disposable Safety Helmet " + uniqueSuffix;
        String sku = "WMS-TC04-" + uniqueSuffix;

        TestListener.logTestMetadata(
                "TC04",
                "Verify that an existing product can be deleted from inventory with confirmation.",
                "User is logged in and disposable test product exists in inventory.",
                "Product is permanently removed and no longer appears when searched."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        ProductPage productPage = dashboard.goToProductsPage();

        TestListener.logStep("Create test product to delete with SKU: " + sku);
        AddProductPage addProductPage = productPage.clickAddProduct();
        addProductPage.fillProductDetails(
                productName,
                sku,
                "Safety Gear",
                "3M Industrial Safety",
                "29.99",
                "12",
                "Product created for TC04 deletion test"
        );
        productPage = addProductPage.submitExpectingSuccess();

        TestListener.logStep("Search for product SKU: " + sku);
        productPage.searchProduct(sku);
        Assert.assertTrue(productPage.isProductRowVisibleBySku(sku), "Test product should be present before deletion");

        TestListener.logStep("Click Delete action and confirm deletion in dialog");
        productPage.clickDeleteForProduct(sku);
        productPage.confirmDelete();

        TestListener.logAssertion("Verify product row is removed from inventory");
        Assert.assertTrue(productPage.waitUntilProductRemoved(sku), "Deleted product should disappear from table");
        Assert.assertTrue(productPage.isEmptyStateDisplayed(), "Empty state should show when searching deleted SKU");

        TestListener.logActualResult("Product '" + productName + "' (" + sku + ") was deleted and removed from inventory.");
    }
}
