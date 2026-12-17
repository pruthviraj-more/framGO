import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';
import { logger } from '../../utils/logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('ErrorBoundary', 'React lifecycle crash caught', error, {
      componentStack: errorInfo.componentStack,
    });
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-dim flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-card p-8 rounded-lg border border-surface-border text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-full bg-red-100 mx-auto flex items-center justify-center text-red-600">
              <AlertOctagon className="w-8 h-8" />
            </div>
            <h2 className="font-sans font-black text-xl uppercase tracking-tight text-onyx">
              Something went wrong
            </h2>
            <p className="font-sans text-xs text-surface-textMuted leading-relaxed">
              The page ran into a problem. Your data is safe. Please reload the page.
            </p>
            {this.state.error && (
              <pre className="p-3 bg-surface-dim text-left font-mono text-[11px] text-red-700 rounded overflow-x-auto border border-surface-border">
                {this.state.error.message}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="bg-onyx text-lime-primary hover:bg-onyx-card px-5 py-2.5 rounded font-mono text-xs uppercase font-bold transition-colors inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

