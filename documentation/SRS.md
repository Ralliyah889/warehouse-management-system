# Software Requirements Specification (SRS)
## Warehouse Management System (ApexWMS)

**Document Version:** 1.0  
**Project Type:** B.Tech Computer Science – Software Testing & Automation Examination Project  

---

## 1. Purpose
This Software Requirements Specification defines the functional, non-functional, interface, and data requirements for **ApexWMS**, a full-stack Warehouse Management System built using React.js, Node.js, Express.js, and MongoDB. This specification serves as the baseline for all functional, end-to-end, and performance testing activities documented in the Test Plan and Traceability Matrix.

---

## 2. Scope
ApexWMS enables warehouse administrators and inventory managers to authenticate securely, monitor inventory KPIs and stock health in real time, perform complete CRUD operations on warehouse products, enforce negative-stock and mandatory-field validation, adjust stock levels with audit trails, view valuation reports, and manage warehouse alert thresholds.

---

## 3. System Users & Roles
| Role | Description | Access Scope |
|---|---|---|
| Warehouse Admin | Primary operator managing inventory, stock thresholds, and settings | Full access to all modules |
| Warehouse Manager | Operations supervisor viewing reports and adjusting stock | Full access to dashboard, inventory, stock, reports |

---

## 4. Functional Requirements

| Req ID | Module | Requirement Description |
|---|---|---|
| **FR-01** | Authentication | The system shall authenticate users via email and password on `/login` (`POST /api/auth/login`) and issue a JWT token. |
| **FR-02** | Route Protection | Unauthenticated users attempting to access protected routes (`/dashboard`, `/products`, `/stock`, `/reports`, `/settings`) shall be redirected to `/login`. |
| **FR-03** | Dashboard Overview | The dashboard shall display Total Products, Total Stock Quantity, Low Stock Products, Out of Stock Products, Inventory Overview Chart, Recent Inventory Activities, and Quick Actions. |
| **FR-04** | Add Product | Authorized users shall be able to create a new product with Name, SKU, Category, Description, Price, Stock Quantity, Low Stock Threshold, Supplier, and Warehouse Location. |
| **FR-05** | View Products | The system shall display all warehouse products in a responsive data table including SKU, Price, Stock Quantity, Status Badge, Supplier, and Created Date. |
| **FR-06** | Search & Filter Products | Users shall be able to search products dynamically by Product Name or SKU (as well as filter by Category and Stock Status). |
| **FR-07** | Update Product & Stock | Users shall be able to edit product details and update stock quantities (via Edit Product or Stock Management console) and persist changes to MongoDB. |
| **FR-08** | Delete Product | Users shall be able to delete an existing product after confirming in a confirmation dialog modal. |
| **FR-09** | Negative Stock Validation | Both frontend forms and backend APIs shall reject negative stock quantities (`< 0`) and display a clear error message without saving invalid data. |
| **FR-10** | Mandatory Fields Validation | Both frontend forms and backend APIs shall reject product submissions missing mandatory fields (`name`, `sku`, `category`, `price`, `stockQuantity`, `supplier`) and display field-level validation errors. |
| **FR-11** | Low Stock Alerts | Products with `0 < stockQuantity <= lowStockThreshold` shall display a **Low Stock** warning badge and alert banner; products with `0` stock shall display **Out of Stock**. |
| **FR-12** | Audit Activity Logging | Every product creation, update, stock change, and deletion shall record an immutable entry in the `activities` collection. |
| **FR-13** | Inventory Reports & CSV Export | Users shall be able to view valuation summaries by category, reorder lists, and export inventory records as a CSV file. |
| **FR-14** | Warehouse Settings | Users shall be able to view and update warehouse name, code, default low-stock threshold, currency, and alert toggles. |

---

## 5. Non-Functional Requirements

| Req ID | Category | Requirement |
|---|---|---|
| **NFR-01** | Performance (Load) | Product listing endpoint (`GET /api/products`) shall handle 50 concurrent users with low error rate and stable latency. |
| **NFR-02** | Performance (Stress) | Inventory search endpoint (`GET /api/products?search=...`) shall scale across stepped user concurrency (50 → 150 → 300 users) to identify throughput and latency thresholds. |
| **NFR-03** | Performance (Spike) | Inventory APIs shall handle sudden bursts (+200 concurrent users in 1 second) and recover cleanly once traffic returns to baseline. |
| **NFR-04** | Security | Passwords shall be hashed using `bcryptjs` and protected endpoints shall enforce Bearer JWT authentication. |
| **NFR-05** | Usability & Responsiveness | The UI shall provide responsive desktop/mobile navigation, loading spinners, empty states, confirmation dialogs, and toast notifications. |
| **NFR-06** | Portability & CI/CD | All components and test suites shall run on macOS and execute cleanly inside a Jenkins CI/CD pipeline. |
