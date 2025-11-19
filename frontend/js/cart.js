// Cart management functions
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// Update cart count display
function updateCartCount() {
  const cartCount = document.getElementById('cart-count');
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }
}

// Add item to cart
function addToCart(productId, product = null) {
  const existingItem = cart.find(item => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    if (!product) {
      console.error('Product data required for new cart item');
      return;
    }
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  updateCartCount();

  // Add bounce animation to cart icon
  const cartIcon = document.querySelector('.cart-icon');
  if (cartIcon) {
    cartIcon.classList.add('bounce');
    setTimeout(() => cartIcon.classList.remove('bounce'), 600);
  }

  // Show success message
  showNotification('Product added to cart!');
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  renderCart();
}

// Update item quantity
function updateQuantity(productId, newQuantity) {
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity = newQuantity;
    saveCart();
    updateCartCount();
    renderCart();
  }
}

// Save cart to localStorage
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

// Calculate cart total
function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Render cart items
function renderCart() {
  const cartItemsContainer = document.getElementById('cart-items');
  const cartSummaryContainer = document.getElementById('cart-summary');
  const wishlistPreview = document.getElementById('wishlist-preview');

  if (!cartItemsContainer) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add some luxury items to get started</p>
        <button class="shop-now-btn" onclick="window.location.href='products.html'">Shop Now</button>
      </div>
    `;
    if (cartSummaryContainer) {
      cartSummaryContainer.style.display = 'none';
    }

    // Show wishlist if items exist
    if (wishlist.length > 0) {
      renderWishlistPreview();
    }

    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-image">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      <div class="cart-item-details">
        <h3 class="cart-item-title">${item.title}</h3>
        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
        <div class="cart-item-brand">${extractBrandFromTitle(item.title)}</div>
        <div class="quantity-controls">
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
          <span class="quantity-display">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
      </div>
      <div class="cart-item-actions">
        <button class="btn btn--secondary btn--sm" onclick="moveToWishlist(${item.id})">Move to Wishlist</button>
        <button class="btn btn--danger btn--sm" onclick="removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `).join('');

  if (cartSummaryContainer) {
    const subtotal = getCartTotal();
    const shipping = subtotal > 100 ? 0 : 10;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    cartSummaryContainer.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row">
        <span>Subtotal (${cart.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
        <span>$${subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Tax</span>
        <span>$${tax.toFixed(2)}</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-row total-row">
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
      </div>
      <button class="checkout-btn" onclick="window.location.href='checkout.html'">
        Proceed to Checkout
      </button>
      <div class="checkout-benefits">
        <div class="benefit">🔒 Secure Checkout</div>
        <div class="benefit">🚚 Free Shipping on $100+</div>
        <div class="benefit">↩️ 30-Day Returns</div>
      </div>
    `;
    cartSummaryContainer.style.display = 'block';
  }

  // Hide wishlist preview when cart has items
  if (wishlistPreview) {
    wishlistPreview.style.display = 'none';
  }
}

// Render checkout summary
function renderCheckoutSummary() {
  const orderSummaryContainer = document.getElementById('order-summary');

  if (!orderSummaryContainer) return;

  const total = getCartTotal();
  orderSummaryContainer.innerHTML = `
    <h3>Order Summary</h3>
    <div class="checkout-items">
      ${cart.map(item => `
        <div class="checkout-item">
          <span>${item.title} x${item.quantity}</span>
          <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('')}
    </div>
    <div class="checkout-total">
      <strong>Total: $${total.toFixed(2)}</strong>
    </div>
  `;
}

// Handle checkout form submission
async function handleCheckout(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const orderData = {
    user_name: formData.get('name'),
    address: formData.get('address'),
    payment_method: formData.get('payment'),
    total_price: getCartTotal(),
    items: cart.map(item => ({
      product_id: item.id,
      quantity: item.quantity,
      price: item.price
    }))
  };

  try {
    await createOrder(orderData);
    // Clear cart after successful order
    cart = [];
    saveCart();
    updateCartCount();
    showNotification('Order placed successfully!');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 2000);
  } catch (error) {
    showNotification('Failed to place order. Please try again.', 'error');
  }
}

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${type === 'success' ? '#00d4ff' : '#ff4757'};
    color: white;
    padding: 1rem 2rem;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    z-index: 1001;
    animation: slideIn 0.3s ease;
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => document.body.removeChild(notification), 300);
  }, 3000);
}

// Wishlist functions
function addToWishlist(productId, product = null) {
  if (wishlist.some(item => item.id === productId)) {
    showNotification('Product already in wishlist!', 'error');
    return;
  }

  if (!product) {
    console.error('Product data required for wishlist');
    return;
  }

  wishlist.push({
    id: product.id,
    title: product.title,
    price: product.price,
    image: product.image
  });

  saveWishlist();
  showNotification('Added to wishlist!');
}

function removeFromWishlist(productId) {
  wishlist = wishlist.filter(item => item.id !== productId);
  saveWishlist();
  renderWishlist();
}

function saveWishlist() {
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function renderWishlist() {
  const wishlistContainer = document.getElementById('wishlist-items');
  if (!wishlistContainer) return;

  if (wishlist.length === 0) {
    wishlistContainer.innerHTML = '<p>Your wishlist is empty</p>';
    return;
  }

  wishlistContainer.innerHTML = wishlist.map(item => `
    <div class="wishlist-item">
      <div class="wishlist-item-image">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      <div class="wishlist-item-details">
        <h3 class="wishlist-item-title">${item.title}</h3>
        <p class="wishlist-item-price">$${item.price.toFixed(2)}</p>
        <div class="wishlist-item-brand">${extractBrandFromTitle(item.title)}</div>
        <button class="btn btn--primary btn--sm" onclick="addToCart(${item.id}, ${JSON.stringify(item).replace(/"/g, '"')})">Add to Cart</button>
      </div>
      <button class="btn btn--danger btn--sm" onclick="removeFromWishlist(${item.id})">Remove</button>
    </div>
  `).join('');
}

// Render wishlist preview on cart page when cart is empty
function renderWishlistPreview() {
  const wishlistPreview = document.getElementById('wishlist-preview');
  const wishlistContainer = document.getElementById('wishlist-items');

  if (!wishlistPreview || !wishlistContainer) return;

  if (wishlist.length === 0) {
    wishlistPreview.style.display = 'none';
    return;
  }

  wishlistPreview.style.display = 'block';
  renderWishlist();
}

// Extract brand from product title
function extractBrandFromTitle(title) {
  const brands = ['Calvin Klein', 'Gucci', 'Prada', 'Versace', 'Zara'];
  for (const brand of brands) {
    if (title.toLowerCase().includes(brand.toLowerCase())) {
      return brand;
    }
  }
  return 'Designer';
}

// Move item from cart to wishlist
function moveToWishlist(productId) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    removeFromCart(productId);
    addToWishlist(productId, item);
    showNotification('Moved to wishlist!');
  }
}

// Clear entire cart
function clearCart() {
  if (cart.length === 0) return;

  if (confirm('Are you sure you want to clear your cart?')) {
    cart = [];
    saveCart();
    updateCartCount();
    renderCart();
    showNotification('Cart cleared!');
  }
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  // Handle checkout form
  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckout);
    renderCheckoutSummary();
  }

  // Render cart if on cart page
  if (document.getElementById('cart-items')) {
    renderCart();
  }
});
