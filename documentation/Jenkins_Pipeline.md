# Jenkins CI/CD Pipeline Documentation
## Local Setup & Pipeline Execution Guide

---

## 1. Pipeline Overview
The root [`Jenkinsfile`](file:///Users/ralliyahrushdahep/Desktop/Software%20Testing%20Exam/Jenkinsfile) defines a declarative 8-stage CI/CD pipeline:
1. **Checkout** – Pulls source code via SCM.
2. **Install Dependencies** – Installs packages in `backend/`, `frontend/`, and `cypress-automation/`.
3. **Build** – Compiles the React production bundle (`npm --prefix frontend run build`).
4. **Backend Setup** – Seeds MongoDB, boots the Express API (`:5001`) and Vite preview frontend (`:3000`), and polls `/api/health`.
5. **Selenium Testing** – Executes `mvn clean test` (TestNG + Selenium + ExtentReports + Log4j2).
6. **Cypress Testing** – Executes `npx cypress run` for `TC07` login validation.
7. **Generate Reports** – Collects Extent and Cypress Mochawesome reports into `reports-bundle/`.
8. **Archive Artifacts** – Archives reports, execution logs, and failure screenshots on Jenkins build artifacts.

The `post { always { ... } }` block cleanly terminates background Node processes so subsequent builds do not encounter port conflicts, while critical test failures automatically fail the Jenkins build.

---

## 2. Local Jenkins Setup Instructions (macOS)

### Step 1: Install & Start Jenkins LTS
```bash
brew install jenkins-lts
brew services start jenkins-lts
```
Open `http://localhost:8080` and complete initial unlock using the password from `/Users/<user>/.jenkins/secrets/initialAdminPassword`.

### Step 2: Configure Required Tools (*Manage Jenkins → Tools*)
Configure tool installations matching the `tools` block in `Jenkinsfile`:
- **JDK:** Name `JDK-21`, `JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home`
- **Maven:** Name `Maven-3.9`, `MAVEN_HOME=/opt/homebrew/Cellar/maven/3.9.9/libexec` (or auto-install Maven 3.9)
- **NodeJS:** Name `NodeJS-22`, NodeJS 22.x (install NodeJS Plugin in Jenkins)

### Step 3: Add Jenkins Credentials (*Manage Jenkins → Credentials → Global*)
To avoid hardcoding secrets in `Jenkinsfile`, create these 3 credentials:
1. **Secret text** – ID: `wms-mongo-uri` → Value: `mongodb://127.0.0.1:27017/warehouse_management_db`
2. **Secret text** – ID: `wms-jwt-secret` → Value: `<your-secure-random-jwt-secret>`
3. **Username with password** – ID: `wms-demo-credentials` → Username: `admin@wms.com`, Password: `<demo-admin-password>`

### Step 4: Create Pipeline Job
1. Click **New Item** → enter `ApexWMS-Automation-Pipeline` → select **Pipeline**.
2. Under **Pipeline**, choose **Pipeline script from SCM** → **Git**, point to your repository path/URL, and set Script Path to `Jenkinsfile`.
3. Click **Save** and **Build Now**.
