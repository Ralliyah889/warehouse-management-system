package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.AddProductPage;
import pages.DashboardPage;
import pages.ProductPage;

public class AddProductTest extends BaseTest {

    @Test(description = "TC01 - Add a New Product")
    public void testAddNewProduct() {
        String uniqueSuffix = String.valueOf(System.currentTimeMillis()).substring(7);
        String productName = "Automated Thermal Scanner " + uniqueSuffix;
        String sku = "WMS-TC01-" + uniqueSuffix;

        TestListener.logTestMetadata(
                "TC01",
                "Verify that a user can add a new product with valid details and view it in inventory.",
                "User is logged in as Warehouse Admin and WMS backend + MongoDB are running.",
                "New product is saved and appears in the inventory table with matching SKU and stock."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        TestListener.logStep("Open the Products / Inventory management page from sidebar");
        ProductPage productPage = dashboard.goToProductsPage();
        Assert.assertTrue(productPage.isProductsPageDisplayed(), "Products page should be displayed");

        TestListener.logStep("Click Add Product button");
        AddProductPage addProductPage = productPage.clickAddProduct();

        TestListener.logStep("Enter valid product details for SKU: " + sku);
        addProductPage.fillProductDetails(
                productName,
                sku,
                "Electronics",
                "Honeywell Scanning Co.",
                "325.50",
                "25",
                "Automated Selenium test product"
        );

        TestListener.logStep("Submit the Add Product form");
        productPage = addProductPage.submitExpectingSuccess();

        TestListener.logStep("Search inventory for newly created SKU: " + sku);
        productPage.searchProduct(sku);

        boolean found = productPage.isProductRowVisibleBySku(sku);
        TestListener.logAssertion("Verify product row is visible in inventory table for SKU " + sku);
        Assert.assertTrue(found, "Newly added product with SKU " + sku + " should appear in inventory");
        Assert.assertTrue(productPage.isProductNameDisplayed(productName), "Product name should match");
        Assert.assertEquals(productPage.getProductStockQuantity(sku), 25, "Stock quantity should be 25");

        TestListener.logActualResult("Product '" + productName + "' (" + sku + ") was created and verified in inventory.");

        // Clean up temporary test product so repeated suite runs remain tidy
        productPage.clickDeleteForProduct(sku);
        productPage.confirmDelete();
    }
}
