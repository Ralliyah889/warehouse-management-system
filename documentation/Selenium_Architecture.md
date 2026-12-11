# Selenium Page Object Model (POM) Architecture
## `selenium-automation/` Framework Guide

---

## 1. Architectural Design Principles
The Selenium automation suite follows strict **Page Object Model (POM)** separation of concerns:
1. **Base Layer (`src/main/java/base/BaseTest.java`):** Manages Chrome WebDriver lifecycle via **WebDriverManager**, configures headless/headed options, sets desktop dimensions (`1440x900`) for responsive layout consistency, navigates to `app.url`, provides shared `loginAsDemoAdmin()`, and ensures clean teardown via `@AfterMethod(alwaysRun = true)`.
2. **Page Objects (`src/main/java/pages/`):** Encapsulate all `By` locators (`private final`) and domain-level actions (`LoginPage`, `DashboardPage`, `ProductPage`, `AddProductPage`, `EditProductPage`). Test scripts never touch raw `By` locators directly.
3. **Utilities Layer (`src/main/java/utilities/`):**
   - `ConfigReader.java` — Reads `config.properties` with `-D` JVM property overrides for CI/CD.
   - `WaitUtil.java` — Centralizes explicit `WebDriverWait` conditions (zero `Thread.sleep()`).
   - `ScreenshotUtil.java` — Saves timestamped PNG screenshots on test failure under `screenshots/`.
   - `LoggerUtil.java` — Wraps Apache **Log4j2** (`src/main/resources/log4j2.xml`) to emit structured logs to console and `logs/wms-automation.log`.
4. **Test & Listener Layer (`src/test/java/`):**
   - `tests/` — Independent, repeatable TestNG tests (`AddProductTest`, `SearchProductTest`, `UpdateStockTest`, `DeleteProductTest`, `NegativeStockTest`, `MandatoryFieldsTest`).
   - `listeners/TestListener.java` — Implements `ITestListener` to initialize **ExtentReports 5**, log test case metadata tables (TC ID, Preconditions, Steps, Expected/Actual results), attach failure screenshots, and flush HTML reports into `reports/`.

---

## 2. Synchronizing Debounced React UI Without `Thread.sleep()`
To eliminate timing flakiness on `ProductsPage` search filtering (`180ms` debounce), the React container exposes `data-applied-search={appliedSearch}`. `ProductPage.searchProduct(query)` uses `WaitUtil.waitForAttributeToBe(productsCard, "data-applied-search", query.trim())` alongside spinner invisibility waits—guaranteeing deterministic synchronization with zero hardcoded delays.

---

## 3. Running the Selenium Suite
Ensure backend (`:5001`) and frontend (`:3000`) are running, then execute:

```bash
cd selenium-automation
mvn clean test
```

### Optional Overrides
- **Run in visible Chrome browser (for college viva demo):**
  ```bash
  mvn test -Dheadless=false
  ```
- **Target custom URL:**
  ```bash
  mvn test -Dapp.url=http://localhost:3000
  ```

### Generated Outputs
- **Extent HTML Report:** `selenium-automation/reports/WMS_ExtentReport_<timestamp>.html`
- **Log4j2 Log File:** `selenium-automation/logs/wms-automation.log`
- **Failure Screenshots:** `selenium-automation/screenshots/<testMethod>_<timestamp>.png` (created automatically if any test fails)
