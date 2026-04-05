import { ErrorBoundary } from './ErrorBoundary';

function ThrowingComponent() {
  throw new Error('Test error');
}

function SafeComponent() {
  return <p>Everything is fine</p>;
}

describe('ErrorBoundary', () => {
  it('renders children when no error', () => {
    cy.mount(
      <ErrorBoundary>
        <SafeComponent />
      </ErrorBoundary>
    );
    cy.contains('Everything is fine').should('be.visible');
  });

  it('renders fallback when child throws', () => {
    // Suppress React error boundary console output in test
    cy.on('uncaught:exception', () => false);
    cy.mount(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    cy.contains('Something went wrong').should('be.visible');
  });

  it('shows Return to Gallery link in fallback', () => {
    cy.on('uncaught:exception', () => false);
    cy.mount(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    cy.contains('Return to Gallery').should('be.visible');
    cy.contains('Return to Gallery').should('have.attr', 'href', '/');
  });
});
