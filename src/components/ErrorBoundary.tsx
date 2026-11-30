import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false, message: '' };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F1EA] text-[#141516] flex items-center justify-center p-6 font-sans">
          <div className="max-w-lg w-full bg-white border border-stone-300 p-8 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-700">
              Connection Notice
            </p>
            <h1 className="text-2xl font-display font-bold uppercase text-stone-900">
              Unable to Load RideHard Data
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              We ran into an issue connecting to the database. Please reload the page or check your Firebase configuration.
            </p>
            <p className="text-xs font-mono text-stone-500 bg-stone-100 p-3 border border-stone-200 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-[#276E40] hover:bg-[#1E5431] text-white text-xs font-semibold px-5 py-2.5 cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
