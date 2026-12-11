package tests;

import base.BaseTest;
import listeners.TestListener;
import org.testng.Assert;
import org.testng.annotations.Test;
import pages.AddProductPage;
import pages.DashboardPage;

public class MandatoryFieldsTest extends BaseTest {

    @Test(description = "TC06 - Validate Mandatory Product Fields")
    public void testMandatoryFieldsValidation() {
        TestListener.logTestMetadata(
                "TC06",
                "Verify that submitting Add Product with empty mandatory fields displays validation messages.",
                "User is logged in and navigates to Add Product form.",
                "Validation errors appear for mandatory fields and product creation is prevented."
        );

        DashboardPage dashboard = loginAsDemoAdmin();
        TestListener.logStep("Open Add Product form");
        AddProductPage addProductPage = dashboard.goToAddProductPage();

        TestListener.logStep("Leave mandatory fields empty and click Create Product");
        addProductPage.clickSubmit();

        String nameError = addProductPage.getFieldErrorMessage("error-name");
        String skuError = addProductPage.getFieldErrorMessage("error-sku");
        String categoryError = addProductPage.getFieldErrorMessage("error-category");
        String supplierError = addProductPage.getFieldErrorMessage("error-supplier");
        String priceError = addProductPage.getFieldErrorMessage("error-price");
        String stockError = addProductPage.getFieldErrorMessage("error-stockQuantity");

        TestListener.logAssertion("Verify mandatory validation errors are shown for all required fields");
        Assert.assertEquals(nameError, "Product name is required");
        Assert.assertEquals(skuError, "SKU / Product ID is required");
        Assert.assertEquals(categoryError, "Category is required");
        Assert.assertEquals(supplierError, "Supplier is required");
        Assert.assertEquals(priceError, "Price is required");
        Assert.assertEquals(stockError, "Stock quantity is required");
        Assert.assertTrue(addProductPage.isStillOnAddProductPage(), "Form should stay on Add Product page");

        TestListener.logActualResult("All 6 mandatory field validation errors appeared cleanly and submission was blocked.");
    }
}
