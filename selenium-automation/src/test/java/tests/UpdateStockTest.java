package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.AddProductPage;
import pages.DashboardPage;
import pages.EditProductPage;
import pages.ProductPage;

public class UpdateStockTest extends BaseTest {

    @Test(description = "TC03 - Update Product Stock Quantity")
    public void testUpdateProductStockQuantity() {
        String uniqueSuffix = String.valueOf(System.currentTimeMillis()).substring(7);
        String productName = "Stock Update Pallet Wrap " + uniqueSuffix;
        String sku = "WMS-TC03-" + uniqueSuffix;

        TestListener.logTestMetadata(
                "TC03",
                "Verify that an existing product's stock quantity can be edited and persisted.",
                "User is logged in and target test product exists in inventory with stock 15.",
                "Updated stock quantity (48) is saved and displayed in the inventory table."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        ProductPage productPage = dashboard.goToProductsPage();

        TestListener.logStep("Create test product with initial stock 15 for SKU: " + sku);
        AddProductPage addProductPage = productPage.clickAddProduct();
        addProductPage.fillProductDetails(
                productName,
                sku,
                "Packaging",
                "Uline Packaging Supply",
                "55.00",
                "15",
                "Product created for TC03 stock update test"
        );
        productPage = addProductPage.submitExpectingSuccess();

        TestListener.logStep("Search for existing product SKU: " + sku);
        productPage.searchProduct(sku);
        Assert.assertEquals(productPage.getProductStockQuantity(sku), 15, "Initial stock should be 15");

        TestListener.logStep("Click Edit button for product SKU: " + sku);
        EditProductPage editPage = productPage.clickEditForProduct(sku);
        Assert.assertNotNull(editPage, "EditProductPage should open");

        TestListener.logStep("Change stock quantity from 15 to 48 and save changes");
        editPage.updateStockQuantity("48");
        productPage = editPage.saveExpectingSuccess();

        TestListener.logStep("Search again for SKU " + sku + " to verify updated stock");
        productPage.searchProduct(sku);
        int updatedStock = productPage.getProductStockQuantity(sku);

        TestListener.logAssertion("Verify updated stock quantity equals 48");
        Assert.assertEquals(updatedStock, 48, "Updated stock quantity should be 48");

        TestListener.logActualResult("Stock quantity for " + sku + " successfully updated from 15 to " + updatedStock + ".");

        // Clean up temporary test product
        productPage.clickDeleteForProduct(sku);
        productPage.confirmDelete();
    }
}
