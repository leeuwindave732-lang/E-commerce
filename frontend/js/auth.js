// Authentication modal functionality
document.addEventListener('DOMContentLoaded', () => {
  // Create modal containers
  const modalContainer = document.createElement('div');
  modalContainer.id = 'auth-modal-container';
  modalContainer.innerHTML = `
    <div id="login-modal" class="auth-modal">
      <div class="auth-modal-content">
        <span class="close-modal">&times;</span>
        <h2>Login</h2>
        <form id="login-form">
          <div class="form-group">
            <label for="login-email">Email</label>
            <input type="email" id="login-email" name="email" required>
          </div>
          <div class="form-group">
            <label for="login-password">Password</label>
            <input type="password" id="login-password" name="password" required>
          </div>
          <button type="submit" class="btn btn--primary btn--md">Login</button>
        </form>
        <p class="auth-switch">Don't have an account? <a href="#" onclick="switchToSignup()">Sign up</a></p>
      </div>
    </div>
    <div id="signup-modal" class="auth-modal">
      <div class="auth-modal-content">
        <span class="close-modal">&times;</span>
        <h2>Sign Up</h2>
        <form id="signup-form">
          <div class="form-group">
            <label for="signup-name">Full Name</label>
            <input type="text" id="signup-name" name="name" required>
          </div>
          <div class="form-group">
            <label for="signup-email">Email</label>
            <input type="email" id="signup-email" name="email" required>
          </div>
          <div class="form-group">
            <label for="signup-password">Password</label>
            <input type="password" id="signup-password" name="password" required>
          </div>
          <button type="submit" class="btn btn--primary btn--md">Sign Up</button>
        </form>
        <p class="auth-switch">Already have an account? <a href="#" onclick="switchToLogin()">Login</a></p>
      </div>
    </div>
  `;
  document.body.appendChild(modalContainer);

  // Modal functionality
  const loginModal = document.getElementById('login-modal');
  const signupModal = document.getElementById('signup-modal');
  const closeButtons = document.querySelectorAll('.close-modal');

  // Close modal when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === loginModal) {
      loginModal.style.display = 'none';
    }
    if (e.target === signupModal) {
      signupModal.style.display = 'none';
    }
  });

  // Close modal when clicking close button
  closeButtons.forEach(button => {
    button.addEventListener('click', () => {
      loginModal.style.display = 'none';
      signupModal.style.display = 'none';
    });
  });

  // Form submissions
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    handleLogin(email, password);
  });

  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    handleSignup(name, email, password);
  });

  // Check login status on page load
  checkLoginStatus();
});

// Show login modal
function showLoginModal() {
  const modal = document.getElementById('login-modal');
  modal.style.display = 'block';
}

// Show signup modal
function showSignupModal() {
  const modal = document.getElementById('signup-modal');
  modal.style.display = 'block';
}

// Switch between login and signup
function switchToSignup() {
  document.getElementById('login-modal').style.display = 'none';
  document.getElementById('signup-modal').style.display = 'block';
}

function switchToLogin() {
  document.getElementById('signup-modal').style.display = 'none';
  document.getElementById('login-modal').style.display = 'block';
}

// Handle login
async function handleLogin(email, password) {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('user', JSON.stringify(data.user));
      updateNavbar();
      alert('Login successful!');
      document.getElementById('login-modal').style.display = 'none';
    } else {
      alert(data.error || 'Login failed');
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('An error occurred during login. Please try again.');
  }
}

// Handle signup
async function handleSignup(name, email, password) {
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      alert('Signup successful! You can now log in.');
      document.getElementById('signup-modal').style.display = 'none';
      // Optionally switch to login modal
      switchToLogin();
    } else {
      alert(data.error || 'Signup failed');
    }
  } catch (error) {
    console.error('Signup error:', error);
    alert('An error occurred during signup. Please try again.');
  }
}

// Update navbar based on login status
function updateNavbar() {
  const user = JSON.parse(localStorage.getItem('user'));
  const authButtons = document.querySelector('.auth-buttons');
  const userIcon = document.querySelector('.user-icon');

  if (user) {
    authButtons.style.display = 'none';
    userIcon.innerHTML = `Welcome, ${user.name} <button onclick="logout()" class="btn btn--outline btn--sm">Logout</button>`;
  } else {
    authButtons.style.display = 'flex';
    userIcon.innerHTML = '👤';
  }
}

// Logout function
function logout() {
  localStorage.removeItem('user');
  updateNavbar();
  alert('Logged out successfully!');
}

// Check login status on page load
function checkLoginStatus() {
  updateNavbar();
}
