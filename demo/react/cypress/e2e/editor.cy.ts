/// <reference types="cypress" />

describe('Editor loads with no API key, CDN or network', () => {
  it('renders the editor straight away (no loading or key-validation screen)', () => {
    cy.visit('/');
    cy.get('[data-testid="email-editor"]', { timeout: 5000 }).should('be.visible');
    cy.get('[data-testid="canvas"]').should('be.visible');
    cy.contains(/Loading Kaptha Email Editor|Validating API key|API Key Validation Failed/).should('not.exist');
  });

  it('makes no requests to Kaptha servers and injects no CDN assets', () => {
    let kapthaRequests = 0;
    cy.intercept({ url: /kaptha\.(com|dev)/ }, (req) => {
      kapthaRequests += 1;
      req.destroy();
    });

    cy.visit('/');
    cy.get('[data-testid="email-editor"]').should('be.visible');
    cy.get('script[src*="code.kaptha.dev"], link[href*="code.kaptha.dev"]').should('not.exist');
    // Give any background request a chance to fire
    cy.wait(1000).then(() => expect(kapthaRequests, 'requests to kaptha.com/.dev').to.eq(0));
  });

  it('loads without console errors', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        cy.spy(win.console, 'error').as('consoleError');
      },
    });
    cy.get('[data-testid="email-editor"]').should('be.visible');
    cy.get('@consoleError').should('not.have.been.called');
  });

  it('injects the editor styles', () => {
    cy.visit('/');
    cy.get('[data-testid="email-editor"]').should('be.visible');
    cy.document().then((doc) => {
      const css = Array.from(doc.querySelectorAll('style'))
        .map((s) => s.textContent || '')
        .join('');
      expect(css).to.contain('--eb-radius');
    });
  });
});

describe('Toolbar and chrome', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('[data-testid="email-editor"]').should('be.visible');
  });

  it('lists the core element types', () => {
    ['Text', 'Button', 'Image', 'Divider', 'Spacer', 'Social', 'HTML'].forEach((label) => {
      cy.get('[data-testid="component-panel"]').contains('button', label).should('exist');
    });
  });

  it('has viewport switcher and undo/redo', () => {
    cy.get('button[title="Desktop"]').should('exist');
    cy.get('button[title="Tablet"]').should('exist');
    cy.get('button[title="Mobile"]').should('exist');
    cy.get('button[title^="Undo"]').should('exist');
    cy.get('button[title^="Redo"]').should('exist');
  });

  it('shows custom blocks passed as props', () => {
    cy.get('button[title="Custom Blocks"]').click();
    cy.contains('Hero Section').should('exist');
    cy.contains('Promo Banner').should('exist');
  });

  it('opens the export modal even when the design is empty', () => {
    cy.contains('button', 'Export').click();
    cy.contains(/html|mjml/i).should('be.visible');
  });

  it('stays usable when the viewport changes', () => {
    cy.viewport(768, 1024);
    cy.get('[data-testid="email-editor"]').should('be.visible');
    cy.viewport(1280, 720);
    cy.get('[data-testid="canvas"]').should('be.visible');
  });
});

describe('Building an email', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.get('[data-testid="email-editor"]').should('be.visible');
    cy.get('[data-testid="component-count"]').should('have.text', '0');
  });

  it('adds a Text component by drag and drop and fires onDesignChange', () => {
    cy.get('[data-testid="component-panel"]').contains('button', 'Text').dragTo('[data-testid="canvas"]');
    cy.get('[data-testid="component-count"]').should('have.text', '1');
    cy.get('[data-testid="canvas"]').contains('Enter your text here').should('exist');
  });

  it('exports HTML through the component ref', () => {
    cy.get('[data-testid="component-panel"]').contains('button', 'Text').dragTo('[data-testid="canvas"]');
    cy.get('[data-testid="component-count"]').should('have.text', '1');
    cy.get('[data-testid="demo-export"]').click();
    cy.get('[data-testid="exported-html"]')
      .invoke('text')
      .should('contain', '<!DOCTYPE html')
      .and('contain', 'Enter your text here');
  });

  it('adds a Social block with visible icons and exports MJML-standard icon images', () => {
    cy.get('[data-testid="component-panel"]').contains('button', 'Social').dragTo('[data-testid="canvas"]');
    cy.get('[data-testid="component-count"]').should('have.text', '1');
    cy.get('[data-testid="canvas"] a[href="https://facebook.com"] svg').should('exist');
    cy.get('[data-testid="canvas"] a[href="https://instagram.com"] svg').should('exist');
    cy.get('[data-testid="demo-export"]').click();
    cy.get('[data-testid="exported-html"]')
      .invoke('text')
      .should('contain', 'ico-social/facebook.png')
      .and('not.contain', 'icons8');
  });

  it('supports undo after adding a component', () => {
    cy.get('[data-testid="component-panel"]').contains('button', 'Text').dragTo('[data-testid="canvas"]');
    cy.get('[data-testid="component-count"]').should('have.text', '1');
    cy.get('button[title^="Undo"]').click();
    cy.get('[data-testid="component-count"]').should('have.text', '0');
  });
});
