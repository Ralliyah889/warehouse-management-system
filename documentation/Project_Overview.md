# Project Overview
## ApexWMS — Warehouse Management System & Software Testing Automation Framework

---

## 1. Executive Summary
**ApexWMS** is an end-to-end full-stack Warehouse Management System paired with a multi-layer Software Testing and CI/CD Automation Framework built for a B.Tech Computer Science Software Testing practical examination and viva.

Rather than mocking UI interactions, every automated test executes directly against the live React frontend (`http://localhost:3000`), Express REST API (`http://localhost:5001`), and MongoDB database (`warehouse_management_db`).

---

## 2. System Architecture
```text
┌───────────────────────────┐       HTTP / JSON (Axios)      ┌──────────────────────────────┐
│   React.js + Vite UI      │ ─────────────────────────────▶ │  Node.js + Express REST API  │
│   http://localhost:3000   │ ◀───────────────────────────── │  http://localhost:5001/api   │
└───────────────────────────┘                                └──────────────┬───────────────┘
          ▲         ▲                                                       │ Mongoose ODM
          │         │                                                       ▼
   Selenium POM   Cypress E2E                                     ┌──────────────────────┐
   (TC01 – TC06)    (TC07)                                        │ MongoDB 8.0 Database │
   Extent + Log4j2 Mochawesome                                    │  127.0.0.1:27017     │
                                                                  └──────────────────────┘
                                                                            ▲
                                                     JMeter Load / Stress / Spike Plans
```

---

## 3. Core Capabilities Implemented

### Application Features (MERN Stack)
- **JWT Authentication & Route Protection:** Encrypted user credentials (`bcryptjs`) and protected dashboard routes.
- **Executive Dashboard:** Total Products, Total Stock Quantity, Low Stock Products, Out of Stock Products, Inventory Overview Bar Chart, Low Stock Alerts, Quick Actions, and Recent Inventory Activities.
- **Complete Inventory CRUD:** Add, view, search (by name, SKU, category, supplier), filter (by category & stock status), edit, adjust stock (`Stock Management`), and delete with confirmation modal.
- **Validation & Alerts:** Rejects negative stock values and empty mandatory fields on both client and server; flags items at or below reorder thresholds.
- **Reports & Settings:** Category valuation reports, CSV export, movement audit logs, and configurable warehouse alert settings.

### Testing & Automation Layers
1. **Functional & Validation UI Testing (`selenium-automation/`):** Java 21, Selenium WebDriver, TestNG, Maven, WebDriverManager, Page Object Model, ExtentReports, Log4j2, automatic failure screenshots.
2. **E2E Login Testing (`cypress-automation/`):** Cypress 13 with reusable selectors, network intercepts, assertions, Mochawesome reporting, and failure screenshots.
3. **Performance Engineering (`jmeter-tests/`):** Apache JMeter 5.6.3 Load, Stress, and Spike test plans (`.jmx`) with non-GUI execution and HTML dashboards.
4. **CI/CD Automation (`Jenkinsfile`):** 8-stage Jenkins declarative pipeline orchestrating build, seed, Selenium, Cypress, report generation, and artifact archiving.
