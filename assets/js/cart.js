/* ============================================
   AURUM — Cart Page JavaScript
   ============================================ */

(function() {
  'use strict';

  const cartItemsContainer = document.getElementById('cart-items');
  const cartEmptyState = document.getElementById('cart-empty');
  const cartContent = document.getElementById('cart-content');
  const subtotalEl = document.getElementById('cart-subtotal');
  const makingEl = document.getElementById('cart-making');
  const cgstEl = document.getElementById('cart-cgst');
  const sgstEl = document.getElementById('cart-sgst');
  const totalEl = document.getElementById('cart-total');
  const itemCountEl = document.getElementById('cart-item-count');
  const promoInput = document.getElementById('promo-input');
  const promoBtn = document.getElementById('promo-apply');
  const promoMessage = document.getElementById('promo-message');

  let promoDiscount = 0;
  const validPromoCodes = {
    'AURUM10': 0.10,
    'GOLD5': 0.05,
    'WELCOME15': 0.15
  };

  // ---- Render Cart ----
  function renderCart() {
    const items = AurumCart.items;

    if (items.length === 0) {
      if (cartContent) cartContent.style.display = 'none';
      if (cartEmptyState) cartEmptyState.style.display = 'block';
      return;
    }

    if (cartContent) cartContent.style.display = 'grid';
    if (cartEmptyState) cartEmptyState.style.display = 'none';

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = items.map(item => `
        <div class="cart-item" data-id="${item.id}" data-variant="${item.variant}">
          <img class="cart-item__image" src="${item.image}" alt="${item.name}">
          <div class="cart-item__info">
            <div class="cart-item__name">${item.name}</div>
            <div class="cart-item__meta">Size: ${item.variant} · ${item.weight}g</div>
            <div class="cart-item__remove" onclick="removeCartItem('${item.id}', '${item.variant}')">Remove</div>
          </div>
          <div class="cart-item__actions">
            <div class="cart-item__price">${formatINR(item.price * item.qty)}</div>
            <div class="qty-stepper">
              <div class="qty-stepper__btn" onclick="updateCartQty('${item.id}', '${item.variant}', ${item.qty - 1})">−</div>
              <div class="qty-stepper__value">${item.qty}</div>
              <div class="qty-stepper__btn" onclick="updateCartQty('${item.id}', '${item.variant}', ${item.qty + 1})">+</div>
            </div>
          </div>
        </div>
      `).join('');
    }

    updateTotals();
  }

  // ---- Update Totals ----
  function updateTotals() {
    const items = AurumCart.items;
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const makingCharges = items.reduce((sum, i) => sum + (i.makingCharges || 0) * i.qty, 0);
    const goldGST = Math.round(subtotal * 0.03);   // 3% on gold value
    const makingGST = Math.round(makingCharges * 0.05);  // 5% on making
    const cgst = Math.round((goldGST + makingGST) / 2);
    const sgst = cgst;
    const discount = Math.round((subtotal + makingCharges) * promoDiscount);
    const total = subtotal + makingCharges + cgst + sgst - discount;

    if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
    if (makingEl) makingEl.textContent = formatINR(makingCharges);
    if (cgstEl) cgstEl.textContent = formatINR(cgst);
    if (sgstEl) sgstEl.textContent = formatINR(sgst);
    if (totalEl) totalEl.textContent = formatINR(total);
    if (itemCountEl) itemCountEl.textContent = `${AurumCart.getCount()} item${AurumCart.getCount() !== 1 ? 's' : ''}`;

    const discountRow = document.getElementById('cart-discount-row');
    const discountEl = document.getElementById('cart-discount');
    if (discountRow && discountEl) {
      if (promoDiscount > 0) {
        discountRow.style.display = 'flex';
        discountEl.textContent = `−${formatINR(discount)}`;
      } else {
        discountRow.style.display = 'none';
      }
    }
  }

  // ---- Global functions for inline onclick ----
  window.removeCartItem = function(id, variant) {
    AurumCart.remove(id, variant);
    renderCart();
    AurumToast.show('Removed', 'Item removed from cart.', 'info');
  };

  window.updateCartQty = function(id, variant, qty) {
    if (qty < 1) {
      AurumCart.remove(id, variant);
      AurumToast.show('Removed', 'Item removed from cart.', 'info');
    } else {
      AurumCart.updateQty(id, variant, qty);
    }
    renderCart();
  };

  // ---- Promo Code ----
  function initPromo() {
    if (promoBtn) {
      promoBtn.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();
        if (validPromoCodes[code]) {
          promoDiscount = validPromoCodes[code];
          if (promoMessage) {
            promoMessage.textContent = `Code "${code}" applied! ${Math.round(promoDiscount * 100)}% off`;
            promoMessage.style.color = 'var(--color-success)';
          }
          promoInput.disabled = true;
          promoBtn.textContent = 'Applied';
          promoBtn.disabled = true;
          updateTotals();
          AurumToast.show('Promo Applied', `You got ${Math.round(promoDiscount * 100)}% off!`, 'success');
        } else {
          if (promoMessage) {
            promoMessage.textContent = 'Invalid promo code. Try AURUM10, GOLD5, or WELCOME15';
            promoMessage.style.color = 'var(--color-error)';
          }
          AurumToast.show('Invalid Code', 'That promo code is not valid.', 'error');
        }
      });
    }
  }

  // ---- Listen for cart updates ----
  document.addEventListener('cart:updated', () => {
    renderCart();
  });

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    initPromo();
  });
})();
