package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import utilities.LoggerUtil;
import utilities.WaitUtil;

public class DashboardPage {

    private final WebDriver driver;
    private final WaitUtil wait;

    private final By dashboardHeading = By.cssSelector("[data-testid='dashboard-heading']");
    private final By mobileMenuButton = By.cssSelector("[aria-label='Open navigation']");
    private final By productsNavLink = By.cssSelector("[data-testid='nav-products']");
    private final By addProductNavLink = By.cssSelector("[data-testid='nav-add-product']");
    private final By totalProductsCard = By.cssSelector("[data-testid='kpi-total-products']");

    public DashboardPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtil(driver);
    }

    private void ensureSidebarVisible() {
        var menuButtons = driver.findElements(mobileMenuButton);
        if (!menuButtons.isEmpty() && menuButtons.get(0).isDisplayed()) {
            menuButtons.get(0).click();
        }
    }

    public void waitForDashboardLoad() {
        wait.waitForUrlContains("/dashboard");
        wait.waitForVisibility(dashboardHeading);
        wait.waitForVisibility(totalProductsCard);
        LoggerUtil.info("Navigated to Dashboard page.");
    }

    public boolean isDashboardDisplayed() {
        return wait.waitForVisibility(dashboardHeading).isDisplayed();
    }

    public ProductPage goToProductsPage() {
        ensureSidebarVisible();
        wait.waitForClickable(productsNavLink).click();
        LoggerUtil.info("Navigating to Products / Inventory page.");
        ProductPage productPage = new ProductPage(driver);
        productPage.waitForPageLoad();
        return productPage;
    }

    public AddProductPage goToAddProductPage() {
        ensureSidebarVisible();
        wait.waitForClickable(addProductNavLink).click();
        LoggerUtil.info("Navigating to Add Product page.");
        AddProductPage addProductPage = new AddProductPage(driver);
        addProductPage.waitForPageLoad();
        return addProductPage;
    }
}
