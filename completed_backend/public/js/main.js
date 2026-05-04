const API_BASE_URL = 'http://localhost:3000';

// Mock images for products since DB only has name, price, stock
const mockImages = [
  'https://images.unsplash.com/photo-1594882645126-14020914d58d?q=80&w=800&auto=format&fit=crop', // Protein powder
  'https://images.unsplash.com/photo-1579722820308-d74e571900a9?q=80&w=800&auto=format&fit=crop', // Vitamins
  'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=800&auto=format&fit=crop', // Supplements
  'https://images.unsplash.com/photo-1584727638096-042c45049ebe?q=80&w=800&auto=format&fit=crop'  // Pills/Preworkout
];

const mockTags = ['HOT', 'LIMITED', 'NEW', ''];

// Utility to show alerts
function showAlert(elementId, message, type) {
  const alertEl = document.getElementById(elementId);
  if (alertEl) {
    alertEl.textContent = message;
    alertEl.className = `alert alert-${type}`;
    alertEl.style.display = 'block';
    setTimeout(() => {
      alertEl.style.display = 'none';
    }, 5000);
  }
}

// Handle Shop page loading
async function loadProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  try {
    const res = await fetch(`${API_BASE_URL}/items`);
    const data = await res.json();
    
    if (data.success && data.payload) {
      grid.innerHTML = '';
      if (data.payload.length === 0) {
        grid.innerHTML = '<p>No products available right now. Check back later.</p>';
        return;
      }

      data.payload.forEach((item, index) => {
        // Mock data mapping
        const img = mockImages[index % mockImages.length];
        const tag = mockTags[index % mockTags.length];
        const rating = (Math.random() * (5 - 4) + 4).toFixed(1); // 4.0 - 5.0
        const reviews = Math.floor(Math.random() * 500) + 50;

        let tagHtml = '';
        if (tag) {
          const tagClass = tag === 'HOT' ? 'tag-hot' : 'tag-limited';
          tagHtml = `<div class="product-tag ${tagClass}">${tag}</div>`;
        }

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
          ${tagHtml}
          <div style="position: absolute; right: 1rem; top: 1rem; cursor: pointer;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
          </div>
          <img src="${img}" alt="${item.name}" class="product-image">
          <div class="product-rating">★★★★★ (${rating}) · ${reviews} reviews</div>
          <h3 class="product-title">${item.name}</h3>
          <p class="product-desc">Advanced formulation to push your physical limits and enhance recovery. (Stock: ${item.stock})</p>
          <div class="product-footer">
            <div class="product-price">$${item.price}</div>
            <button class="btn-add">ADD</button>
          </div>
        `;
        grid.appendChild(card);
      });
    } else {
      grid.innerHTML = '<p>Failed to load products.</p>';
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    grid.innerHTML = '<p>Error connecting to the server.</p>';
  }
}

// Handle Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Assume data.payload contains token
        localStorage.setItem('token', data.payload.token);
        showAlert('login-alert', 'Login successful! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = '/shop.html';
        }, 1500);
      } else {
        showAlert('login-alert', data.message || 'Login failed', 'error');
      }
    } catch (error) {
      showAlert('login-alert', 'Server error. Please try again later.', 'error');
    }
  });
}

// Handle Registration
const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
      showAlert('register-alert', 'Passwords do not match', 'error');
      return;
    }

    try {
      // API might just need name, email, password based on typical setup
      const res = await fetch(`${API_BASE_URL}/user/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name, email, password }) // Using username based on backend routes often expecting username
      });
      const data = await res.json();

      if (res.ok && data.success) {
        showAlert('register-alert', 'Registration successful! You can now log in.', 'success');
        registerForm.reset();
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 2000);
      } else {
        showAlert('register-alert', data.message || 'Registration failed', 'error');
      }
    } catch (error) {
      showAlert('register-alert', 'Server error. Please try again later.', 'error');
    }
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
});
