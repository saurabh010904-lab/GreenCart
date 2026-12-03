const GST_RATE = 0.05; // 5% on grocery items - adjust per category if needed
const FREE_DELIVERY_THRESHOLD = 199;
const STANDARD_DELIVERY_CHARGE = 25;

function calculateItemsTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function calculateDeliveryCharge(itemsTotal) {
  return itemsTotal >= FREE_DELIVERY_THRESHOLD || itemsTotal === 0 ? 0 : STANDARD_DELIVERY_CHARGE;
}

function calculateGST(itemsTotal) {
  return Math.round(itemsTotal * GST_RATE * 100) / 100;
}

function applyCoupon(itemsTotal, coupon) {
  if (!coupon) return 0;
  if (itemsTotal < coupon.minOrderValue) return 0;

  let discount = 0;
  if (coupon.discountType === 'flat') discount = coupon.discountValue;
  if (coupon.discountType === 'percent') {
    discount = (itemsTotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  }
  return Math.round(Math.min(discount, itemsTotal) * 100) / 100;
}

function buildOrderSummary(items, coupon = null) {
  const itemsTotal = calculateItemsTotal(items);
  const couponDiscount = applyCoupon(itemsTotal, coupon);
  const deliveryCharge = calculateDeliveryCharge(itemsTotal - couponDiscount);
  const gstAmount = calculateGST(itemsTotal - couponDiscount);
  const grandTotal = Math.round((itemsTotal - couponDiscount + deliveryCharge + gstAmount) * 100) / 100;

  return { itemsTotal, couponDiscount, deliveryCharge, gstAmount, grandTotal };
}

module.exports = { buildOrderSummary, calculateItemsTotal, FREE_DELIVERY_THRESHOLD };
