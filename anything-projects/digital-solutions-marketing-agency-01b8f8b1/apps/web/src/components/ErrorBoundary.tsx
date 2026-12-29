// @ts-nocheck
"use client";
import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);

    // Log additional debugging info for production
    console.error("Error stack:", error.stack);
    console.error("Component stack:", errorInfo.componentStack);
    console.error("Environment:", process.env.NODE_ENV);

    this.setState({
      error,
      errorInfo,
    });
  }

  render() {
    if (this.state.hasError) {
      const isDev = process.env.NODE_ENV === "development";

      return (
        <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center px-4">
          <div className="text-center max-w-2xl">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.732 8.5c-.77.833-.23 2.5 1.732 2.5z"
                />
              </svg>
            </div>

            <h1 className="text-4xl font-bold text-white mb-4">
              Oops! Something Went Wrong
            </h1>

            <p className="text-white/80 mb-6 text-lg">
              We encountered an unexpected error. This usually happens during
              site updates.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button
                onClick={() => window.location.reload()}
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
              >
                Refresh Page
              </button>

              <button
                onClick={() => (window.location.href = "/")}
                className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
              >
                Go Home
              </button>
            </div>

            {isDev && this.state.error && (
              <details className="text-left bg-red-900/20 border border-red-500/30 rounded-lg p-4 mt-6">
                <summary className="text-red-400 font-semibold cursor-pointer mb-2">
                  Debug Information (Development Mode)
                </summary>
                <div className="text-red-300 text-sm space-y-2">
                  <div>
                    <strong>Error:</strong> {this.state.error.message}
                  </div>
                  {this.state.error.stack && (
                    <div>
                      <strong>Stack:</strong>
                      <pre className="mt-1 text-xs overflow-auto">
                        {this.state.error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            {!isDev && (
              <div className="text-sm text-white/60 bg-white/5 rounded-lg p-4">
                <p>Error ID: {Date.now()}</p>
                <p>If this problem persists, please contact support.</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
