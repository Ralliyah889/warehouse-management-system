# Installation & Execution Guide (macOS / Linux)
## Complete Setup for Examination & Viva Demonstration

---

## 1. Prerequisites
Verify the following tools are installed:
- **Node.js** `v20+` / `v22+` and `npm`
- **MongoDB Community Server** (`mongod` 8.x running on `127.0.0.1:27017`)
- **Java JDK** `17+` or `21` (Homebrew OpenJDK 21)
- **Apache Maven** `3.9+`
- **Google Chrome** (installed in `/Applications/Google Chrome.app`)
- **Apache JMeter** `5.6.3` (`brew install jmeter`)
- **Jenkins LTS** (optional, for CI pipeline execution)

### Configure Java & Maven on macOS (if `java` reports runtime missing)
```bash
export JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home
export PATH="$JAVA_HOME/bin:$PATH"
java -version
mvn -v
```

---

## 2. MongoDB Setup
Start MongoDB locally on port `27017`:
```bash
brew services start mongodb-community
```
*(Or run manually: `mongod --config /opt/homebrew/etc/mongod.conf`)*

---

## 3. Backend Setup & Seeding
```bash
cd backend
npm install
npm run seed
npm start
```
- Backend runs on `http://localhost:5001`
- Health check: `curl http://localhost:5001/api/health`
- Seeded Admin Login: `admin@wms.com` / `Admin@123`

---

## 4. Frontend Setup
Open a new terminal tab:
```bash
cd frontend
npm install
npm run dev
```
- Frontend runs on `http://localhost:3000`
- Production build verification: `npm run build`

---

## 5. Run Selenium Automation Suite (Phase 2, 5, 6)
With backend (`:5001`) and frontend (`:3000`) running:
```bash
cd selenium-automation
mvn clean test
```
To watch Chrome execute visually during your viva demonstration:
```bash
mvn test -Dheadless=false
```
**Outputs:**
- Extent HTML Report: `selenium-automation/reports/WMS_ExtentReport_<timestamp>.html`
- Log4j2 Logs: `selenium-automation/logs/wms-automation.log`
- Failure Screenshots: `selenium-automation/screenshots/`

---

## 6. Run Cypress E2E Test (Phase 3)
With backend (`:5001`) and frontend (`:3000`) running:
```bash
cd cypress-automation
npm install
npm test
```
For interactive Cypress GUI runner:
```bash
npm run cy:open
```
**Outputs:**
- Mochawesome HTML Report: `cypress-automation/cypress/reports/index.html`
- Failure Screenshots: `cypress-automation/cypress/screenshots/`

---

## 7. Run Apache JMeter Performance Tests (Phase 4)
With backend (`:5001`) running:

### Scenario 1 – Load Testing (50 Concurrent Users)
```bash
rm -rf jmeter-tests/results/load-results.jtl jmeter-tests/reports/load-report
jmeter -n -t jmeter-tests/load-testing.jmx \
  -l jmeter-tests/results/load-results.jtl \
  -j jmeter-tests/results/load-jmeter.log \
  -e -o jmeter-tests/reports/load-report
```

### Scenario 2 – Stress Testing (50 → 150 → 300 Users)
```bash
rm -rf jmeter-tests/results/stress-results.jtl jmeter-tests/reports/stress-report
jmeter -n -t jmeter-tests/stress-testing.jmx \
  -l jmeter-tests/results/stress-results.jtl \
  -j jmeter-tests/results/stress-jmeter.log \
  -e -o jmeter-tests/reports/stress-report
```

### Scenario 3 – Spike Testing (+200 Sudden Users Burst)
```bash
rm -rf jmeter-tests/results/spike-results.jtl jmeter-tests/reports/spike-report
jmeter -n -t jmeter-tests/spike-testing.jmx \
  -l jmeter-tests/results/spike-results.jtl \
  -j jmeter-tests/results/spike-jmeter.log \
  -e -o jmeter-tests/reports/spike-report
```

### GUI Mode
Open JMeter GUI by running `jmeter`, then **File → Open** any `.jmx` file under `jmeter-tests/`.
