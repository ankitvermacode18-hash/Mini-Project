import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";
import { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } from "../lib/supabaseConfig";
import {
  fetchProducts,
  fetchCategories,
  fetchProductById,
  formatPrice,
  formatCategory,
} from "../data/api";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([{ name: "All", slug: "all" }]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Auth state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Cart state (synced with localStorage / Supabase)
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("cart_items");
    return saved ? JSON.parse(saved) : [];
  });
  // Wishlist state (synced with localStorage / Supabase)
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("wishlist_items");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  // Check if Supabase is configured
  const supabaseConfigured =
    VITE_SUPABASE_URL &&
    VITE_SUPABASE_ANON_KEY &&
    !VITE_SUPABASE_URL.includes("your-");

  // Load products and categories from dummyjson API
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
          fetchProducts(),
          fetchCategories(),
        ]);
        if (!cancelled) {
          setProducts(productsData);
          setCategories([{ name: "All", slug: "all" }, ...categoriesData]);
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
  }, []);

  // Listen to auth state changes (only if Supabase configured)
  useEffect(() => {
    if (!supabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setAuthLoading(false);
        if (session?.user) {
          setUser(session.user);
          await loadCart();
          await loadWishlist();
        } else {
          // Don't clear user if store_user exists in localStorage
          const saved = localStorage.getItem("store_user");
          if (!saved) {
            setUser(null);
            setCart([]);
            setWishlist(new Set());
          }
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [supabaseConfigured]);

  // Load cart from Supabase
  const loadCart = useCallback(async () => {
    if (!user || !supabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", user.id);
      if (!error && data) {
        setCart(data.map((item) => ({ productId: item.product_id, qty: item.quantity })));
      }
    } catch (err) {
      console.error("Error loading cart:", err);
    }
  }, [user, supabaseConfigured]);

  // Load wishlist from Supabase
  const loadWishlist = useCallback(async () => {
    if (!user || !supabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", user.id);
      if (!error && data) {
        setWishlist(new Set(data.map((item) => item.product_id)));
      }
    } catch (err) {
      console.error("Error loading wishlist:", err);
    }
  }, [user, supabaseConfigured]);

  // Restore user on app load: Supabase session first, then localStorage
  useEffect(() => {
    let cancelled = false;
    const restore = async () => {
      if (!supabaseConfigured) {
        const saved = localStorage.getItem("store_user");
        try {
          const parsed = saved ? JSON.parse(saved) : null;
          if (parsed) {
            setUser(parsed);
          }
        } catch (e) {
          // invalid JSON - ignore
        }
        setAuthLoading(false);
        return;
      }
      const { data: { session} } = await supabase.auth.getSession();
      if (!cancelled) {
        if (session?.user) {
          setUser(session.user);
          await loadCart();
          await loadWishlist();
        } else {
          // No Supabase session - preserve localStorage user if any
          const saved = localStorage.getItem("store_user");
          try {
            const parsed = saved ? JSON.parse(saved) : null;
            if (parsed) {
              setUser(parsed);
            }
          } catch (e) {
            // invalid JSON - ignore
          }
        }
        setAuthLoading(false);
      }
    };
    restore();
    return () => { cancelled = true; };
  }, [supabaseConfigured]);

  // Helper to get product by id
  const getProductById = useCallback(
    (id) => products.find((p) => p.id === Number(id)),
    [products]
  );

  const cartCount = useCallback(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const wishlistCount = useCallback(() => wishlist.size, [wishlist]);

  const cartTotal = useCallback(() => {
    return cart.reduce((sum, item) => {
      const p = products.find((prod) => prod.id === item.productId);
      return sum + (p ? p.price * item.qty : 0);
    }, 0);
  }, [cart, products]);

  const isInCart = useCallback((id) => cart.some((item) => item.productId === id), [cart]);
  const isInWishlist = useCallback((id) => wishlist.has(id), [wishlist]);

  // Login
  const login = useCallback(async (email, password) => {
    if (!email || !password) throw new Error("Email and password are required");

    if (supabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data.user;
      } catch (err) {
        // Fall through to localStorage fallback
      }
    }

    // LocalStorage fallback
    const saved = localStorage.getItem("store_users");
    const users = saved ? JSON.parse(saved) : [];
    const foundUser = users.find((u) => u.email === email && u.password === password);
    if (!foundUser) throw new Error("Invalid email or password");

    const userObj = { id: foundUser.id, name: foundUser.full_name || email.split("@")[0], email };
    setUser(userObj);
    localStorage.setItem("store_user", JSON.stringify(userObj));
    return userObj;
  }, [supabaseConfigured]);

  // Register
  const register = useCallback(async (name, email, password) => {
    if (!name || !email || !password) throw new Error("All fields are required");
    if (password.length < 6) throw new Error("Password must be at least 6 characters");

    if (supabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        return data.user;
      } catch (err) {
        // Fall through to localStorage fallback
      }
    }

    // LocalStorage fallback
    const saved = localStorage.getItem("store_users");
    const users = saved ? JSON.parse(saved) : [];

    if (users.find((u) => u.email === email)) {
      throw new Error("Email already registered");
    }

    const newUser = { id: Date.now().toString(), full_name: name, email, password };
    users.push(newUser);
    localStorage.setItem("store_users", JSON.stringify(users));

    const userObj = { id: newUser.id, name, email };
    setUser(userObj);
    localStorage.setItem("store_user", JSON.stringify(userObj));
    return userObj;
  }, [supabaseConfigured]);

  // Logout
  const logout = useCallback(async () => {
    if (supabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        // Ignore supabase errors
      }
    }
    setUser(null);
    setCart([]);
    setWishlist(new Set());
    localStorage.removeItem("store_user");
  }, [supabaseConfigured]);

  // Add to cart
  const addToCart = useCallback(
    async (id, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === id);
        if (existing) {
          return prev.map((item) =>
            item.productId === id ? { ...item, qty: item.qty + qty } : item
          );
        }
        return [...prev, { productId: id, qty }];
      });

      // Sync to Supabase if user is logged in and configured
      if (user && supabaseConfigured) {
        const existing = cart.find((item) => item.productId === id);
        const newQty = existing ? existing.qty + qty : qty;
        await supabase.from("cart_items").upsert(
          { user_id: user.id, product_id: id, quantity: newQty },
          { onConflict: "user_id, product_id" }
        );
      }
    },
    [user, cart, supabaseConfigured]
  );

  // Remove from cart
  const removeFromCart = useCallback(
    async (id) => {
      setCart((prev) => prev.filter((item) => item.productId !== id));
      if (supabaseConfigured && user) {
        await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", id);
      }
    },
    [user, supabaseConfigured]
  );

  // Change quantity
  const changeQty = useCallback(
    async (id, delta) => {
      setCart((prev) => {
        const next = prev.map((item) =>
          item.productId === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item
        );
        return next.filter((item) => item.qty > 0);
      });
      if (supabaseConfigured && user) {
        const item = cart.find((c) => c.productId === id);
        if (item) {
          const newQty = Math.max(1, item.qty + delta);
          if (newQty <= 0) {
            await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", id);
          } else {
            await supabase
              .from("cart_items")
              .update({ quantity: newQty })
              .eq("user_id", user.id)
              .eq("product_id", id);
          }
        }
      }
    },
    [user, cart, supabaseConfigured]
  );

  // Set cart quantity
  const setCartQty = useCallback(
    async (id, qty) => {
      const q = Math.max(1, Number(qty) || 1);
      setCart((prev) => {
        const next = prev.map((item) =>
          item.productId === id ? { ...item, qty: q } : item
        );
        return next.filter((item) => item.qty > 0);
      });
      if (supabaseConfigured && user) {
        if (q <= 0) {
          await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", id);
        } else {
          await supabase
            .from("cart_items")
            .update({ quantity: q })
            .eq("user_id", user.id)
            .eq("product_id", id);
        }
      }
    },
    [user, supabaseConfigured]
  );

  // Clear cart
  const clearCart = useCallback(async () => {
    setCart([]);
    if (supabaseConfigured && user) {
      await supabase.from("cart_items").delete().eq("user_id", user.id);
    }
  }, [user, supabaseConfigured]);

  // Toggle wishlist
  const toggleWishlist = useCallback(
    async (id) => {
      setWishlist((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });

      // Sync to Supabase if user is logged in and configured
      if (user && supabaseConfigured) {
        if (wishlist.has(id)) {
          await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", id);
        } else {
          await supabase.from("wishlist_items").insert({ user_id: user.id, product_id: id });
        }
      }
    },
    [user, wishlist, supabaseConfigured]
  );

  const value = {
    products,
    categories,
    loading,
    error,
    search,
    setSearch,
    formatPrice,
    formatCategory,
    cart,
    wishlist,
    cartCount: cartCount(),
    wishlistCount: wishlistCount(),
    cartTotal: cartTotal(),
    getProductById,
    isInCart,
    isInWishlist,
    addToCart,
    removeFromCart,
    changeQty,
    setCartQty,
    toggleWishlist,
    clearCart,
    user,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    authLoading,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
