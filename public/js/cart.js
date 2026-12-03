// ===================== Add to cart (delegated, works on listing/details/wishlist pages) =====================
document.body.addEventListener('click', async (e) => {
  const btn = e.target.closest('.gc-add-to-cart-btn');
  if (!btn) return;
  const productId = btn.dataset.productId;
  const variantLabel = btn.dataset.variant || null;
  try {
    btn.disabled = true;
    const { data } = await axios.post('/api/cart/add', { productId, variantLabel, quantity: 1 });
    gcToast(data.message);
    const badge = document.getElementById('cartCountBadge');
    if (badge) badge.textContent = data.itemCount;
  } catch (err) {
    if (err.response?.status === 401) { window.location.href = '/login'; return; }
    gcHandleError(err);
  } finally {
    btn.disabled = false;
  }
});

// ===================== Cart page specific logic =====================
async function updateCartQty(itemId, quantity) {
  try {
    await axios.patch(`/api/cart/item/${itemId}`, { quantity });
    location.reload();
  } catch (err) { gcHandleError(err); }
}

async function removeCartItem(itemId) {
  try {
    await axios.delete(`/api/cart/item/${itemId}`);
    location.reload();
  } catch (err) { gcHandleError(err); }
}

async function toggleSaveForLater(itemId) {
  try {
    await axios.patch(`/api/cart/item/${itemId}/save-for-later`);
    location.reload();
  } catch (err) { gcHandleError(err); }
}

document.addEventListener('DOMContentLoaded', () => {
  const couponForm = document.getElementById('couponForm');
  if (couponForm) {
    couponForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = document.getElementById('couponInput').value.trim();
      try {
        await axios.post('/api/cart/coupon', { code });
        gcToast('Coupon applied!');
        location.reload();
      } catch (err) { gcHandleError(err); }
    });
  }

  const removeCouponBtn = document.getElementById('removeCouponBtn');
  if (removeCouponBtn) {
    removeCouponBtn.addEventListener('click', async () => {
      await axios.delete('/api/cart/coupon');
      location.reload();
    });
  }
});
