import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            padding: 'var(--space-xl)',
            fontFamily: 'var(--font-family)',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-lg)',
            }}
          >
            Something went wrong
          </p>
          <a
            href="/"
            style={{
              fontSize: 'var(--text-base)',
              color: 'var(--color-accent)',
              textDecoration: 'none',
              minHeight: 'var(--touch-target-min)',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Return to Gallery
          </a>
        </div>
      );
    }

    return this.props.children;
  }
}
