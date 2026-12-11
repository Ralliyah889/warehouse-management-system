# ApexWMS — Warehouse Management System & Complete Software Testing Automation Framework

A full-stack **Warehouse Management System (WMS)** built with the **MERN Stack** (MongoDB, Express.js, React.js, Node.js), paired with an enterprise-grade **Software Testing & CI/CD Automation Framework** covering Selenium WebDriver (Java + TestNG + POM), Cypress E2E, Apache JMeter Performance Testing, ExtentReports, Log4j2, and Jenkins CI/CD.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, HTML5, CSS3, JavaScript, React Router v6, Axios, Lucide Icons |
| **Backend** | Node.js v22, Express.js, REST APIs, JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors` |
| **Database** | MongoDB 8.0, Mongoose ODM |
| **Functional UI Automation** | Java 21, Selenium WebDriver 4.27, TestNG 7.10, Maven 3.9, WebDriverManager, Page Object Model |
| **Reporting & Logging** | ExtentReports 5.1.2 (HTML), Apache Log4j2 2.24.3, Automatic Failure Screenshots |
| **E2E Login Automation** | Cypress 13.17, `cypress-mochawesome-reporter` |
| **Performance Testing** | Apache JMeter 5.6.3 (Load, Stress & Spike `.jmx` suites + HTML Dashboards) |
| **CI/CD** | Jenkins LTS Declarative Pipeline (`Jenkinsfile`) |

---

## Key Features

### Warehouse Management System (`frontend/` + `backend/`)
- **JWT Authentication & Protected Routes:** Seeded demo login (`admin@wms.com` / `Admin@123`) with password hashing and protected dashboard/API routes.
- **Executive Dashboard:** Displays Total Products, Total Stock Quantity, Low Stock Products, Out of Stock Products, Inventory Overview Category Chart, Low Stock Alerts, Quick Actions, and Recent Inventory Activities.
- **Sidebar Navigation:** Dashboard, Products / Inventory, Add Product, Stock Management, Reports, Settings, and Logout.
- **Full Product CRUD:** Add, view, search (by product name, SKU, category, or supplier), filter (category and stock status), edit product details, adjust stock quantities (`+1`, `-1`, `+10`, `-10`, or direct count override), and delete with confirmation modal.
- **Validation & Alerts:** Rejects negative stock quantities and empty mandatory fields on both frontend and backend; highlights Low Stock and Out of Stock items automatically.
- **Reports & Settings:** Category valuation summary, replenishment priority table, audit trail, CSV export, and persistent warehouse settings.

### Testing & Automation Suite
- **6 Selenium TestNG Tests (`TC01`–`TC06`):** Add Product, Search Product, Update Stock, Delete Product, Negative Stock Validation, and Mandatory Fields Validation.
- **1 Cypress E2E Test (`TC07`):** Login validation, token persistence, and dashboard verification.
- **3 JMeter Performance Plans:** 50-user Load Test, 50→150→300 Stepped Stress Test, and +200 Sudden Burst Spike Test.
- **Jenkins CI/CD Pipeline:** 8 automated stages with credential bindings and artifact archiving.

---

## Project Folder Structure

```text
Software Testing Exam/ (warehouse-management-system)
├── backend/
│   ├── server.js
│   └── src/
│       ├── app.js
│       ├── config/db.js
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── seed/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/axiosClient.js
│       ├── components/
│       ├── context/
│       └── pages/
├── selenium-automation/
│   ├── pom.xml
│   ├── testng.xml
│   ├── reports/
│   ├── screenshots/
│   ├── logs/
│   └── src/
│       ├── main/java/{base,pages,utilities}/
│       ├── main/resources/{config.properties,log4j2.xml}
│       └── test/java/{tests,listeners}/
├── cypress-automation/
│   ├── cypress.config.js
│   ├── package.json
│   └── cypress/
│       ├── e2e/login.cy.js
│       ├── fixtures/credentials.json
│       ├── reports/
│       ├── screenshots/
│       └── support/{commands.js,e2e.js,selectors.js}
├── jmeter-tests/
│   ├── load-testing.jmx
│   ├── stress-testing.jmx
│   ├── spike-testing.jmx
│   ├── results/
│   └── reports/
├── documentation/
│   ├── Project_Overview.md
│   ├── SRS.md
│   ├── Test_Plan.md
│   ├── Test_Cases.md
│   ├── Defect_Report.md
│   ├── Traceability_Matrix.md
│   ├── Selenium_Architecture.md
│   ├── Cypress_Testing.md
│   ├── JMeter_Performance.md
│   ├── Jenkins_Pipeline.md
│   ├── Installation_and_Execution_Guide.md
│   └── Viva_Questions_and_Answers.md
├── Jenkinsfile
└── README.md
```

---

## Installation & Setup (macOS)

### 1. MongoDB Setup
Start MongoDB on default port `27017`:
```bash
brew services start mongodb-community
```

### 2. Backend Execution
```bash
cd backend
npm install
npm run seed
npm start
```
Backend API runs at `http://localhost:5001` (`GET http://localhost:5001/api/health`).
Seeded demo credentials: **`admin@wms.com`** / **`Admin@123`**.

### 3. Frontend Execution
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend dashboard runs at `http://localhost:3000`.

---

## Running Automated Tests

### 4. Selenium Execution (`selenium-automation/`)
Ensure Java 21 (`JAVA_HOME`) and Maven are on your `PATH`, and both backend (`:5001`) and frontend (`:3000`) are running:
```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
cd selenium-automation
mvn clean test
```
Run with visible Chrome window during viva demonstration:
```bash
mvn test -Dheadless=false
```

### 5. Cypress Execution (`cypress-automation/`)
```bash
cd cypress-automation
npm install
npm test
```
Interactive GUI runner:
```bash
npm run cy:open
```

### 6. Apache JMeter Execution (`jmeter-tests/`)
**Non-GUI Mode with HTML Reports:**
```bash
# Scenario 1: Load Testing (50 concurrent users)
rm -rf jmeter-tests/results/load-results.jtl jmeter-tests/reports/load-report
jmeter -n -t jmeter-tests/load-testing.jmx -l jmeter-tests/results/load-results.jtl -j jmeter-tests/results/load-jmeter.log -e -o jmeter-tests/reports/load-report

# Scenario 2: Stress Testing (50 -> 150 -> 300 stepped users)
rm -rf jmeter-tests/results/stress-results.jtl jmeter-tests/reports/stress-report
jmeter -n -t jmeter-tests/stress-testing.jmx -l jmeter-tests/results/stress-results.jtl -j jmeter-tests/results/stress-jmeter.log -e -o jmeter-tests/reports/stress-report

# Scenario 3: Spike Testing (+200 sudden burst users)
rm -rf jmeter-tests/results/spike-results.jtl jmeter-tests/reports/spike-report
jmeter -n -t jmeter-tests/spike-testing.jmx -l jmeter-tests/results/spike-results.jtl -j jmeter-tests/results/spike-jmeter.log -e -o jmeter-tests/reports/spike-report
```
**GUI Mode:** Run `jmeter`, then **File → Open** any `.jmx` plan under `jmeter-tests/`.

---

## Jenkins CI/CD Setup

1. Start Jenkins locally:
   ```bash
   brew install jenkins-lts
   brew services start jenkins-lts
   ```
2. Configure **JDK-21**, **Maven-3.9**, and **NodeJS-22** under *Manage Jenkins → Tools*.
3. Add Jenkins Credentials (`wms-mongo-uri`, `wms-jwt-secret`, `wms-demo-credentials`) under *Manage Jenkins → Credentials* (no secrets are hardcoded in `Jenkinsfile`).
4. Create a Pipeline job pointing to `Jenkinsfile` and trigger **Build Now**. Full setup guide: [Jenkins_Pipeline.md](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/documentation/Jenkins_Pipeline.md).

---

## Report & Evidence Locations

| Deliverable | Location |
|---|---|
| **Extent HTML Reports** | `selenium-automation/reports/WMS_ExtentReport_<timestamp>.html` |
| **Log4j2 Execution Logs** | `selenium-automation/logs/wms-automation.log` |
| **Selenium Failure Screenshots** | `selenium-automation/screenshots/` |
| **Cypress Mochawesome HTML Report** | `cypress-automation/cypress/reports/index.html` |
| **Cypress Failure Screenshots** | `cypress-automation/cypress/screenshots/` |
| **JMeter Load Test Dashboard** | `jmeter-tests/reports/load-report/index.html` |
| **JMeter Stress Test Dashboard** | `jmeter-tests/reports/stress-report/index.html` |
| **JMeter Spike Test Dashboard** | `jmeter-tests/reports/spike-report/index.html` |
| **Documentation Suite** | `documentation/` (`Project_Overview.md`, `SRS.md`, `Test_Plan.md`, `Test_Cases.md`, `Defect_Report.md`, `Traceability_Matrix.md`, and tool guides) |
