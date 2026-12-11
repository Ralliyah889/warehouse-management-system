# Defect Report
## Warehouse Management System (ApexWMS)

> **Important Note:** All six automated Selenium tests (`TC01`–`TC06`) and the Cypress login test (`TC07`) passed on the final verified build (`0` open production failures). The sample defect entries below are **clearly marked illustrative examples** demonstrating standard QA defect documentation format for examination and viva review. Hypothetical defects are **not** claimed as unfixed bugs in the live system.

---

## Illustrative Sample Defect Entries

| Field | Defect Entry 1 *(Illustrative Example)* | Defect Entry 2 *(Illustrative Example)* | Defect Entry 3 *(Illustrative Example)* |
|---|---|---|---|
| **Defect ID** | `DEF-SAMPLE-001` *(Illustrative)* | `DEF-SAMPLE-002` *(Illustrative)* | `DEF-SAMPLE-003` *(Illustrative)* |
| **Defect Title** | Negative stock value accepted via direct Stock Adjustment API if integer guard bypassed | Search debounce race condition causes stale product rows during rapid automated typing | Responsive sidebar hidden off-screen in headless 800×600 browser viewport |
| **Description** | During early API boundary design review, an illustrative negative-delta payload (`adjustment: -500` on an item with `stockQuantity: 10`) could push stock below zero if `targetStock < 0` check was omitted on `PATCH /api/products/:id/stock`. | In React client search (`ProductsPage`), a 180ms debounce delay caused UI tests typing a SKU to read stale unfiltered rows before the filtered API response finished rendering. | Headless Chrome defaulted to an 800×600 viewport when `.maximize()` was invoked on macOS, collapsing the sidebar into the `<900px` mobile drawer and blocking direct sidebar link clicks. |
| **Steps to Reproduce** | 1. Authenticate via `POST /api/auth/login`.<br>2. Send `PATCH /api/products/:id/stock` with `{"mode":"adjust","adjustment":-500}`.<br>3. Observe resulting stock value. | 1. Open `/products`.<br>2. Type `WMS-EL-1001` into `#product-search-input`.<br>3. Immediately query `tbody tr` count before debounce completes. | 1. Launch headless ChromeDriver.<br>2. Call `driver.manage().window().maximize()`.<br>3. Attempt to click `[data-testid='nav-products']`. |
| **Expected Result** | API returns HTTP `400 Bad Request` with `"Stock quantity cannot be negative."` | Search input waits deterministically until filtered data finishes rendering. | Desktop sidebar stays visible or mobile drawer toggles automatically before navigation. |
| **Actual Result** | *(Illustrative)* Server accepted negative result `-490` without rejecting request. | *(Illustrative)* Assertion checked initial 14-row list before search filter resolved. | *(Observed during initial headless Selenium setup and fixed)* `TimeoutException` waiting for `[data-testid='nav-products']` to be clickable. |
| **Severity** | High | Medium | Medium |
| **Priority** | P1 (Critical Business Rule) | P2 | P2 |
| **Environment** | Node.js v22, Express 4.21, MongoDB 8.0 (`http://localhost:5001`) | React 18 + Vite (`http://localhost:3000`), Chrome 158 | macOS 15.8.1, ChromeDriver 158 (Headless) |
| **Status** | Closed / Verified Mitigated (`productController.js` enforces `targetStock < 0`) | Closed / Verified Mitigated (`data-applied-search` attribute + `WaitUtil.waitForAttributeToBe`) | Resolved & Verified (`BaseTest.java` sets `Dimension(1440, 900)` + `DashboardPage.ensureSidebarVisible()`) |
| **Screenshot / Evidence** | Verified via API check (`400 Stock quantity cannot be negative`) and `NegativeStockTest.java` | Verified via `SearchProductTest.java` (`TC02`) passing 100% | Initial failure screenshot captured in `ScreenshotUtil` during framework setup; subsequent `mvn test` run passed 6/6 with 0 failures |
