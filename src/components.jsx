import { Link, useLocation } from "react-router-dom";
import { useStore } from "./context/StoreContext";

const SVG = {
  store: (
    <svg
      className="w-6 h-6 text-amber-600"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
      ></path>
    </svg>
  ),
  search: (
    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      ></path>
    </svg>
  ),
  back: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M10 19l-7-7m0 0l7-7m-7 7h18"
      ></path>
    </svg>
  ),
  starFill: (
    <svg className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  ),
  starEmpty: (
    <svg className="w-5 h-5 text-slate-300 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  ),
  cartIcon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
      ></path>
    </svg>
  ),
  heartIcon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      ></path>
    </svg>
  ),
  trashIcon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      ></path>
    </svg>
  ),
};

export default function Navbar() {
  const {
    cart,
    wishlist,
    user,
    isAuthenticated,
    logout,
    authLoading,
    search,
    setSearch,
  } = useStore();
  const location = useLocation();
  const active = (path) => location.pathname === path;

  const cartCount = cart.reduce((n, item) => n + item.qty, 0);
  const wishlistCount = Array.from(wishlist).length;

  // While auth is loading, show neutral state
  if (authLoading) {
    return (
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link
            to="/home"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 shrink-0 store-brand"
          >
            {SVG.store}
            <span>Store</span>
          </Link>
          <div className="search-wrapper flex-1 max-w-md mx-2 sm:mx-6">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              {SVG.search}
            </span>
            <input
              type="text"
              id="search-input"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-10 py-2 text-sm bg-white border-none outline-none"
            />
            <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </button>
          </div>
          <nav className="flex items-center gap-4 text-sm font-medium shrink-0">
            <Link
              to="/home"
              className="nav-link px-2 py-1 rounded transition text-slate-600 hover:text-teal-700"
            >
              Home
            </Link>
          </nav>
        </div>
      </header>
    );
  }

  const userIcon = (
    <svg className="w-6 h-6 text-slate-600 hover:text-2563eb transition" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
    </svg>
  );

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link
          to="/home"
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 shrink-0 store-brand"
        >
          {SVG.store}
          <span>Store</span>
        </Link>

        {/* Search bar - Amazon/Flipkart style */}
        <div className="search-wrapper flex-1 max-w-md mx-2 sm:mx-6">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {SVG.search}
          </span>
          <input
            type="text"
            id="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-10 py-2 text-sm bg-white border-none outline-none"
          />
          <button type="button" className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
          </button>
        </div>

        <nav className="flex items-center gap-4 text-sm font-medium shrink-0">
          <Link
            to="/home"
            className={`nav-link px-2 py-1 rounded transition ${
              active("/home") ? "nav-link-active" : "text-slate-600 hover:text-2563eb"
            }`}
          >
            Home
          </Link>
              {isAuthenticated ? (
            <>
              <Link
                to="/wishlist"
                style={{ position: "relative" }}
                className={`nav-link px-2 py-1 rounded transition ${
                  active("/wishlist") ? "nav-link-active" : "text-slate-600 hover:text-2563eb"
                } flex items-center gap-1.5`}
              >
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      right: "-6px",
                      top: "-4px",
                      background: "#ef4444",
                      color: "white",
                      padding: "0 3px",
                      borderRadius: "9999px",
                      fontSize: "9px",
                      minWidth: "14px",
                      height: "14px",
                      lineHeight: "14px",
                      textAlign: "center",
                    }}
                    title="Wishlist count"
                  >
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                to="/cart"
                style={{ position: "relative" }}
                className={`nav-link px-2 py-1 rounded transition ${
                  active("/cart") ? "nav-link-active" : "text-slate-600 hover:text-2563eb"
                } flex items-center gap-1.5`}
              >
                <span>Cart</span>
                {cartCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      right: "-6px",
                      top: "-4px",
                      background: "#ef4444",
                      color: "white",
                      padding: "0 3px",
                      borderRadius: "9999px",
                      fontSize: "9px",
                      minWidth: "14px",
                      height: "14px",
                      lineHeight: "14px",
                      textAlign: "center",
                    }}
                    title="Cart count"
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  type="button"
                  className="user-icon-btn"
                  title="My Account"
                >
                  {userIcon}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="px-2 py-1 rounded text-xs font-medium text-2563eb hover:bg-slate-50 transition"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/wishlist"
                style={{ position: "relative" }}
                className="text-slate-600 hover:text-2563eb transition flex items-center gap-1.5 px-2 py-1 rounded"
              >
                <span>Wishlist</span>
                {wishlistCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      right: "-6px",
                      top: "-4px",
                      background: "#ef4444",
                      color: "white",
                      padding: "0 3px",
                      borderRadius: "9999px",
                      fontSize: "9px",
                      minWidth: "14px",
                      height: "14px",
                      lineHeight: "14px",
                      textAlign: "center",
                    }}
                    title="Wishlist count"
                  >
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                to="/cart"
                style={{ position: "relative" }}
                className="text-slate-600 hover:text-2563eb transition flex items-center gap-1.5 px-2 py-1 rounded"
              >
                <span>Cart</span>
                {cartCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      right: "-6px",
                      top: "-4px",
                      background: "#ef4444",
                      color: "white",
                      padding: "0 3px",
                      borderRadius: "9999px",
                      fontSize: "9px",
                      minWidth: "14px",
                      height: "14px",
                      lineHeight: "14px",
                      textAlign: "center",
                    }}
                    title="Cart count"
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  to="/"
                  className="text-xs font-medium text-slate-600 hover:text-2563eb transition px-2 py-1 rounded hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="text-xs font-medium text-white bg-2563eb hover:bg-1d4ed8 transition px-3 py-1 rounded"
                >
                  Signup
                </Link>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer-section">
      <div className="container mx-auto px-4 text-center text-sm text-slate-500 py-6">
        <p>© 2026 Store. All rights reserved.</p>
      </div>
    </footer>
  );
}

export function ProductCard({ product, onAddToCart, onToggleWishlist, isInWishlist }) {
  return (
    <article className="product-card group">
      <div className="product-card-image">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <span className="product-card-category">
          {product.category}
        </span>
        <h2
          className="product-card-title"
          title={product.title}
        >
          {product.title}
        </h2>
        <div className="mt-2">
          <span className="product-card-price">
            ${product.price.toFixed(2)}
          </span>
        </div>
        <Link
          to={`/product/${product.id}`}
          className="mt-3 block w-full text-center bg-amber-600 hover:bg-amber-500 text-slate-950 text-sm font-medium py-2 px-4 rounded transition shadow-sm"
        >
          View Details
        </Link>
      </div>
      <div className="product-card-actions p-3">
        <button
          type="button"
          onClick={() => onAddToCart(product.id, 1)}
          className="product-card-btn"
        >
          {SVG.cartIcon}
          <span>Add to Cart</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          className={`product-card-wishlist ${isInWishlist ? "active" : ""}`}
          title={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
          aria-label={isInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          {SVG.heartIcon}
        </button>
      </div>
    </article>
  );
}
