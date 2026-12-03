/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Drag the subject onto `targetSelector` using real HTML5 drag events
       * (what react-dnd's HTML5Backend listens for).
       * @example cy.contains('button', 'Text').dragTo('[data-testid="canvas"]')
       */
      dragTo(targetSelector: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add('dragTo', { prevSubject: 'element' }, (subject, targetSelector: string) => {
  const dataTransfer = new DataTransfer();
  cy.wrap(subject).trigger('dragstart', { dataTransfer });
  cy.get(targetSelector)
    .trigger('dragenter', { dataTransfer })
    .trigger('dragover', { dataTransfer })
    .trigger('drop', { dataTransfer });
  cy.wrap(subject).trigger('dragend', { dataTransfer });
  return cy.wrap(subject);
});

export {};
