package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import utilities.LoggerUtil;
import utilities.WaitUtil;

public class EditProductPage {

    private final WebDriver driver;
    private final WaitUtil wait;

    private final By heading = By.cssSelector("[data-testid='edit-product-heading']");
    private final By stockInput = By.id("product-stock");
    private final By priceInput = By.id("product-price");
    private final By saveButton = By.id("save-product-btn");
    private final By formErrorBanner = By.id("form-error-banner");
    private final By stockError = By.cssSelector("[data-testid='error-stockQuantity']");
    private final By spinner = By.cssSelector(".spinner");

    public EditProductPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtil(driver);
    }

    public void waitForPageLoad() {
        wait.waitForUrlContains("/products/edit/");
        wait.waitForInvisibility(spinner);
        wait.waitForVisibility(heading);
        wait.waitForVisibility(stockInput);
    }

    public void updateStockQuantity(String newStock) {
        WebElement el = wait.waitForVisibility(stockInput);
        el.click();
        Keys selectAllModifier = System.getProperty("os.name").toLowerCase().contains("mac")
                ? Keys.COMMAND
                : Keys.CONTROL;
        el.sendKeys(Keys.chord(selectAllModifier, "a"));
        el.sendKeys(Keys.BACK_SPACE);
        el.clear();
        el.sendKeys(newStock);
        LoggerUtil.info("Updated stock input value to: " + newStock);
    }

    public void clickSave() {
        wait.waitForClickable(saveButton).click();
    }

    public ProductPage saveExpectingSuccess() {
        clickSave();
        ProductPage productPage = new ProductPage(driver);
        productPage.waitForPageLoad();
        return productPage;
    }

    public String getErrorBannerMessage() {
        return wait.waitForVisibility(formErrorBanner).getText();
    }

    public String getStockErrorMessage() {
        return wait.waitForVisibility(stockError).getText();
    }
}
