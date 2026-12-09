import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatPrice } from "../data/api";
import Navbar from "../components.jsx";
import { Footer } from "../components.jsx";

const SVG = {
  cart: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
      ></path>
    </svg>
  ),
  minus: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path>
    </svg>
  ),
  plus: (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
    </svg>
  ),
  heart: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      ></path>
    </svg>
  ),
  trash: (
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

export default function Cart() {
  const navigate = useNavigate();
  const {
    cart,
    changeQty,
    removeFromCart,
    toggleWishlist,
    isInWishlist,
    addToCart,
    clearCart,
    getProductById,
    products,
  } = useStore();

  // Build cart items from cart state + product data
  const cartItems = cart.map((item) => {
    const p = getProductById(item.productId);
    return { ...item, product: p, found: !!p };
  });

  // Calculate total from cartItems product data
  const total = cartItems.reduce(
    (sum, item) => sum + (item.product ? item.product.price * item.qty : 0),
    0
  );

  // Show empty cart if no items
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">Shopping Cart</h1>
          <div className="cart-empty-state">
            <div className="cart-empty-icon">
              {SVG.cart}
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 text-sm mb-6">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link
              to="/home"
              className="inline-flex items-center justify-center bg-2563eb hover:bg-1d4ed8 text-white font-medium px-6 py-2.5 rounded-md transition text-sm"
            >
              Start Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">Shopping Cart</h1>

        <div id="cart-container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              {cartItems.map((item) => {
                const { product, found } = item;
                if (!found) {
                  // Product not found - show error row with Remove button
                  return (
                    <div
                      key={item.productId}
                      className="cart-item-card p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 justify-between border-b border-slate-200 last:border-0"
                    >
                      <div className="flex items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                        <div>
                          <h3 className="font-medium text-slate-900">Product Not Found</h3>
                          <p className="text-slate-500 text-sm">Could not load product details</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 w-full sm:w-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="cart-remove-btn text-slate-400 hover:text-red-600 p-1.5 rounded transition"
                          title="Remove from cart"
                        >
                          {SVG.trash}
                        </button>
                      </div>
                    </div>
                  );
                }
                const p = item.product;
                const lineTotal = formatPrice(p.price * item.qty);
                return (
                  <div
                    key={p.id}
                    className="cart-item-card p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 justify-between border-b border-slate-200 last:border-0"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                      <div className="cart-item-image">
                        <img
                          src={p.thumbnail}
                          alt={p.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${p.id}`}
                          className="text-sm font-semibold text-slate-900 hover:text-2563eb transition line-clamp-2"
                          title={p.title}
                        >
                          {p.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatPrice(p.price)} each
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 w-full sm:w-auto shrink-0">
                      <div className="flex items-center border border-slate-300 rounded bg-white">
                        <button
                          type="button"
                          onClick={() => changeQty(p.id, -1)}
                          className="cart-qty-btn"
                          aria-label="Decrease quantity"
                          disabled={item.qty <= 1}
                        >
                          {SVG.minus}
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-slate-800 select-none">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQty(p.id, 1)}
                          className="cart-qty-btn"
                          aria-label="Increase quantity"
                        >
                          {SVG.plus}
                        </button>
                      </div>
                      <div className="w-20 text-right">
                        <span className="cart-item-total">
                          ${lineTotal}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        className={`cart-wishlist-btn p-1.5 rounded transition ${
                          isInWishlist(p.id) ? "text-2563eb bg-eff6ff border border-2563eb" : "text-slate-400 hover:text-2563eb border border-slate-300"}
                        `}
                        title="Add to Wishlist"
                        aria-label="Add to Wishlist"
                      >
                        {SVG.heart}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(p.id)}
                        className="cart-remove-btn text-slate-400 hover:text-red-600 p-1.5 rounded transition"
                        title="Remove from cart"
                        aria-label="Remove item"
                      >
                        {SVG.trash}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="cart-order-summary sticky top-24">
          <div className="cart-summary-title">Order Summary</div>
          <div className="cart-summary-row">
            <span>Total Amount</span>
            <span className="cart-summary-total">
              ${formatPrice(total)}
            </span>
          </div>

          <button
            type="button"
            id="checkout-btn"
            onClick={() => {
              alert("Proceeding to checkout (demo).");
              clearCart();
              navigate("/home");
            }}
            className="cart-btn-checkout"
          >
            Proceed to Checkout
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}