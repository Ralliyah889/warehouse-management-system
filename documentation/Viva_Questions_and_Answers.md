# Practical Examination & Viva Preparation Guide
## ApexWMS — Warehouse Management System & Software Testing Automation Framework

Use this guide to prepare for your B.Tech Computer Science **Software Testing Practical Examination & Viva**. Every question includes a concise examiner-ready answer grounded directly in the actual code and test runs in this project.

---

## 0. Quick Project Fact Sheet (Memorize Before Viva)

| Item | Details in This Project |
|---|---|
| **Application Name** | ApexWMS (Warehouse Management System) |
| **Tech Stack** | React 18 + Vite + Axios (`:3000`), Node.js + Express (`:5001`), MongoDB 8.0 + Mongoose (`:27017`) |
| **Currency & Seed Data** | Indian Rupees (`₹` / `INR`), 14 seeded products across 5 categories (`Electronics`, `Packaging`, `Safety Gear`, `Hardware`, `Logistics`) |
| **Demo Login** | `admin@wms.com` / `Admin@123` (and `manager@wms.com` / `Manager@123`) |
| **Selenium Suite** | Java 21, Selenium 4.27, TestNG 7.10, Maven 3.9, WebDriverManager, POM (`TC01`–`TC06`: 6/6 Passed) |
| **Reporting & Logging** | ExtentReports 5.1.2 (`selenium-automation/reports/`), Log4j2 (`selenium-automation/logs/wms-automation.log`), Failure Screenshots (`selenium-automation/screenshots/`) |
| **Cypress Suite** | Cypress 13.17 + `cypress-mochawesome-reporter` (`TC07` Login Validation: 1/1 Passed) |
| **JMeter Suite** | Apache JMeter 5.6.3 — Load (`50` users), Stress (`50 → 150 → 300` users), Spike (`15 + 200` burst) |
| **CI/CD** | Declarative 8-stage `Jenkinsfile` using Jenkins `withCredentials` |

---

## 1. Software Testing Fundamentals & Documentation

### Q1. Explain your project in 30 seconds.
**Answer:** I built **ApexWMS**, a real full-stack Warehouse Management System using React, Node.js/Express, and MongoDB, and tested it end-to-end with an automated quality framework. I automated 6 functional and validation UI scenarios in **Selenium WebDriver + TestNG** using the **Page Object Model** with **ExtentReports** and **Log4j2**, automated login validation in **Cypress**, ran **Load, Stress, and Spike performance tests** in **Apache JMeter**, documented **SRS, Test Plan, Test Cases, Traceability Matrix, and Defect Report**, and integrated everything into an 8-stage **Jenkins CI/CD pipeline**.

### Q2. What is the difference between Verification and Validation in your project?
**Answer:**
- **Verification** *(Are we building the product right?)*: Reviewing [SRS.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/SRS.md), [Test_Plan.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/Test_Plan.md), [Traceability_Matrix.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/Traceability_Matrix.md), and static production compilation (`vite build`).
- **Validation** *(Are we building the right product?)*: Executing Selenium (`TC01`–`TC06`), Cypress (`TC07`), and JMeter plans against the live running React + Express + MongoDB application.

### Q3. What testing types and techniques are demonstrated here?
**Answer:**
- **Functional UI Testing:** `TC01` (Add), `TC02` (Search), `TC03` (Update Stock), `TC04` (Delete).
- **Negative Testing & Input Validation:** `TC05` (Negative Stock `-10` rejected), `TC06` (Empty mandatory fields rejected).
- **Boundary Value Analysis (BVA):** Stock quantity lower boundary is `0` (`Out of Stock`); `-1` or `-10` triggers rejection (`Stock quantity cannot be negative`), while `1..lowStockThreshold` triggers `Low Stock`.
- **End-to-End Integration Testing:** `TC07` in Cypress intercepting live `POST /api/auth/login` and `GET /api/dashboard` API calls.
- **Non-Functional Performance Testing:** JMeter Load, Stress, and Spike testing.

### Q4. What is a Requirement Traceability Matrix (RTM), and why do we need it?
**Answer:** An RTM ([Traceability_Matrix.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/Traceability_Matrix.md)) maps every requirement ID (`FR-01`–`FR-14`, `NFR-01`–`NFR-03`) from the SRS to its corresponding test case ID (`TC01`–`TC07`, API checks, JMeter scenarios), testing type, expected result, and status. It proves **100% requirement test coverage** and helps perform impact analysis when a requirement changes.

### Q5. What is the difference between Severity and Priority? Give an example from your Defect Report.
**Answer:**
- **Severity** measures technical/business impact of a defect on the system.
- **Priority** measures how urgently developers must fix it.
- *Example (from illustrative [Defect_Report.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/Defect_Report.md)):* Bypassing negative stock validation (`DEF-SAMPLE-001`) has **High Severity** and **P1 Priority** because corrupt negative inventory breaks stock integrity. A responsive sidebar layout issue (`DEF-SAMPLE-003`) has **Medium Severity** and **P2 Priority**.

---

## 2. Full-Stack Application Architecture (MERN)

### Q6. Why didn't you rely on HTML5 `required` / `min="0"` popups for form validation?
**Answer:** Native HTML5 browser tooltips are rendered outside the DOM, so Selenium cannot locate or assert their exact error messages reliably, and they disappear inconsistently across browsers. Instead, [ProductForm.jsx](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/components/ProductForm.jsx) sets `noValidate` on `<form>` and renders explicit DOM error spans (`data-testid="error-name"`, `data-testid="error-stockQuantity"`, `#form-error-banner`), backed by matching Express/Mongoose validation in [productController.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/controllers/productController.js) (HTTP `400`).

### Q7. How does authentication and route protection work?
**Answer:**
1. Passwords are salted and hashed with `bcryptjs` in [User.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/models/User.js) (`pre('save')`).
2. `POST /api/auth/login` verifies the password via `comparePassword` and signs a **JWT** (`jsonwebtoken`).
3. [axiosClient.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/api/axiosClient.js) attaches `Authorization: Bearer <token>` to every request and logs out on `401`.
4. [authMiddleware.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/middleware/authMiddleware.js) protects `/api/products`, `/api/dashboard`, `/api/reports`, and `/api/settings`; [ProtectedRoute.jsx](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/components/ProtectedRoute.jsx) redirects unauthenticated UI routes to `/login`.

### Q8. How are Low Stock and Out of Stock statuses computed?
**Answer:** In [Product.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/models/Product.js), a Mongoose virtual `stockStatus` evaluates `stockQuantity === 0` (`Out of Stock`), `stockQuantity <= lowStockThreshold` (`Low Stock`), and otherwise `In Stock`. The same thresholds drive KPI counts in [dashboardController.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/controllers/dashboardController.js), the SVG donut chart in [DashboardPage.jsx](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/pages/DashboardPage.jsx), and alert banners in [ProductsPage.jsx](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/pages/ProductsPage.jsx).

### Q9. How is Indian Rupee (`₹`) formatting handled?
**Answer:** [currency.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/utils/currency.js) uses `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` for standard Indian comma grouping (`₹54,500.00`, `₹1,42,850`) plus `formatCompactRupees` for Lakhs/Crores (`₹14.62 L`).

---

## 3. Selenium WebDriver, TestNG & Page Object Model (POM)

### Q10. What is Page Object Model (POM) and why did you use it?
**Answer:** POM is a design pattern where each web page is represented by a dedicated Java class (`LoginPage`, `DashboardPage`, `ProductPage`, `AddProductPage`, `EditProductPage`) storing `private final By` locators and reusable interaction methods. Test classes (`AddProductTest`, `SearchProductTest`, etc.) contain only test logic and TestNG assertions. If a UI locator changes later, we update it in **one** Page class instead of editing multiple test scripts.

### Q11. Why did you avoid `Thread.sleep()`, and how did you handle React search debounce?
**Answer:** `Thread.sleep()` introduces fixed blind delays—too slow when the app is fast and flaky when the machine is busy. Instead, [WaitUtil.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/utilities/WaitUtil.java) wraps `WebDriverWait` (`ExpectedConditions`).
For search (`180ms` debounce in [ProductsPage.jsx](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/frontend/src/pages/ProductsPage.jsx)), the card exposes `data-applied-search={appliedSearch}` once the API call finishes. [ProductPage.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/pages/ProductPage.java) calls `wait.waitForAttributeToBe(productsCard, "data-applied-search", query.trim())`—making search synchronization 100% deterministic with zero `Thread.sleep()`.

### Q12. What happened with headless Chrome viewport size during testing, and how did you fix it?
**Answer:** Headless Chrome on macOS reset the window to `800×600` when `.maximize()` was called, which triggered the CSS mobile breakpoint (`@media (max-width: 900px)`) and hid the sidebar behind the hamburger drawer. We fixed this in [BaseTest.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/base/BaseTest.java) by explicitly setting `new Dimension(1440, 900)` in headless mode and added `ensureSidebarVisible()` in [DashboardPage.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/pages/DashboardPage.java) as a safeguard.

### Q13. How do your Selenium tests stay independent so they don't fail on repeated runs?
**Answer:** Tests that create or modify records (`TC01`, `TC03`, `TC04`, `TC05`) generate unique timestamped SKUs (`WMS-TC01-<suffix>`, `WMS-TC03-<suffix>`, `WMS-TC04-<suffix>`, `WMS-TC05-<suffix>`), and `TC01` / `TC03` clean up their temporary products after asserting success. `TC02` searches against the seeded baseline product `WMS-EL-1001`. Thus tests can run in any order and pass repeatedly.

### Q14. What is the role of `WebDriverManager` and `testng.xml`?
**Answer:**
- `WebDriverManager.chromedriver().setup()` automatically detects the installed Google Chrome version (`Chrome 158`) and resolves the matching `chromedriver` binary—eliminating manual driver downloads.
- [testng.xml](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/testng.xml) defines the test suite, registers [TestListener.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/test/java/listeners/TestListener.java), and lists all 6 test classes executed by Maven Surefire (`mvn test`).

---

## 4. ExtentReports, Screenshots & Log4j2

### Q15. How are ExtentReports and Failure Screenshots wired into TestNG?
**Answer:** [TestListener.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/test/java/listeners/TestListener.java) implements TestNG's `ITestListener`:
- `onStart`: Creates a timestamped report `reports/WMS_ExtentReport_<timestamp>.html`.
- `onTestStart`: Creates a new `ExtentTest` node via `ThreadLocal`.
- `onTestFailure`: Runs **before** `@AfterMethod tearDown()` closes Chrome, retrieves `WebDriver` from `BaseTest.getDriver()`, calls [ScreenshotUtil.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/utilities/ScreenshotUtil.java) to save `<test>_<timestamp>.png` inside `screenshots/`, and attaches it with `MediaEntityBuilder.createScreenCaptureFromPath("../screenshots/" + fileName)` so relative HTML links render everywhere.
- `onFinish`: Calls `extent.flush()` to write the final HTML report.

### Q16. Why Log4j2 instead of `System.out.println()`?
**Answer:** [LoggerUtil.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/utilities/LoggerUtil.java) and [log4j2.xml](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/resources/log4j2.xml) write timestamped, severity-leveled (`INFO`, `WARN`, `ERROR`) logs simultaneously to the console and persistently to `selenium-automation/logs/wms-automation.log` for auditability and debugging CI failures.

---

## 5. Cypress E2E Automation (`TC07`)

### Q17. How does Cypress differ from Selenium in your framework?
**Answer:**
- **Selenium** runs outside the browser via WebDriver (Java + TestNG), ideal for cross-browser enterprise suites and complex Java ecosystem reporting (ExtentReports, Log4j2).
- **Cypress** runs directly inside the browser event loop (JavaScript), giving native network stubbing/interception (`cy.intercept('POST', '**/api/auth/login')`) and automatic command retryability.

### Q18. Explain a real race condition you fixed in Cypress `login.cy.js`.
**Answer:** Originally, `cy.window().then((win) => expect(win.localStorage.getItem('wms_token'))...)` ran immediately after `cy.wait('@loginRequest')` resolved—sometimes on the tick *before* Axios `.then()` saved `wms_token` to `localStorage`, causing `expected null to be a string` because `.then()` does not retry. Changing it to wait for `cy.url().should('include', '/dashboard')` and using a retryable assertion (`cy.window().its('localStorage').invoke('getItem', 'wms_token').should('be.a', 'string')`) eliminated the race completely.

### Q19. Why does `cypress-automation/package.json` use `env -u ELECTRON_RUN_AS_NODE`?
**Answer:** Electron-based IDEs and terminals sometimes set `ELECTRON_RUN_AS_NODE=1` in child shells, causing the Cypress Electron binary to reject Chromium/Cypress flags (`--smoke-test`, `--no-sandbox`). Unsetting that variable makes `npm test` reliable from any terminal or Jenkins runner.

---

## 6. Apache JMeter Performance Testing

### Q20. Differentiate Load, Stress, and Spike Testing using your 3 JMeter plans.
**Answer:**
1. **Load Testing (`load-testing.jmx`):** Tests expected normal/high production concurrency—**50 concurrent users** over 30s against `GET /api/products`. Observed: **17,465 samples, 571.87 req/s throughput, 70.40 ms avg response time, 0.00% errors**.
2. **Stress Testing (`stress-testing.jmx`):** Gradually increases concurrency in stepped waves (**50 → 150 → 300 virtual users**) against `GET /api/products?search=...` to find latency bottlenecks. Observed: **32,658 samples, 913.69 req/s total, avg latency climbed from ~100 ms (50 users) to 376 ms (300 users) with 3,925 ms max latency and 0.00% errors**.
3. **Spike Testing (`spike-testing.jmx`):** Keeps 15 baseline users, injects a sudden burst of **+200 concurrent users in 1 second**, then drops back to 15 users to verify recovery. Observed: **15,722 samples, peak spike response 8,207 ms, 0.00% errors, and post-spike recovery latency returned to 69 ms avg**.

### Q21. How did JMeter pass JWT tokens to protected APIs without skewing `GET /api/products` results?
**Answer:** Each `.jmx` uses a **`SetupThreadGroup`** that runs `POST /api/auth/login` **once** before the load test begins, extracts `$.token` via **`JSONPostProcessor`**, and shares it globally via **`JSR223PostProcessor`** (`props.put("authToken", ...)`). Main `ThreadGroup` samplers read `Bearer ${__P(authToken)}` in `HTTP Header Manager`. That way every API call is genuinely authenticated without `bcrypt` login hashing distorting product API latency!

### Q22. Why run JMeter in Non-GUI mode (`-n -t ... -l ... -e -o ...`) instead of GUI mode?
**Answer:** JMeter GUI consumes heavy CPU/memory rendering real-time Swing listeners (`View Results Tree`, etc.), which limits client throughput and skews latency measurements. Non-GUI mode (`jmeter -n -t plan.jmx -l results.jtl -e -o report-dir`) runs cleanly in CI/terminal and automatically builds the interactive HTML Performance Dashboard.

---

## 7. Jenkins CI/CD Pipeline

### Q23. Walk through the 8 stages in your `Jenkinsfile`.
**Answer:**
1. `Checkout` (pull Git code)
2. `Install Dependencies` (`backend`, `frontend`, `cypress-automation`)
3. `Build` (`npm --prefix frontend run build`)
4. `Backend Setup` (seed MongoDB + start Express & Vite preview + health check poll)
5. `Selenium Testing` (`mvn clean test -Dheadless=true`)
6. `Cypress Testing` (`npx cypress run`)
7. `Generate Reports` (collect Extent & Mochawesome HTML reports)
8. `Archive Artifacts` (persist reports, logs, and screenshots)

### Q24. How did you avoid hardcoding secrets in `Jenkinsfile`?
**Answer:** Sensitive values (`MONGO_URI`, `JWT_SECRET`, and demo login credentials) are injected via Jenkins **`withCredentials`** bindings (`wms-mongo-uri`, `wms-jwt-secret`, `wms-demo-credentials`), and background processes are terminated cleanly in `post { always { ... } }` so ports `3000`/`5001` don't leak across builds.

---

## 8. Rapid-Fire Viva & Live Demo Checklist

### Examiner Trap Questions
- **"What if someone enters `-5` directly via Postman or curl instead of your React form?"**
  → Backend [productController.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/controllers/productController.js) AND Mongoose [Product.js](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/backend/src/models/Product.js) (`min: [0, 'Stock quantity cannot be negative']`) both reject it with HTTP `400 Bad Request`.
- **"What if a test fails in Selenium—how do you prove what was on screen?"**
  → Show [TestListener.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/test/java/listeners/TestListener.java) `onTestFailure` + [ScreenshotUtil.java](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/selenium-automation/src/main/java/utilities/ScreenshotUtil.java) attaching the PNG directly inside the Extent HTML report.
- **"Can you show Selenium running live in a visible browser instead of headless?"**
  → Run:
  ```bash
  cd selenium-automation
  mvn test -Dheadless=false
  ```
- **"Where are your final reports saved?"**
  - Extent Report: `selenium-automation/reports/WMS_ExtentReport_<timestamp>.html`
  - Log4j2 Log: `selenium-automation/logs/wms-automation.log`
  - Cypress Report: `cypress-automation/cypress/reports/index.html`
  - JMeter Dashboards: `jmeter-tests/reports/{load-report,stress-report,spike-report}/index.html`
