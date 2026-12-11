# Test Cases Specification
## Warehouse Management System (ApexWMS)

This document details all automated and verification test cases executed against **ApexWMS**.

---

## Automated UI & E2E Test Cases

### TC01 – Add a New Product
- **Test Case ID:** `TC01`
- **Testing Tool:** Selenium WebDriver + TestNG (`AddProductTest.java`)
- **Description:** Verify that an authorized operator can add a new product with valid details and see it listed in the inventory table.
- **Preconditions:**
  1. MongoDB, Express Backend (`:5001`), and React Frontend (`:3000`) are running.
  2. Operator logs in with valid credentials (`admin@wms.com`).
- **Test Steps:**
  1. Navigate to **Products / Inventory** from the sidebar.
  2. Click the **Add Product** button (`#add-product-btn`).
  3. Fill in Product Name, unique SKU (`WMS-TC01-<suffix>`), Category (`Electronics`), Supplier (`Honeywell Scanning Co.`), Unit Price (`325.50`), Stock Quantity (`25`), and Description.
  4. Click **Create Product** (`#submit-product-btn`).
  5. Search the inventory table for the created SKU.
- **Expected Result:** Product is persisted in MongoDB, user is redirected to `/products`, and the created SKU appears in the table with stock `25`.
- **Actual Result:** Product appeared in the inventory table with matching name, SKU, and stock quantity `25`.
- **Status:** **PASS**

---

### TC02 – Search for a Product
- **Test Case ID:** `TC02`
- **Testing Tool:** Selenium WebDriver + TestNG (`SearchProductTest.java`)
- **Description:** Verify that searching inventory by existing SKU or Product Name accurately filters the product table.
- **Preconditions:**
  1. User is logged in.
  2. Seeded product `Industrial Barcode Scanner Pro` (`WMS-EL-1001`) exists in MongoDB.
- **Test Steps:**
  1. Navigate to **Products / Inventory**.
  2. Enter `WMS-EL-1001` into `#product-search-input` and wait for filtered results.
  3. Verify `WMS-EL-1001` and `Industrial Barcode Scanner Pro` are displayed.
  4. Enter `Industrial Barcode Scanner Pro` into `#product-search-input`.
  5. Verify exactly 1 matching row (`WMS-EL-1001`) is displayed.
- **Expected Result:** Search filters the table cleanly by both SKU and Product Name.
- **Actual Result:** Matching row (`WMS-EL-1001` / `Industrial Barcode Scanner Pro`) appeared accurately for both searches.
- **Status:** **PASS**

---

### TC03 – Update Product Stock Quantity
- **Test Case ID:** `TC03`
- **Testing Tool:** Selenium WebDriver + TestNG (`UpdateStockTest.java`)
- **Description:** Verify that editing an existing product's stock quantity updates and persists the new quantity.
- **Preconditions:**
  1. User is logged in.
  2. Test product (`WMS-TC03-<suffix>`) exists with initial stock quantity `15`.
- **Test Steps:**
  1. Search for `WMS-TC03-<suffix>` on **Products / Inventory**.
  2. Verify initial stock displayed is `15`.
  3. Click the **Edit** button on the matching row.
  4. Update `#product-stock` from `15` to `48`.
  5. Click **Save Changes** (`#save-product-btn`).
  6. Re-search for the SKU on **Products / Inventory**.
- **Expected Result:** Updated stock quantity `48` is persisted and displayed in the table.
- **Actual Result:** Stock quantity updated from `15` to `48` and displayed accurately after save.
- **Status:** **PASS**

---

### TC04 – Delete a Product
- **Test Case ID:** `TC04`
- **Testing Tool:** Selenium WebDriver + TestNG (`DeleteProductTest.java`)
- **Description:** Verify that an operator can delete an existing product via the confirmation dialog and confirm removal.
- **Preconditions:**
  1. User is logged in.
  2. Disposable test product (`WMS-TC04-<suffix>`) exists in inventory.
- **Test Steps:**
  1. Search for `WMS-TC04-<suffix>` on **Products / Inventory**.
  2. Click the **Delete** button on the matching row.
  3. Wait for `#delete-confirm-modal` and click **Confirm Delete** (`#confirm-delete-btn`).
  4. Observe inventory table and empty state.
- **Expected Result:** Product is removed from MongoDB and no longer appears in the inventory table.
- **Actual Result:** Confirmation modal deleted the product, removed the row, and displayed the empty state for that SKU search.
- **Status:** **PASS**

---

### TC05 – Validate Negative Stock Quantity
- **Test Case ID:** `TC05`
- **Testing Tool:** Selenium WebDriver + TestNG (`NegativeStockTest.java`)
- **Description:** Verify that negative stock quantities are rejected with an explicit validation message and not saved.
- **Preconditions:** User is logged in and navigates to **Add Product**.
- **Test Steps:**
  1. Enter valid Name, unique SKU (`WMS-TC05-<suffix>`), Category, Supplier, and Price.
  2. Enter `-10` into Stock Quantity (`#product-stock`).
  3. Click **Create Product**.
  4. Inspect validation error message (`[data-testid='error-stockQuantity']` and `#form-error-banner`).
  5. Navigate to **Products / Inventory** and search for `WMS-TC05-<suffix>`.
- **Expected Result:** Form displays `"Stock quantity cannot be negative"`, submission is blocked, and product is not created.
- **Actual Result:** Validation message `"Stock quantity cannot be negative"` appeared and the SKU was absent from inventory.
- **Status:** **PASS**

---

### TC06 – Validate Mandatory Product Fields
- **Test Case ID:** `TC06`
- **Testing Tool:** Selenium WebDriver + TestNG (`MandatoryFieldsTest.java`)
- **Description:** Verify that submitting the Add Product form with empty mandatory fields triggers field-level validation messages.
- **Preconditions:** User is logged in and navigates to **Add Product**.
- **Test Steps:**
  1. Open `/products/add`.
  2. Leave Product Name, SKU, Category, Supplier, Price, and Stock Quantity empty.
  3. Click **Create Product** (`#submit-product-btn`).
  4. Verify validation error messages appear under each mandatory field.
- **Expected Result:** Field validation messages appear for all 6 mandatory fields and form submission does not navigate away.
- **Actual Result:** All 6 mandatory error messages (`Product name is required`, `SKU / Product ID is required`, `Category is required`, `Supplier is required`, `Price is required`, `Stock quantity is required`) appeared and creation was prevented.
- **Status:** **PASS**

---

### TC07 – Login Validation
- **Test Case ID:** `TC07`
- **Testing Tool:** Cypress (`cypress/e2e/login.cy.js`)
- **Description:** Verify that entering seeded demo credentials authenticates the user, issues a JWT token, and loads the warehouse dashboard.
- **Preconditions:** Frontend (`:3000`) and Backend (`:5001`) are live and demo user `admin@wms.com` exists.
- **Test Steps:**
  1. Visit `/login` and verify login heading is visible.
  2. Enter `admin@wms.com` and `Admin@123`.
  3. Click **Sign In to Dashboard** (`[data-testid='login-submit-btn']`).
  4. Intercept `POST /api/auth/login` and `GET /api/dashboard`.
  5. Verify JWT token in `localStorage` and dashboard KPIs/charts visibility.
- **Expected Result:** HTTP 200 returned from `/api/auth/login`, redirect to `/dashboard`, and KPI cards + Inventory Chart + Recent Activities displayed.
- **Actual Result:** Authenticated cleanly (`200 OK`), stored `wms_token`, redirected to `/dashboard`, and rendered all dashboard widgets.
- **Status:** **PASS**
