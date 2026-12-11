package pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import utilities.LoggerUtil;
import utilities.WaitUtil;

public class LoginPage {

    private final WebDriver driver;
    private final WaitUtil wait;

    private final By loginHeading = By.cssSelector("[data-testid='login-heading']");
    private final By emailInput = By.id("login-email");
    private final By passwordInput = By.id("login-password");
    private final By loginButton = By.id("login-submit-btn");
    private final By errorBanner = By.id("login-error");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WaitUtil(driver);
    }

    public boolean isLoginPageDisplayed() {
        return wait.waitForVisibility(loginHeading).isDisplayed();
    }

    public void enterEmail(String email) {
        var el = wait.waitForVisibility(emailInput);
        el.clear();
        el.sendKeys(email);
    }

    public void enterPassword(String password) {
        var el = wait.waitForVisibility(passwordInput);
        el.clear();
        el.sendKeys(password);
    }

    public void clickLogin() {
        wait.waitForClickable(loginButton).click();
    }

    public DashboardPage loginAs(String email, String password) {
        isLoginPageDisplayed();
        enterEmail(email);
        enterPassword(password);
        clickLogin();
        LoggerUtil.info("Submitted login credentials for: " + email);
        DashboardPage dashboard = new DashboardPage(driver);
        dashboard.waitForDashboardLoad();
        return dashboard;
    }

    public String getErrorMessage() {
        return wait.waitForVisibility(errorBanner).getText();
    }
}
