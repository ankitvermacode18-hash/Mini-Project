import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { fetchProductById, formatPrice, formatCategory } from "../data/api";
import Navbar from "../components.jsx";
import { Footer } from "../components.jsx";

const SVG = {
  back: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
    </svg>
  ),
  minus: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4"></path>
    </svg>
  ),
  plus: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
    </svg>
  ),
};

const starFill = (
  <svg className="w-5 h-5 text-amber-400 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const starEmpty = (
  <svg className="w-5 h-5 text-slate-300 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    cart,
    isInCart,
    changeQty,
  } = useStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchProductById(Number(id));
        if (!cancelled) {
          setProduct(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-20 text-center">
          <div className="animate-pulse text-slate-400 text-lg">Loading product...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">Product not found</h1>
          <p className="text-slate-500 mb-6">{error}</p>
          <Link to="/home" className="bg-2563eb hover:bg-1d4ed8 text-white font-medium px-6 py-2.5 rounded-md transition text-sm inline-flex items-center gap-2">
            Back to Products
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const inCart = isInCart(product.id);
  const cartItem = cart.find((c) => c.productId === product.id);
  const qty = cartItem ? cartItem.qty : 1;
  const rating = product.rating || 0;
  const filledStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - filledStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans antialiased">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <Link
            to="/home"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-2563eb transition"
          >
            {SVG.back}
            <span>Back to Products</span>
          </Link>
        </div>

        <div id="product-detail-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="product-detail-image-container">
              <img
                src={product.thumbnail}
                alt={product.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="flex flex-col">
              <div>
                <span className="inline-block text-xs font-semibold text-2563eb uppercase tracking-wider mb-2">
                  {formatCategory(product.category)}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-3">
                {product.title}
              </h1>

              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
                  {Array.from({ length: filledStars }).map((_, i) => (
                    <svg key={i} className="product-detail-rating-stars w-5 h-5 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                  {hasHalfStar && <svg className="product-detail-rating-stars w-5 h-5 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>}
                  {Array.from({ length: emptyStars }).map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-slate-300 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="ml-2 text-sm text-slate-500 font-medium">
                  {rating} ({product.reviews?.length || 0} reviews)
                </span>
              </div>

              <div className="mb-6">
                <span className="product-detail-price">
                  ${formatPrice(product.price)}
                </span>
              </div>

              <div className="border-t border-b border-slate-200 py-6 mb-6">
                <p className="product-detail-description">
                  {product.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
                <div className="product-detail-qty-controls">
                  <button
                    type="button"
                    id="qty-minus"
                    onClick={() => changeQty(product.id, -1)}
                    className="product-detail-qty-btn"
                    aria-label="Decrease quantity"
                    disabled={!inCart || qty <= 1}
                  >
                    {SVG.minus}
                  </button>
                  <span id="qty-value" className="product-detail-qty-value">
                    {inCart ? qty : 1}
                  </span>
                  <button
                    type="button"
                    id="qty-plus"
                    onClick={() => changeQty(product.id, 1)}
                    className="product-detail-qty-btn"
                    aria-label="Increase quantity"
                    disabled={!inCart}
                  >
                    {SVG.plus}
                  </button>
                </div>

                <button
                  type="button"
                  id="add-to-cart-btn"
                  onClick={() => addToCart(product.id, 1)}
                  className="product-detail-btn product-detail-btn-add"
                >
                  {inCart ? "In Cart" : "Add to Cart"}
                </button>

                <button
                  type="button"
                  id="add-to-wishlist-btn"
                  onClick={() => toggleWishlist(product.id)}
                  className={`product-detail-btn product-detail-btn-wishlist ${isInWishlist(product.id) ? "active" : ""}`}
                >
                  <svg id="wishlist-btn-icon" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    ></path>
                  </svg>
                  <span id="wishlist-btn-text">
                    {isInWishlist(product.id) ? "Added to Wishlist" : "Add to Wishlist"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
