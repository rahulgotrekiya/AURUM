/* ============================================
   AURUM — Product Detail Page JavaScript
   ============================================ */

(function() {
  'use strict';

  let currentProduct = null;
  let selectedVariant = '';
  let selectedImageIndex = 0;

  // ---- Load Product from URL ----
  function loadProduct() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('id') || 'prod-001';
    currentProduct = ProductData.find(p => p.id === productId) || ProductData[0];

    if (currentProduct) {
      renderProductDetail();
      renderGallery();
      renderVariants();
      renderRelated();
      updateBreadcrumb();
    }
  }

  // ---- Render Product Detail ----
  function renderProductDetail() {
    const nameEl = document.getElementById('product-name');
    const priceEl = document.getElementById('product-price');
    const metalEl = document.getElementById('product-metal');
    const purityEl = document.getElementById('product-purity');
    const weightEl = document.getElementById('product-weight');
    const makingEl = document.getElementById('product-making');
    const gstEl = document.getElementById('product-gst');
    const totalEl = document.getElementById('product-total');
    const categoryEl = document.getElementById('product-category');

    if (nameEl) nameEl.textContent = currentProduct.name;
    if (categoryEl) categoryEl.textContent = currentProduct.category;
    if (metalEl) metalEl.textContent = currentProduct.metal;
    if (purityEl) purityEl.textContent = currentProduct.purity;
    if (weightEl) weightEl.textContent = `${currentProduct.weight}g`;

    const goldValue = currentProduct.price;
    const makingCharges = currentProduct.makingCharges;
    const goldGST = Math.round(goldValue * 0.03);
    const makingGST = Math.round(makingCharges * 0.05);
    const totalGST = goldGST + makingGST;
    const totalPrice = goldValue + makingCharges + totalGST;

    if (priceEl) priceEl.textContent = formatINR(goldValue);
    if (makingEl) makingEl.textContent = formatINR(makingCharges);
    if (gstEl) gstEl.textContent = formatINR(totalGST);
    if (totalEl) totalEl.textContent = formatINR(totalPrice);

    // Set initial variant
    selectedVariant = currentProduct.variants[0] || '';
  }

  // ---- Render Gallery ----
  function renderGallery() {
    const mainImage = document.getElementById('gallery-main-img');
    const thumbsContainer = document.getElementById('gallery-thumbs');

    if (!mainImage || !thumbsContainer) return;

    mainImage.src = currentProduct.images[0];
    mainImage.alt = currentProduct.name;

    thumbsContainer.innerHTML = currentProduct.images.map((img, i) => `
      <div class="gallery__thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
        <img src="${img}" alt="${currentProduct.name} view ${i + 1}">
      </div>
    `).join('');

    thumbsContainer.querySelectorAll('.gallery__thumb').forEach(thumb => {
      thumb.addEventListener('click', () => {
        selectedImageIndex = parseInt(thumb.dataset.index);
        mainImage.src = currentProduct.images[selectedImageIndex];
        thumbsContainer.querySelectorAll('.gallery__thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });
  }

  // ---- Render Variants ----
  function renderVariants() {
    const container = document.getElementById('variant-selector');
    if (!container) return;

    container.innerHTML = currentProduct.variants.map((v, i) => `
      <div class="variant-option ${i === 0 ? 'active' : ''}" data-variant="${v}">${v}</div>
    `).join('');

    container.querySelectorAll('.variant-option').forEach(opt => {
      opt.addEventListener('click', () => {
        container.querySelectorAll('.variant-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        selectedVariant = opt.dataset.variant;
      });
    });
  }

  // ---- Add to Cart ----
  function initAddToCart() {
    const addBtn = document.getElementById('add-to-cart-btn');
    const wishBtn = document.getElementById('wishlist-btn');

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        if (!currentProduct) return;
        AurumCart.add({
          id: currentProduct.id,
          name: currentProduct.name,
          price: currentProduct.price,
          makingCharges: currentProduct.makingCharges,
          image: currentProduct.images[0],
          weight: currentProduct.weight,
          variant: selectedVariant
        });
      });
    }

    if (wishBtn) {
      wishBtn.addEventListener('click', () => {
        if (!currentProduct) return;
        AurumWishlist.toggle(currentProduct.id);
        wishBtn.classList.toggle('active');
        const svg = wishBtn.querySelector('svg');
        if (svg) {
          svg.style.fill = AurumWishlist.has(currentProduct.id) ? '#B33A3A' : 'none';
          svg.style.stroke = AurumWishlist.has(currentProduct.id) ? '#B33A3A' : 'currentColor';
        }
      });
    }
  }

  // ---- Render Related Products ----
  function renderRelated() {
    const container = document.getElementById('related-products');
    if (!container || !currentProduct) return;

    const related = ProductData
      .filter(p => p.id !== currentProduct.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);

    container.innerHTML = related.map(p => createProductCard(p)).join('');
  }

  // ---- Update Breadcrumb ----
  function updateBreadcrumb() {
    const crumbCategory = document.getElementById('breadcrumb-category');
    const crumbProduct = document.getElementById('breadcrumb-product');

    if (crumbCategory && currentProduct) {
      crumbCategory.textContent = currentProduct.category;
    }
    if (crumbProduct && currentProduct) {
      crumbProduct.textContent = currentProduct.name;
    }
  }

  // ---- Gallery Swipe Gestures ----
  function initGallerySwipe() {
    const galleryMain = document.querySelector('.gallery__main');
    if (!galleryMain || !currentProduct) return;

    detectSwipe(galleryMain, (swipe) => {
      const total = currentProduct.images.length;
      if (swipe.direction === 'left') {
        selectedImageIndex = (selectedImageIndex + 1) % total;
      } else if (swipe.direction === 'right') {
        selectedImageIndex = (selectedImageIndex - 1 + total) % total;
      } else {
        return;
      }

      const mainImg = document.getElementById('gallery-main-img');
      const thumbs = document.querySelectorAll('.gallery__thumb');
      if (mainImg) mainImg.src = currentProduct.images[selectedImageIndex];
      thumbs.forEach(t => t.classList.remove('active'));
      if (thumbs[selectedImageIndex]) thumbs[selectedImageIndex].classList.add('active');
    }, { threshold: 40 });
  }

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', () => {
    loadProduct();
    initAddToCart();
    initGallerySwipe();
  });
})();
