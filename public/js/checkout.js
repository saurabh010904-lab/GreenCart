document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('checkoutForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const addressId = document.querySelector('input[name="addressId"]:checked')?.value;
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value;

    if (!addressId) return gcToast('Please select a delivery address', 'error');
    if (!paymentMethod) return gcToast('Please select a payment method', 'error');

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';

    try {
      if (paymentMethod === 'COD') {
        const { data } = await axios.post('/api/orders/place', { addressId, paymentMethod });
        window.location.href = `/order-success/${data.orderId}`;
        return;
      }

      // Razorpay flow
      const { data: rpData } = await axios.post('/api/orders/razorpay/create');
      const options = {
        key: form.dataset.razorpayKey,
        amount: rpData.order.amount,
        currency: 'INR',
        name: 'GreenCart',
        description: 'Grocery order payment',
        order_id: rpData.order.id,
        handler: async function (response) {
          try {
            const { data } = await axios.post('/api/orders/place', {
              addressId,
              paymentMethod: 'RAZORPAY',
              razorpay: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature
              }
            });
            window.location.href = `/order-success/${data.orderId}`;
          } catch (err) {
            gcHandleError(err);
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Place Order';
          }
        },
        modal: {
          ondismiss: function () {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Place Order';
          }
        },
        theme: { color: '#0c831f' }
      };
      const rzp = new Razorpay(options);
      rzp.open();
    } catch (err) {
      gcHandleError(err);
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Place Order';
    }
  });
});
