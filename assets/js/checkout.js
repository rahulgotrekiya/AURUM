/* ============================================
   AURUM — Checkout Page JavaScript
   ============================================ */

(function() {
  'use strict';

  let currentStep = 1;
  const totalSteps = 3;

  // ---- Step Navigation ----
  function showStep(step) {
    currentStep = step;

    // Update step indicators
    document.querySelectorAll('.checkout-step').forEach((el, i) => {
      el.classList.remove('active', 'completed');
      if (i + 1 < step) el.classList.add('completed');
      if (i + 1 === step) el.classList.add('active');
    });

    // Update panels
    document.querySelectorAll('.checkout-panel').forEach((panel, i) => {
      panel.classList.remove('active');
      if (i + 1 === step) panel.classList.add('active');
    });

    // Update buttons
    const prevBtn = document.getElementById('checkout-prev');
    const nextBtn = document.getElementById('checkout-next');
    
    if (prevBtn) prevBtn.style.display = step === 1 ? 'none' : 'inline-flex';
    if (nextBtn) {
      if (step === totalSteps) {
        nextBtn.textContent = 'Place Order';
        nextBtn.classList.add('btn-gold');
        nextBtn.classList.remove('btn-primary');
      } else {
        nextBtn.textContent = 'Continue';
        nextBtn.classList.remove('btn-gold');
        nextBtn.classList.add('btn-primary');
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---- Validation ----
  function validateStep(step) {
    let isValid = true;
    const panel = document.querySelector(`.checkout-panel:nth-child(${step})`);
    if (!panel) return true;

    // Clear previous errors
    panel.querySelectorAll('.form-input--error').forEach(el => el.classList.remove('form-input--error'));
    panel.querySelectorAll('.form-error').forEach(el => el.remove());

    if (step === 1) {
      // Shipping validation
      const fields = [
        { id: 'ship-fname', label: 'First name is required' },
        { id: 'ship-lname', label: 'Last name is required' },
        { id: 'ship-email', label: 'Valid email is required', type: 'email' },
        { id: 'ship-phone', label: 'Phone number is required', type: 'phone' },
        { id: 'ship-address', label: 'Address is required' },
        { id: 'ship-city', label: 'City is required' },
        { id: 'ship-state', label: 'State is required' },
        { id: 'ship-pin', label: 'PIN code is required', type: 'pin' }
      ];

      fields.forEach(f => {
        const input = document.getElementById(f.id);
        if (!input) return;
        const val = input.value.trim();

        let invalid = false;
        if (!val) {
          invalid = true;
        } else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          invalid = true;
        } else if (f.type === 'phone' && !/^[6-9]\d{9}$/.test(val)) {
          invalid = true;
        } else if (f.type === 'pin' && !/^\d{6}$/.test(val)) {
          invalid = true;
        }

        if (invalid) {
          isValid = false;
          input.classList.add('form-input--error');
          const err = document.createElement('div');
          err.className = 'form-error';
          err.textContent = f.label;
          input.parentElement.appendChild(err);
        }
      });

      // GSTIN validation (optional but must be valid if provided)
      const gstinInput = document.getElementById('ship-gstin');
      if (gstinInput && gstinInput.value.trim()) {
        const gstin = gstinInput.value.trim().toUpperCase();
        const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (!gstinRegex.test(gstin)) {
          isValid = false;
          gstinInput.classList.add('form-input--error');
          const err = document.createElement('div');
          err.className = 'form-error';
          err.textContent = 'Invalid GSTIN format (15-char alphanumeric, e.g., 27AAPFU0939F1ZV)';
          gstinInput.parentElement.appendChild(err);
        }
      }
    }

    if (step === 2) {
      // Payment validation
      const selectedPayment = document.querySelector('input[name="payment"]:checked');
      if (!selectedPayment) {
        isValid = false;
        AurumToast.show('Payment Required', 'Please select a payment method.', 'error');
      }
    }

    return isValid;
  }

  // ---- GSTIN Real-time Validation ----
  function initGSTINValidation() {
    const gstinInput = document.getElementById('ship-gstin');
    const gstinHint = document.getElementById('gstin-hint');
    if (!gstinInput) return;

    gstinInput.addEventListener('input', () => {
      const val = gstinInput.value.trim().toUpperCase();
      gstinInput.value = val;

      if (!val) {
        if (gstinHint) gstinHint.textContent = 'Optional — for B2B buyers';
        gstinInput.classList.remove('form-input--error');
        gstinHint.style.color = 'var(--color-text-muted)';
        return;
      }

      const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (regex.test(val)) {
        gstinInput.classList.remove('form-input--error');
        if (gstinHint) {
          gstinHint.textContent = '✓ Valid GSTIN format';
          gstinHint.style.color = 'var(--color-success)';
        }
      } else {
        gstinInput.classList.add('form-input--error');
        if (gstinHint) {
          gstinHint.textContent = `${val.length}/15 characters — Format: 27AAPFU0939F1ZV`;
          gstinHint.style.color = val.length === 15 ? 'var(--color-error)' : 'var(--color-text-muted)';
        }
      }
    });
  }

  // ---- Payment Method Selection ----
  function initPaymentMethods() {
    document.querySelectorAll('.payment-method').forEach(method => {
      method.addEventListener('click', () => {
        document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
        method.classList.add('selected');
        const radio = method.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });
  }

  // ---- Order Summary in Checkout ----
  function renderCheckoutSummary() {
    const container = document.getElementById('checkout-items');
    const totalEl = document.getElementById('checkout-total');
    if (!container) return;

    const items = AurumCart.items;
    container.innerHTML = items.map(item => `
      <div class="order-summary__row">
        <span>${item.name} × ${item.qty}</span>
        <span>${formatINR(item.price * item.qty)}</span>
      </div>
    `).join('');

    // Calculate totals
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const making = items.reduce((sum, i) => sum + (i.makingCharges || 0) * i.qty, 0);
    const gst = Math.round(subtotal * 0.03) + Math.round(making * 0.05);
    const total = subtotal + making + gst;

    if (totalEl) totalEl.textContent = formatINR(total);
  }

  // ---- Place Order ----
  function placeOrder() {
    AurumCart.clear();
    showStep(3);

    // Show confirmation
    const confirmPanel = document.getElementById('confirm-panel');
    if (confirmPanel) {
      confirmPanel.innerHTML = `
        <div style="text-align:center; padding: 3rem 1rem;">
          <div style="font-size:4rem; margin-bottom:1rem;">✓</div>
          <h2 class="heading-2" style="margin-bottom:1rem;">Order Placed Successfully!</h2>
          <p class="body-lg text-muted" style="margin-bottom:0.5rem;">Order #AUR-${Date.now().toString().slice(-8)}</p>
          <p class="text-muted" style="margin-bottom:2rem;">You'll receive a confirmation email shortly with your tax invoice.</p>
          <a href="index.html" class="btn btn-primary">Continue Shopping</a>
        </div>
      `;
    }
  }

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', () => {
    showStep(1);
    initGSTINValidation();
    initPaymentMethods();
    renderCheckoutSummary();

    const nextBtn = document.getElementById('checkout-next');
    const prevBtn = document.getElementById('checkout-prev');

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentStep === totalSteps) {
          placeOrder();
          return;
        }
        if (validateStep(currentStep)) {
          showStep(currentStep + 1);
          if (currentStep === 3) renderCheckoutSummary();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
          showStep(currentStep - 1);
        }
      });
    }
  });
})();
