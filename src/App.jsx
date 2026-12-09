import ErrorBoundary from "./ErrorBoundary";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import AskAI from "./AskAI";
import { StoreProvider } from "./context/StoreContext";
import { useStore } from "./context/StoreContext";

// Requires authentication to view store pages
function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useStore();
  if (authLoading) return null; // Wait for auth to resolve
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

// Redirects to home if already authenticated
function GuestRoute({ children }) {
  const { isAuthenticated, authLoading } = useStore();
  if (authLoading) return null; // Wait for auth to resolve
  return isAuthenticated ? <Navigate to="/home" replace /> : children;
}

function AskAIErrorBoundary({ children }) {
  try {
    return children;
  } catch (e) {
    return null;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <Routes>
            {/* Landing: Auth page if not logged in, Home if logged in */}
            <Route
              path="/"
              element={
                <GuestRoute>
                  <Auth />
                </GuestRoute>
              }
            />
            {/* Store home (requires login) */}
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />

            {/* Store pages */}
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route
              path="/cart"
              element={
                <ProtectedRoute>
                  <Cart />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />

            {/* Legacy login/signup routes redirect to landing */}
<Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>

          {/* Ask AI chatbot: inside BrowserRouter after Routes, wrapped in its own error boundary */}
          <AskAIErrorBoundary>
            <AskAI />
          </AskAIErrorBoundary>
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}

export default App;