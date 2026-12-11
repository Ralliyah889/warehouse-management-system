export const SELECTORS = {
  login: {
    heading: '[data-testid="login-heading"]',
    emailInput: '[data-testid="login-email-input"]',
    passwordInput: '[data-testid="login-password-input"]',
    submitButton: '[data-testid="login-submit-btn"]',
    errorAlert: '[data-testid="login-error"]',
  },
  dashboard: {
    heading: '[data-testid="dashboard-heading"]',
    totalProductsCard: '[data-testid="kpi-total-products"]',
    totalStockCard: '[data-testid="kpi-total-stock"]',
    lowStockCard: '[data-testid="kpi-low-stock"]',
    outOfStockCard: '[data-testid="kpi-out-of-stock"]',
    inventoryChart: '[data-testid="inventory-chart"]',
    recentActivities: '[data-testid="recent-activities"]',
    sidebarUserName: '[data-testid="sidebar-user-name"]',
    logoutButton: '[data-testid="nav-logout"]',
  },
  toast: '[data-testid="toast-notification"]',
};
