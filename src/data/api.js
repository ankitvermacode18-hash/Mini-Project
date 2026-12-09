const BASE = "https://dummyjson.com/products";

export const formatPrice = (price) => price.toFixed(2);

export const formatCategory = (category) => category.replace("-", " ");

// Fetch all products (limit=0 returns the full catalog)
export const fetchProducts = async (url = `${BASE}?limit=0`) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch products");
  const data = await res.json();
  return data.products || [];
};

// Fetch category list
export const fetchCategories = async () => {
  const res = await fetch(`${BASE}/categories`);
  if (!res.ok) throw new Error("Failed to fetch categories");
  return await res.json();
};

// Fetch a single product by id
export const fetchProductById = async (id) => {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Product not found");
  return await res.json();
};
