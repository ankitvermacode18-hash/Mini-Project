import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Navbar from "../components.jsx";
import { Footer } from "../components.jsx";

const SVG = {
  cart: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
      ></path>
    </svg>
  ),
  trash: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      ></path>
    </svg>
  ),
};

export default function Wishlist() {
  const navigate = useNavigate();
  const {
    wishlist,
    addToCart,
    toggleWishlist,
    removeFromCart,
    cart,
    isInCart,
    getProductById,
  } = useStore();

  const wishlistItems = Array.from(wishlist).map((id) => {
    const p = getProductById(id);
    return { id, product: p };
  });

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">My Wishlist</h1>
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center max-w-md mx-auto my-8">
            <div className="w-16 h-16 mx-auto mb-4 text-slate-300 flex items-center justify-center">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                ></path>
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">Your wishlist is empty</h2>
            <p className="text-slate-500 text-sm mb-6">
              Looks like you haven't saved any products to your wishlist yet.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center bg-teal-700 hover:bg-teal-800 text-white font-medium px-6 py-2.5 rounded-md transition text-sm"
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
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6">My Wishlist</h1>

        <div id="wishlist-container">
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden shadow-sm">
            {wishlistItems.map(({ id, product: p }) => {
              if (!p) return null;
              const inCart = isInCart(p.id);
              return (
                <div key={p.id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 justify-between">
                  <div className="flex items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white border border-slate-200 rounded p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={p.thumbnail}
                        alt={p.title}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${p.id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-teal-700 line-clamp-2 transition"
                        title={p.title}
                      >
                        {p.title}
                      </Link>
                      <p className="text-sm font-bold text-slate-900 mt-1">
                        ${(p.price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(p.id, 1);
                        toggleWishlist(p.id);
                        navigate("/cart");
                      }}
                      className={`wishlist-add-cart-btn inline-flex items-center justify-center gap-1.5 font-medium py-2 px-4 rounded transition shadow-sm ${
                        inCart ? "bg-teal-700 hover:bg-teal-800 text-white" : "bg-white text-slate-900 border border-slate-300 hover:bg-slate-100"
                      }`}
                    >
                      {SVG.cart}
                      <span>{inCart ? "In Cart" : "Add to Cart"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id)}
                      className="wishlist-remove-btn inline-flex items-center justify-center gap-1.5 text-slate-500 hover:text-red-600 border border-slate-300 hover:border-red-300 text-sm font-medium py-2 px-3 rounded transition"
                      title="Remove from Wishlist"
                    >
                      {SVG.trash}
                      <span>Remove from Wishlist</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
