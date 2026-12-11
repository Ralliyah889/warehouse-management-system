package base;

import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.Dimension;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import pages.DashboardPage;
import pages.LoginPage;
import utilities.ConfigReader;
import utilities.LoggerUtil;

public class BaseTest {

    protected WebDriver driver;

    public WebDriver getDriver() {
        return driver;
    }

    @BeforeMethod(alwaysRun = true)
    public void setUp() {
        LoggerUtil.info("Initializing Chrome WebDriver via WebDriverManager...");
        WebDriverManager.chromedriver().setup();

        ChromeOptions options = new ChromeOptions();
        if (ConfigReader.isHeadless()) {
            options.addArguments("--headless=new");
        }
        options.addArguments("--window-size=1440,900");
        options.addArguments("--no-sandbox");
        options.addArguments("--disable-dev-shm-usage");
        options.addArguments("--remote-allow-origins=*");

        driver = new ChromeDriver(options);
        if (ConfigReader.isHeadless()) {
            driver.manage().window().setSize(new Dimension(1440, 900));
        } else {
            driver.manage().window().maximize();
        }
        LoggerUtil.info("Browser launched successfully (headless=" + ConfigReader.isHeadless() + ")");

        String appUrl = ConfigReader.getAppUrl();
        driver.get(appUrl);
        LoggerUtil.info("Navigated to application URL: " + appUrl);
    }

    protected DashboardPage loginAsDemoAdmin() {
        LoginPage loginPage = new LoginPage(driver);
        LoggerUtil.step("Logging in with seeded admin credentials: " + ConfigReader.getDemoEmail());
        return loginPage.loginAs(ConfigReader.getDemoEmail(), ConfigReader.getDemoPassword());
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown() {
        if (driver != null) {
            driver.quit();
            LoggerUtil.info("Browser closed.");
        }
    }
}
