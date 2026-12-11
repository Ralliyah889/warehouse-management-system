import { SELECTORS } from '../support/selectors';

describe('TC07 - Warehouse Management System Login Validation', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('TC07: Should authenticate with valid demo credentials and display the warehouse dashboard', () => {
    cy.intercept('POST', '**/api/auth/login').as('loginRequest');
    cy.intercept('GET', '**/api/dashboard').as('dashboardRequest');

    cy.fixture('credentials').then((creds) => {
      const email = Cypress.env('ADMIN_EMAIL') || creds.admin.email;
      const password = Cypress.env('ADMIN_PASSWORD') || creds.admin.password;

      // 1. Open login page
      cy.visit('/login');
      cy.url().should('include', '/login');
      cy.get(SELECTORS.login.heading)
        .should('be.visible')
        .and('contain.text', 'Sign in to ApexWMS');

      // 2. Enter valid demo credentials
      cy.get(SELECTORS.login.emailInput).clear().type(email);
      cy.get(SELECTORS.login.passwordInput).clear().type(password, { log: false });

      // 3. Click Login
      cy.get(SELECTORS.login.submitButton).click();

      // 4. Verify successful authentication (HTTP 200 + redirect + JWT stored)
      cy.wait('@loginRequest').then((interception) => {
        expect(interception.response.statusCode).to.eq(200);
        expect(interception.response.body).to.have.property('success', true);
        expect(interception.response.body).to.have.property('token').and.be.a('string');
      });

      // 5. Verify dashboard redirect and retryable JWT storage check
      cy.url().should('include', '/dashboard');
      cy.window()
        .its('localStorage')
        .invoke('getItem', 'wms_token')
        .should('be.a', 'string')
        .and('not.be.empty');
      cy.wait('@dashboardRequest').its('response.statusCode').should('eq', 200);

      cy.get(SELECTORS.dashboard.heading)
        .should('be.visible')
        .and('contain.text', 'Warehouse Overview');
      cy.get(SELECTORS.dashboard.sidebarUserName)
        .should('be.visible')
        .and('contain.text', creds.admin.expectedName);
      cy.get(SELECTORS.dashboard.totalProductsCard).should('be.visible');
      cy.get(SELECTORS.dashboard.totalStockCard).should('be.visible');
      cy.get(SELECTORS.dashboard.lowStockCard).should('be.visible');
      cy.get(SELECTORS.dashboard.outOfStockCard).should('be.visible');
      cy.get(SELECTORS.dashboard.inventoryChart).should('be.visible');
      cy.get(SELECTORS.dashboard.recentActivities).should('be.visible');
    });
  });
});
