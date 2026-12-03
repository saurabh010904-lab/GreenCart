// ===================== Toast Notifications =====================
function gcToast(message, type = 'success') {
  let container = document.querySelector('.gc-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'gc-toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `gc-toast ${type === 'error' ? 'error' : ''}`;
  toast.innerHTML = `<i class="bi ${type === 'error' ? 'bi-x-circle-fill text-danger' : 'bi-check-circle-fill text-success'} me-2"></i>${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ===================== Dark Mode =====================
(function initTheme() {
  const saved = localStorage.getItem('gc-theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    updateThemeIcon();
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gc-theme', next);
      updateThemeIcon();
    });
  }
  function updateThemeIcon() {
    const icon = toggle.querySelector('i');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
  }

  initLiveSearch();
  initWishlistButtons();
});

// ===================== Debounced Live Search =====================
function debounce(fn, delay = 350) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function initLiveSearch() {
  const input = document.getElementById('gcSearchInput');
  const box = document.getElementById('gcSearchSuggestions');
  if (!input || !box) return;

  const runSearch = debounce(async (q) => {
    if (!q || q.length < 2) { box.classList.remove('show'); box.innerHTML = ''; return; }
    try {
      const { data } = await axios.get(`/api/products/search?q=${encodeURIComponent(q)}`);
      renderSuggestions(data.results, q);
    } catch (e) { console.error(e); }
  }, 300);

  function renderSuggestions(results, q) {
    if (!results.length) {
      box.innerHTML = `<div class="p-3 text-muted small">No products found for "${q}". Try <a href="/search?q=${encodeURIComponent(q)}&ai=1">AI Search</a>.</div>`;
      box.classList.add('show');
      return;
    }
    box.innerHTML = results.map(p => `
      <a href="/products/${p.slug}" class="gc-suggestion-item text-decoration-none text-reset">
        <img src="${p.images?.[0] || '/images/placeholder.svg'}" width="36" height="36" style="object-fit:contain">
        <div>
          <div class="small fw-semibold">${p.name}</div>
          <div class="small text-muted">₹${p.price} • ${p.unit}</div>
        </div>
      </a>
    `).join('');
    box.classList.add('show');
  }

  input.addEventListener('input', (e) => runSearch(e.target.value.trim()));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') window.location.href = `/search?q=${encodeURIComponent(input.value.trim())}`;
  });
  document.addEventListener('click', (e) => {
    if (!box.contains(e.target) && e.target !== input) box.classList.remove('show');
  });
}

// ===================== Wishlist toggle (delegated) =====================
function initWishlistButtons() {
  document.body.addEventListener('click', async (e) => {
    const btn = e.target.closest('.gc-wishlist-btn');
    if (!btn) return;
    e.preventDefault();
    const productId = btn.dataset.productId;
    try {
      const { data } = await axios.post(`/api/wishlist/${productId}`);
      btn.classList.toggle('active', data.added);
      gcToast(data.added ? 'Added to wishlist' : 'Removed from wishlist');
    } catch (err) {
      if (err.response?.status === 401) window.location.href = '/login';
      else gcToast(err.response?.data?.message || 'Something went wrong', 'error');
    }
  });
}

// Global axios error helper for forms
function gcHandleError(err) {
  const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
  gcToast(msg, 'error');
}
