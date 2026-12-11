import { SELECTORS } from './selectors';

Cypress.Commands.add('loginWithCredentials', (email, password) => {
  cy.visit('/login');
  cy.get(SELECTORS.login.heading).should('be.visible');
  cy.get(SELECTORS.login.emailInput).clear().type(email);
  cy.get(SELECTORS.login.passwordInput).clear().type(password, { log: false });
  cy.get(SELECTORS.login.submitButton).click();
});
