package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import utilities.LoggerUtil;
import utilities.WaitUtil;

import java.util.List;

public class ProductPage {

    private final WebDriver driver;
    private final WaitUtil wait;

    private final By productsHeading = By.cssSelector("[data-testid='products-heading']");
    private final By productsCard = By.cssSelector("[data-testid='products-card']");
    private final By addProductButton = By.id("add-product-btn");
    private final By searchInput = By.id("product-search-input");
    private final By productsTable = By.id("products-table");
    private final By productRows = By.cssSelector("tr[data-testid='product-row']");
    private final By emptyState = By.cssSelector("[data-testid='products-empty-state']");
    private final By deleteConfirmModal = By.id("delete-confirm-modal");
    private final By confirmDeleteButton = By.id("confirm-delete-btn");
    private final By spinner = By.cssSelector(".spinner");

    public ProductPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtil(driver);
    }

    public void waitForPageLoad() {
        wait.waitForUrlContains("/products");
        wait.waitForVisibility(productsHeading);
        wait.waitForInvisibility(spinner);
    }

    public boolean isProductsPageDisplayed() {
        return wait.waitForVisibility(productsHeading).isDisplayed();
    }

    public AddProductPage clickAddProduct() {
        wait.waitForClickable(addProductButton).click();
        LoggerUtil.info("Clicked Add Product button.");
        AddProductPage addPage = new AddProductPage(driver);
        addPage.waitForPageLoad();
        return addPage;
    }

    public void searchProduct(String query) {
        WebElement input = wait.waitForVisibility(searchInput);
        input.click();
        Keys selectAllModifier = System.getProperty("os.name").toLowerCase().contains("mac")
                ? Keys.COMMAND
                : Keys.CONTROL;
        input.sendKeys(Keys.chord(selectAllModifier, "a"));
        input.sendKeys(Keys.BACK_SPACE);
        input.clear();
        input.sendKeys(query);
        wait.waitForAttributeToBe(productsCard, "data-applied-search", query.trim());
        wait.waitForInvisibility(spinner);
        LoggerUtil.info("Filtered inventory using search query: " + query);
    }

    public boolean isProductRowVisibleBySku(String sku) {
        By rowLocator = By.cssSelector("tr[data-sku='" + sku + "']");
        return !driver.findElements(rowLocator).isEmpty()
                && wait.waitForVisibility(rowLocator).isDisplayed();
    }

    public boolean isProductNameDisplayed(String productName) {
        List<WebElement> rows = driver.findElements(productRows);
        return rows.stream().anyMatch(row -> row.getText().contains(productName));
    }

    public int getProductCount() {
        return driver.findElements(productRows).size();
    }

    public int getProductStockQuantity(String sku) {
        By stockCell = By.cssSelector("tr[data-sku='" + sku + "'] [data-testid='product-stock']");
        String stockText = wait.waitForVisibility(stockCell).getText().trim();
        return Integer.parseInt(stockText);
    }

    public EditProductPage clickEditForProduct(String sku) {
        By editBtn = By.cssSelector("tr[data-sku='" + sku + "'] [data-testid='edit-product-btn']");
        wait.waitForClickable(editBtn).click();
        LoggerUtil.info("Clicked Edit button for SKU: " + sku);
        EditProductPage editPage = new EditProductPage(driver);
        editPage.waitForPageLoad();
        return editPage;
    }

    public void clickDeleteForProduct(String sku) {
        By deleteBtn = By.cssSelector("tr[data-sku='" + sku + "'] [data-testid='delete-product-btn']");
        wait.waitForClickable(deleteBtn).click();
        wait.waitForVisibility(deleteConfirmModal);
        LoggerUtil.info("Opened delete confirmation dialog for SKU: " + sku);
    }

    public void confirmDelete() {
        wait.waitForClickable(confirmDeleteButton).click();
        wait.waitForInvisibility(deleteConfirmModal);
        wait.waitForInvisibility(spinner);
        LoggerUtil.info("Confirmed product deletion.");
    }

    public boolean waitUntilProductRemoved(String sku) {
        By rowLocator = By.cssSelector("tr[data-sku='" + sku + "']");
        return wait.waitForPresenceCountZero(rowLocator);
    }

    public boolean isEmptyStateDisplayed() {
        return !driver.findElements(emptyState).isEmpty()
                && wait.waitForVisibility(emptyState).isDisplayed();
    }

    public boolean isProductsTableVisible() {
        return !driver.findElements(productsTable).isEmpty();
    }
}
