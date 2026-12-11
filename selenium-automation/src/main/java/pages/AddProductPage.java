package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.Select;
import utilities.LoggerUtil;
import utilities.WaitUtil;

public class AddProductPage {

    private final WebDriver driver;
    private final WaitUtil wait;

    private final By heading = By.cssSelector("[data-testid='add-product-heading']");
    private final By nameInput = By.id("product-name");
    private final By skuInput = By.id("product-sku");
    private final By categorySelect = By.id("product-category");
    private final By supplierInput = By.id("product-supplier");
    private final By priceInput = By.id("product-price");
    private final By stockInput = By.id("product-stock");
    private final By thresholdInput = By.id("product-threshold");
    private final By locationInput = By.id("product-location");
    private final By descriptionInput = By.id("product-description");
    private final By submitButton = By.id("submit-product-btn");
    private final By formErrorBanner = By.id("form-error-banner");

    public AddProductPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtil(driver);
    }

    public void waitForPageLoad() {
        wait.waitForUrlContains("/products/add");
        wait.waitForVisibility(heading);
    }

    public void enterProductName(String name) {
        var el = wait.waitForVisibility(nameInput);
        el.clear();
        el.sendKeys(name);
    }

    public void enterSku(String sku) {
        var el = wait.waitForVisibility(skuInput);
        el.clear();
        el.sendKeys(sku);
    }

    public void selectCategory(String category) {
        var el = wait.waitForVisibility(categorySelect);
        new Select(el).selectByVisibleText(category);
    }

    public void enterSupplier(String supplier) {
        var el = wait.waitForVisibility(supplierInput);
        el.clear();
        el.sendKeys(supplier);
    }

    public void enterPrice(String price) {
        var el = wait.waitForVisibility(priceInput);
        el.clear();
        el.sendKeys(price);
    }

    public void enterStockQuantity(String stock) {
        var el = wait.waitForVisibility(stockInput);
        el.clear();
        el.sendKeys(stock);
    }

    public void enterLowStockThreshold(String threshold) {
        var el = wait.waitForVisibility(thresholdInput);
        el.clear();
        el.sendKeys(threshold);
    }

    public void enterLocation(String location) {
        var el = wait.waitForVisibility(locationInput);
        el.clear();
        el.sendKeys(location);
    }

    public void enterDescription(String description) {
        var el = wait.waitForVisibility(descriptionInput);
        el.clear();
        el.sendKeys(description);
    }

    public void fillProductDetails(
            String name,
            String sku,
            String category,
            String supplier,
            String price,
            String stockQuantity,
            String description
    ) {
        enterProductName(name);
        enterSku(sku);
        selectCategory(category);
        enterSupplier(supplier);
        enterPrice(price);
        enterStockQuantity(stockQuantity);
        if (description != null && !description.isEmpty()) {
            enterDescription(description);
        }
        LoggerUtil.info("Filled Add Product form for SKU: " + sku);
    }

    public void clickSubmit() {
        wait.waitForClickable(submitButton).click();
    }

    public ProductPage submitExpectingSuccess() {
        clickSubmit();
        ProductPage productPage = new ProductPage(driver);
        productPage.waitForPageLoad();
        return productPage;
    }

    public String getErrorBannerMessage() {
        return wait.waitForVisibility(formErrorBanner).getText();
    }

    public String getFieldErrorMessage(String fieldTestId) {
        By locator = By.cssSelector("[data-testid='" + fieldTestId + "']");
        return wait.waitForVisibility(locator).getText();
    }

    public boolean isStillOnAddProductPage() {
        return driver.getCurrentUrl().contains("/products/add");
    }
}
