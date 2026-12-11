# Software Test Plan
## Warehouse Management System (ApexWMS)

**Document Version:** 1.0  
**Scope:** Functional UI Testing (Selenium + TestNG), E2E Auth Testing (Cypress), and Performance Testing (Apache JMeter)

---

## 1. Objective
The objective of this Test Plan is to define the testing strategy, scope, tools, environment, entry/exit criteria, test deliverables, and risk mitigation approach for validating **ApexWMS** across functional, validation, authentication, and performance dimensions.

---

## 2. Test Scope

### In Scope
1. **Authentication & Session Protection (Cypress):** Valid login flow, JWT storage, dashboard rendering (`TC07`).
2. **Product Inventory CRUD (Selenium WebDriver + TestNG):**
   - Creating a new product (`TC01`)
   - Searching products by SKU and Name (`TC02`)
   - Editing/updating product stock quantity (`TC03`)
   - Deleting a product with confirmation (`TC04`)
3. **Boundary & Input Validation (Selenium WebDriver + TestNG):**
   - Rejecting negative stock quantity (`TC05`)
   - Rejecting empty mandatory fields (`TC06`)
4. **Performance, Stress & Spike Testing (Apache JMeter):**
   - Load testing `GET /api/products` with 50 concurrent users
   - Stress testing `GET /api/products?search=...` across stepped virtual users
   - Spike testing `/api/products` and `/api/dashboard` under sudden concurrency surge

### Out of Scope
- Third-party email delivery / SMTP notifications
- External ERP/shipping carrier webhook integrations

---

## 3. Test Environment & Tooling
| Layer | Tool / Technology | Version / Details |
|---|---|---|
| Application Under Test | React.js + Vite (`:3000`), Express.js (`:5001`), MongoDB (`:27017`) | Local Node.js v22 + MongoDB 8.0 |
| UI Functional Automation | Java 21, Selenium WebDriver 4.27, TestNG 7.10, Maven 3.9, WebDriverManager | Page Object Model (POM) |
| Reporting & Logging | ExtentReports 5.1, Log4j2 2.24, Selenium `TakesScreenshot` | HTML reports, logs, failure PNGs |
| E2E Login Automation | Cypress 13.x, `cypress-mochawesome-reporter` | Headless Chrome / Electron |
| Performance Testing | Apache JMeter 5.6.3 | Non-GUI CLI + HTML Dashboard |
| CI/CD Orchestration | Jenkins LTS | Declarative `Jenkinsfile` |

---

## 4. Test Strategy & Methodology
- **Page Object Model (POM):** Strict separation of web element locators and reusable page interactions (`src/main/java/pages/`) from test assertions (`src/test/java/tests/`).
- **Zero Flaky Sleeps:** All synchronization uses explicit `WebDriverWait` (`WaitUtil.java`) and deterministic UI attributes (`data-applied-search`).
- **Self-Contained Test Data:** Create/Update/Delete tests generate unique timestamped SKUs (`WMS-TC01-...`, `WMS-TC03-...`, `WMS-TC04-...`) and clean up temporary records after verification so suites remain repeatable across consecutive CI builds.
- **Fail-Safe Evidence Capture:** `TestListener.java` listens to TestNG lifecycle events, captures screenshots on failure (`ScreenshotUtil.java`), attaches them to ExtentReports, and records full step/assertion logs in `logs/wms-automation.log`.

---

## 5. Entry & Exit Criteria

### Entry Criteria
- MongoDB is running on `127.0.0.1:27017` with seeded demo credentials and baseline inventory.
- Backend API (`http://localhost:5001/api/health`) returns HTTP `200 OK`.
- Frontend server (`http://localhost:3000`) renders cleanly.

### Exit Criteria
- **100% pass rate** across all 6 Selenium TestNG test cases (`TC01`–`TC06`) and Cypress `TC07`.
- Fresh Extent Report HTML generated in `selenium-automation/reports/`.
- Cypress Mochawesome report generated in `cypress-automation/cypress/reports/`.
- JMeter non-GUI executions complete with generated `.jtl` results and HTML performance dashboards.
- All documentation, SRS, Test Cases, Traceability Matrix, and Defect Report reviewed and finalized.

---

## 6. Test Deliverables
1. Selenium TestNG Automation Suite (`selenium-automation/`)
2. Extent HTML Execution Reports & Log4j2 Execution Logs
3. Cypress E2E Test Suite & Mochawesome Report (`cypress-automation/`)
4. JMeter Test Plans (`.jmx`) & HTML Performance Dashboards (`jmeter-tests/`)
5. Requirement Traceability Matrix (`documentation/Traceability_Matrix.md`)
6. Illustrative Defect Report (`documentation/Defect_Report.md`)
7. Jenkins CI/CD Pipeline (`Jenkinsfile`)
