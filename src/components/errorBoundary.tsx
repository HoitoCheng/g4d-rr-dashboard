import React from "react";
import i18n from "@/i18n/config";

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            background: "#fff5e8",
            padding: 40,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: "#ea580c", marginBottom: 8 }}>
            {i18n.t("errorBoundary.title", "Something went wrong")}
          </div>
          <pre
            style={{
              fontSize: 12,
              color: "#64748b",
              maxWidth: 500,
              overflow: "auto",
              textAlign: "center",
            }}
          >
            {this.state.error?.message}
          </pre>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              marginTop: 16,
              padding: "8px 20px",
              border: "1px solid #ea580c",
              borderRadius: 4,
              background: "transparent",
              color: "#ea580c",
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            {i18n.t("errorBoundary.retry", "Retry")}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
