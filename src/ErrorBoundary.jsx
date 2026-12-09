import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <h2>Something went wrong</h2>
          <p>Error: {String(this.state.error)}</p>
          <a href="/home">Go to Home</a>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;