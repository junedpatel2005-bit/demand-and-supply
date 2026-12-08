import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Roadmap application error:', error, info.componentStack);
  }

  private handleReload = (): void => {
    this.setState({ errorMessage: null });
  };

  public override render(): ReactNode {
    if (this.state.errorMessage) {
      return (
        <div className="error-fallback" role="alert">
          <div className="error-card">
            <AlertTriangle size={16} strokeWidth={1.5} className="error-icon" />
            <h2>3D roadmap unavailable</h2>
            <p>{this.state.errorMessage}</p>
            <button type="button" className="btn-primary" onClick={this.handleReload}>
              <RotateCcw size={16} strokeWidth={1.5} />
              Retry scene
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
