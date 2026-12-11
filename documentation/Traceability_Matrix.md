# Requirement Traceability Matrix (RTM)
## Warehouse Management System (ApexWMS)

This matrix maps every functional and non-functional requirement in [SRS.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/SRS.md) to its corresponding test cases, testing methodology, expected outcome, and observed execution status.

---

## Functional Requirements Traceability

| Requirement ID | Requirement Description | Test Case ID | Testing Type | Expected Result | Execution Status |
|---|---|---|---|---|---|
| **FR-01** | Authenticate users via email/password on `/login` and issue JWT token | `TC07` | Automated E2E (Cypress – `login.cy.js`) | Valid credentials return HTTP `200`, store JWT token, and redirect to `/dashboard` | **Passed** |
| **FR-02** | Redirect unauthenticated users from protected routes and reject unauthenticated API calls (`401`) | `TC07` / `TC-API-01` | Automated E2E (Cypress) + API Verification | Unauthenticated `/api/products` returns `401`; valid login unlocks protected dashboard | **Passed** |
| **FR-03** | Display Dashboard KPIs, Inventory Overview Chart, Low Stock Alerts, Activities, and Quick Actions | `TC07` | Automated E2E (Cypress – `login.cy.js`) + API Verification | Dashboard renders KPI cards, category chart, alerts, and activities | **Passed** |
| **FR-04** | Add a new product with Name, SKU, Category, Description, Price, Stock, Supplier | `TC01` | Automated UI Functional (Selenium – `AddProductTest.java`) | New product created and displayed in inventory table | **Passed** |
| **FR-05** | Display all warehouse products in an interactive table with stock status badges and created date | `TC01`, `TC02` | Automated UI Functional (Selenium) | Products table renders rows, SKUs, prices, stock counts, and status badges | **Passed** |
| **FR-06** | Search products dynamically using Product Name or SKU | `TC02` | Automated UI Functional (Selenium – `SearchProductTest.java`) | Inventory table filters to matching product(s) by SKU or Name | **Passed** |
| **FR-07** | Edit product details and update stock quantity | `TC03` | Automated UI Functional (Selenium – `UpdateStockTest.java`) | Updated stock quantity persists in MongoDB and displays in table | **Passed** |
| **FR-08** | Delete a product after user confirmation in confirmation modal | `TC04` | Automated UI Functional (Selenium – `DeleteProductTest.java`) | Product removed from MongoDB and disappears from inventory table | **Passed** |
| **FR-09** | Reject negative stock quantities on both frontend and backend | `TC05` | Automated UI Negative (Selenium – `NegativeStockTest.java`) + API Check | Error `"Stock quantity cannot be negative"` shown; invalid product not saved | **Passed** |
| **FR-10** | Reject product submission when mandatory fields are left empty | `TC06` | Automated UI Validation (Selenium – `MandatoryFieldsTest.java`) | Field-level errors displayed for all 6 required fields; submission blocked | **Passed** |
| **FR-11** | Display Low Stock (`<= threshold`) and Out of Stock (`0`) badges and alert banners | `TC07` / `TC-API-02` | API Verification + Dashboard UI Verification | Dashboard and Products page highlight low/out-of-stock SKUs cleanly | **Passed** |
| **FR-12** | Record inventory movement and mutation audit trail in MongoDB `activities` | `TC-API-03` | API Integration Verification (`GET /api/dashboard`, `GET /api/reports`) | Activity entries recorded for create, update, stock change, and delete | **Passed** |
| **FR-13** | Generate valuation reports by category and allow CSV inventory export | `TC-API-04` | API Integration Verification (`GET /api/reports`) + UI Build Check | Reports endpoint returns totals, category breakdown, and exportable records | **Passed** |
| **FR-14** | View and persist warehouse configuration settings (`PUT /api/settings`) | `TC-API-05` | API Integration Verification (`GET /api/settings`) | Warehouse settings retrieve and persist threshold, name, currency, and toggles | **Passed** |

---

## Non-Functional (Performance) Traceability

| Requirement ID | Requirement Description | Scenario / Plan | Testing Type | Expected Result | Execution Status |
|---|---|---|---|---|---|
| **NFR-01** | Handle 50 concurrent users on Product Listing API (`GET /api/products`) | `load-testing.jmx` | Apache JMeter Load Testing | Stable response time, high throughput, 0% errors | **Passed** (17,465 samples, 571.87 req/s, 70.40 ms avg, 0.00% err) |
| **NFR-02** | Evaluate search API performance under stepped concurrency (`50 → 150 → 300` users) | `stress-testing.jmx` | Apache JMeter Stress Testing | Identify latency/throughput scaling across stepped load | **Passed** (32,658 samples, 913.69 req/s, 177.36 ms avg, 3,925 ms max, 0.00% err) |
| **NFR-03** | Observe API stability during sudden traffic burst (`+200` users in 1s) | `spike-testing.jmx` | Apache JMeter Spike Testing | Server survives burst without crashing and recovers | **Passed** (15,722 samples, 443.54 req/s, 8,207 ms spike max, 0.00% err, recovered to 69 ms avg) |
