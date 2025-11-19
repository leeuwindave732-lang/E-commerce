// Main JavaScript for general functionality
document.addEventListener('DOMContentLoaded', () => {
  // Show loading state helper
  const showLoading = (container, message = 'Loading...') => {
    if (container) {
      container.innerHTML = `
        <div class="loading-spinner">
          <div class="spinner"></div>
          <p>${message}</p>
        </div>
      `;
    }
  };

  // Hide loading state helper
  const hideLoading = (container) => {
    const spinner = container?.querySelector('.loading-spinner');
    if (spinner) {
      spinner.remove();
    }
  };

  // Sticky navbar with improved performance
  const navbar = document.querySelector('.navbar');
  let lastScrollTop = 0;
  let scrollTimeout;

  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

      if (scrollTop > lastScrollTop) {
        // Scrolling down
        navbar.classList.add('scrolled');
      } else {
        // Scrolling up
        if (scrollTop === 0) {
          navbar.classList.remove('scrolled');
        }
      }

      lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }, 10);
  });

  // Search functionality with debouncing
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.querySelector('.search-btn');

  let searchTimeout;
  const performSearch = () => {
    const query = searchInput.value.trim().toLowerCase();
    if (query) {
      // Redirect to products page with search query
      window.location.href = `products.html?search=${encodeURIComponent(query)}`;
    }
  };

  if (searchInput && searchBtn) {
    searchBtn.addEventListener('click', performSearch);

    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        // Optional: Add live search suggestions here
      }, 300);
    });

    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(searchTimeout);
        performSearch();
      }
    });
  }

  // Category filtering
  const categoryItems = document.querySelectorAll('.category-item');
  categoryItems.forEach(item => {
    item.addEventListener('click', () => {
      const category = item.dataset.category;
      window.location.href = `products.html?category=${encodeURIComponent(category)}`;
    });
  });

  // Load featured products on home page with loading states
  if (document.getElementById('featured-products')) {
    loadFeaturedProducts();
  }

  // Load all products on products page
  if (document.getElementById('products-grid')) {
    loadProductsPage();
  }

  // Load new arrivals section
  if (document.getElementById('new-arrivals-grid')) {
    loadNewArrivals();
  }

  // Load brands section
  if (document.getElementById('brands-grid')) {
    loadBrands();
  }

  // Add keyboard navigation support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-navigation');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-navigation');
  });
});

// Load featured products (first 6 products)
async function loadFeaturedProducts() {
  const container = document.getElementById('featured-products');
  const loadingSpinner = document.getElementById('loading-spinner');

  try {
    const products = await fetchProducts();
    const featuredProducts = products.slice(0, 6);

    // Hide loading spinner
    if (loadingSpinner) loadingSpinner.style.display = 'none';

    container.innerHTML = featuredProducts.map(product => `
      <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
        <img src="${product.image}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <div class="product-options">
          <span class="color-option">Color</span>
          <span class="size-option">Size</span>
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
          Add to Cart 🛒
        </button>
      </div>
    `).join('');
  } catch (error) {
    if (loadingSpinner) loadingSpinner.style.display = 'none';
    container.innerHTML = '<p>Failed to load products</p>';
  }
}

// Load products page with filtering
async function loadProductsPage() {
  const container = document.getElementById('products-grid');
  const urlParams = new URLSearchParams(window.location.search);
  const searchQuery = urlParams.get('search');
  const categoryFilter = urlParams.get('category');
  const brandFilter = urlParams.get('brand');

  try {
    let products = await fetchProducts();

    // Apply search filter
    if (searchQuery) {
      products = products.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter) {
      products = products.filter(product => product.category === categoryFilter);
    }

    // Apply brand filter
    if (brandFilter) {
      products = products.filter(product =>
        product.title.toLowerCase().includes(brandFilter.toLowerCase())
      );
    }

    if (products.length === 0) {
      container.innerHTML = '<p>No products found</p>';
      return;
    }

    // Hide loading spinner
    const loadingSpinner = document.getElementById('loading-spinner');
    if (loadingSpinner) loadingSpinner.style.display = 'none';

    container.innerHTML = products.map(product => `
      <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
        <img src="${product.image}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <div class="product-options">
          <span class="color-option">Color</span>
          <span class="size-option">Size</span>
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
          Add to Cart 🛒
        </button>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = '<p>Failed to load products</p>';
  }

  // Update category filter dropdown
  const categorySelect = document.getElementById('category-filter');
  if (categorySelect) {
    categorySelect.value = categoryFilter || '';
    categorySelect.addEventListener('change', () => {
      const selectedCategory = categorySelect.value;
      const newUrl = selectedCategory
        ? `products.html?category=${encodeURIComponent(selectedCategory)}`
        : 'products.html';
      window.location.href = newUrl;
    });
  }
}

// Mobile menu toggle (if needed in future)
function toggleMobileMenu() {
  const navContainer = document.querySelector('.nav-container');
  navContainer.classList.toggle('mobile-menu-open');
}

// Filter products by brand
function filterByBrand(brand) {
  window.location.href = `products.html?brand=${encodeURIComponent(brand)}`;
}

// Load new arrivals (same as featured products)
async function loadNewArrivals() {
  const container = document.getElementById('new-arrivals-grid');

  try {
    const products = await fetchProducts();
    const newArrivals = products.slice(0, 6); // Same as featured

    container.innerHTML = newArrivals.map(product => `
      <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
        <img src="${product.image}" alt="${product.title}">
        <h3>${product.title}</h3>
        <p class="price">$${product.price}</p>
        <div class="product-options">
          <span class="color-option">Color</span>
          <span class="size-option">Size</span>
        </div>
        <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
          Add to Cart 🛒
        </button>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = '<p>Failed to load new arrivals</p>';
  }
}

// Load brands section with filtering
async function loadBrands() {
  const container = document.getElementById('brands-grid');
  const brandButtons = document.querySelectorAll('.brand-btn');
  const urlParams = new URLSearchParams(window.location.search);
  const brandFilter = urlParams.get('brand');

  try {
    let products = await fetchProducts();

    // Check if there's a brand filter from URL
    let initialBrand = 'all';
    let initialProducts = products;

    if (brandFilter) {
      initialProducts = products.filter(product =>
        product.title.toLowerCase().includes(brandFilter.toLowerCase())
      );
      initialBrand = brandFilter;
    }

    // Set active button based on URL or default to 'all'
    brandButtons.forEach(btn => {
      if (btn.dataset.brand === initialBrand || (initialBrand !== 'all' && btn.dataset.brand.toLowerCase() === initialBrand.toLowerCase())) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Initial load
    displayBrandProducts(initialProducts, container);

    // Brand filter functionality
    brandButtons.forEach(button => {
      button.addEventListener('click', () => {
        // Update active button
        brandButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        const brand = button.dataset.brand;
        let filteredProducts = products;

        if (brand !== 'all') {
          filteredProducts = products.filter(product =>
            product.title.toLowerCase().includes(brand.toLowerCase())
          );
        }

        displayBrandProducts(filteredProducts, container);
      });
    });
  } catch (error) {
    container.innerHTML = '<p>Failed to load brands</p>';
  }
}

// Helper function to display brand products
function displayBrandProducts(products, container) {
  if (products.length === 0) {
    container.innerHTML = '<p>No products found for this brand</p>';
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="product-card" onclick="window.location.href='product.html?id=${product.id}'">
      <img src="${product.image}" alt="${product.title}">
      <h3>${product.title}</h3>
      <p class="price">$${product.price}</p>
      <div class="product-options">
        <span class="color-option">Color</span>
        <span class="size-option">Size</span>
      </div>
      <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
        Add to Cart 🛒
      </button>
    </div>
  `).join('');
}
