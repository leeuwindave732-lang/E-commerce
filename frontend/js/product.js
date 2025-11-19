// Product details page functionality
document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (productId) {
    loadProductDetails(productId);
  } else {
    document.getElementById('product-details').innerHTML = '<p>Product not found</p>';
  }
});

// Load product details with enhanced UX
async function loadProductDetails(productId) {
  const galleryContainer = document.getElementById('product-gallery');
  const infoContainer = document.getElementById('product-info');
  const breadcrumbCurrent = document.getElementById('breadcrumb-current');

  // Show loading state
  galleryContainer.innerHTML = `
    <div class="loading-spinner">
      <div class="spinner"></div>
      <p>Loading product details...</p>
    </div>
  `;
  infoContainer.innerHTML = '';

  try {
    const product = await fetchProduct(productId);

    if (!product) {
      galleryContainer.innerHTML = '<p>Product not found</p>';
      return;
    }

    // Update breadcrumb
    if (breadcrumbCurrent) {
      breadcrumbCurrent.textContent = product.title;
    }

    // Product gallery with zoom functionality
    galleryContainer.innerHTML = `
      <div class="main-image-container">
        <img src="${product.image}" alt="${product.title}" class="main-product-image" loading="lazy">
        <div class="image-zoom-overlay" onclick="zoomImage('${product.image}', '${product.title}')">
          <span class="zoom-icon">🔍</span>
        </div>
      </div>
      <div class="product-thumbnails">
        <img src="${product.image}" alt="${product.title}" class="thumbnail active" onclick="changeMainImage(this)">
      </div>
    `;

    // Product information with enhanced layout
    infoContainer.innerHTML = `
      <div class="product-header">
        <h1>${product.title}</h1>
        <div class="product-rating">
          <div class="stars">
            ${generateStars(product.rating?.rate || 0)}
          </div>
          <span class="rating-text">${product.rating?.rate || 'N/A'} (${product.rating?.count || 0} reviews)</span>
        </div>
      </div>

      <div class="product-price">
        <span class="current-price">$${product.price}</span>
      </div>

      <div class="product-description">
        <h3>Description</h3>
        <p>${product.description}</p>
      </div>

      <div class="product-details">
        <div class="detail-item">
          <span class="detail-label">Category:</span>
          <span class="detail-value">${product.category}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Brand:</span>
          <span class="detail-value">${extractBrand(product.title)}</span>
        </div>
      </div>

      <div class="quantity-selector">
        <label for="quantity">Quantity:</label>
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateProductQuantity(-1)">-</button>
          <input type="number" id="quantity" value="1" min="1" max="10" onchange="validateQuantity()">
          <button class="quantity-btn" onclick="updateProductQuantity(1)">+</button>
        </div>
      </div>

      <div class="product-actions">
        <button class="btn btn--primary btn--md" onclick="addToCartWithQuantity(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
          <span class="btn-icon">🛒</span>
          Add to Cart
        </button>
        <button class="btn btn--secondary btn--md" onclick="addToWishlist(${product.id}, ${JSON.stringify(product).replace(/"/g, '"')})">
          <span class="btn-icon">❤️</span>
          Add to Wishlist
        </button>
      </div>

      <div class="product-features">
        <div class="feature">
          <span class="feature-icon">🚚</span>
          <span>Free Shipping</span>
        </div>
        <div class="feature">
          <span class="feature-icon">↩️</span>
          <span>30-Day Returns</span>
        </div>
        <div class="feature">
          <span class="feature-icon">🛡️</span>
          <span>Authenticity Guarantee</span>
        </div>
      </div>
    `;

    // Load related products
    loadRelatedProducts(product.category, productId);

  } catch (error) {
    console.error('Error loading product details:', error);
    galleryContainer.innerHTML = '<p>Failed to load product details. Please try again.</p>';
  }
}

// Generate star rating display
function generateStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return '★'.repeat(fullStars) +
         (hasHalfStar ? '☆' : '') +
         '☆'.repeat(emptyStars);
}

// Extract brand from product title
function extractBrand(title) {
  const brands = ['Calvin Klein', 'Gucci', 'Prada', 'Versace', 'Zara'];
  for (const brand of brands) {
    if (title.toLowerCase().includes(brand.toLowerCase())) {
      return brand;
    }
  }
  return 'Designer';
}

// Zoom image functionality
function zoomImage(src, alt) {
  const modal = document.createElement('div');
  modal.className = 'image-zoom-modal';
  modal.innerHTML = `
    <div class="zoom-modal-content">
      <img src="${src}" alt="${alt}">
      <button class="close-zoom" onclick="closeZoomModal()">&times;</button>
    </div>
  `;
  document.body.appendChild(modal);

  // Close on background click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeZoomModal();
    }
  });
}

function closeZoomModal() {
  const modal = document.querySelector('.image-zoom-modal');
  if (modal) {
    modal.remove();
  }
}

// Change main image when thumbnail is clicked
function changeMainImage(thumbnail) {
  const mainImage = document.querySelector('.main-product-image');
  const thumbnails = document.querySelectorAll('.thumbnail');

  if (mainImage && thumbnail) {
    mainImage.src = thumbnail.src;
    thumbnails.forEach(thumb => thumb.classList.remove('active'));
    thumbnail.classList.add('active');
  }
}

// Update product quantity
function updateProductQuantity(change) {
  const quantityInput = document.getElementById('quantity');
  if (quantityInput) {
    const newValue = parseInt(quantityInput.value) + change;
    if (newValue >= 1 && newValue <= 10) {
      quantityInput.value = newValue;
    }
  }
}

function validateQuantity() {
  const quantityInput = document.getElementById('quantity');
  if (quantityInput) {
    let value = parseInt(quantityInput.value);
    if (value < 1) value = 1;
    if (value > 10) value = 10;
    quantityInput.value = value;
  }
}

// Add to cart with selected quantity
function addToCartWithQuantity(productId, product) {
  const quantityInput = document.getElementById('quantity');
  const quantity = quantityInput ? parseInt(quantityInput.value) : 1;

  for (let i = 0; i < quantity; i++) {
    addToCart(productId, product);
  }
}

// Load related products
async function loadRelatedProducts(category, currentProductId) {
  const relatedContainer = document.getElementById('related-products');

  if (!relatedContainer) return;

  try {
    const products = await fetchProducts();
    const relatedProducts = products
      .filter(product => product.category === category && product.id !== parseInt(currentProductId))
      .slice(0, 4);

    if (relatedProducts.length === 0) {
      relatedContainer.innerHTML = '<p>No related products found</p>';
      return;
    }

    relatedContainer.innerHTML = relatedProducts.map(product => `
      <div class="related-product-card" onclick="window.location.href='product.html?id=${product.id}'">
        <img src="${product.image}" alt="${product.title}" loading="lazy">
        <h4>${product.title}</h4>
        <p class="price">$${product.price}</p>
      </div>
    `).join('');

  } catch (error) {
    console.error('Error loading related products:', error);
    relatedContainer.innerHTML = '<p>Failed to load related products</p>';
  }
}
