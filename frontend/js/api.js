// API functions for interacting with backend
const API_BASE = 'http://localhost:3000/api';

// Simple cache for products
const productCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fetch all products with caching
async function fetchProducts() {
  const cacheKey = 'all_products';
  const cached = productCache.get(cacheKey);

  if (cached && (Date.now() - cached.timestamp) < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await fetch(`${API_BASE}/products`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();

    // Cache the result
    productCache.set(cacheKey, { data, timestamp: Date.now() });
    return data;
  } catch (error) {
    console.error('Error fetching products from backend:', error);
    // Fallback to fakestoreapi if backend is not available
    try {
      const response = await fetch('https://fakestoreapi.com/products?limit=12');
      if (!response.ok) {
        throw new Error(`Fallback API failed: ${response.statusText}`);
      }
      const data = await response.json();

      // Cache fallback data too
      productCache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (fallbackError) {
      console.error('Fallback API also failed:', fallbackError);
      return [];
    }
  }
}

// Fetch single product by ID
async function fetchProduct(id) {
  try {
    const response = await fetch(`${API_BASE}/products/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch product');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching product:', error);
    // Fallback to fakestoreapi
    try {
      const response = await fetch(`https://fakestoreapi.com/products/${id}`);
      return await response.json();
    } catch (fallbackError) {
      console.error('Fallback API also failed:', fallbackError);
      return null;
    }
  }
}

// Create new order
async function createOrder(orderData) {
  try {
    const response = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });
    if (!response.ok) {
      throw new Error('Failed to create order');
    }
    return await response.json();
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}
