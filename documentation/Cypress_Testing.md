# Cypress Automation Documentation
## `cypress-automation/` E2E Login Validation Guide

---

## 1. Overview
The Cypress suite validates **TC07 – Login Validation**, verifying real end-to-end authentication between the React UI (`http://localhost:3000`), Express REST API (`POST /api/auth/login`), and MongoDB user store.

---

## 2. Folder Structure
```text
cypress-automation/
├── cypress/
│   ├── e2e/
│   │   └── login.cy.js              # TC07 Login validation spec
│   ├── fixtures/
│   │   └── credentials.json         # Seeded demo credentials
│   ├── reports/                     # Mochawesome HTML/JSON output
│   ├── screenshots/                 # Automatic screenshots on failure
│   └── support/
│       ├── commands.js              # Custom cy.loginWithCredentials() command
│       ├── e2e.js                   # Support bootstrap + Mochawesome hook
│       └── selectors.js             # Reusable data-testid selector map
├── cypress.config.js                # Base URL, timeouts, screenshots, Mochawesome config
└── package.json                     # NPM scripts (cy:open, cy:run, test)
```

---

## 3. Key Verification Assertions (`login.cy.js`)
1. Navigates to `/login` and verifies heading visibility.
2. Intercepts `POST **/api/auth/login` and `GET **/api/dashboard` network calls.
3. Submits valid demo credentials (`admin@wms.com` / `Admin@123` or Jenkins env overrides).
4. Asserts HTTP `200` response, JWT `token` presence in response body, and `wms_token` persistence in `localStorage`.
5. Asserts redirect to `/dashboard` and visibility of all KPI cards, Inventory Chart, and Recent Activities.

---

## 4. Execution Instructions (macOS / Linux)

Ensure backend (`:5001`) and frontend (`:3000`) are running first.

### Headless CLI Execution (Recommended for CI & Reports)
```bash
cd cypress-automation
npm install
npm test
```
*(Note: The npm scripts use `env -u ELECTRON_RUN_AS_NODE` to prevent IDE/Electron shells from passing `ELECTRON_RUN_AS_NODE=1` to the Cypress binary.)*

### Interactive Cypress Test Runner (GUI for Viva Demo)
```bash
cd cypress-automation
npm run cy:open
```

### Report & Screenshot Locations
- **HTML Report:** `cypress-automation/cypress/reports/index.html`
- **Failure Screenshots:** `cypress-automation/cypress/screenshots/` (captured automatically when `screenshotOnRunFailure: true`)
