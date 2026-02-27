/* ============================================
   AURUM — Main JavaScript (Shared Utilities)
   ============================================ */

// ---- Cart State ----
const AurumCart = {
  items: JSON.parse(localStorage.getItem('aurum_cart') || '[]'),

  save() {
    localStorage.setItem('aurum_cart', JSON.stringify(this.items));
    this.updateBadge();
    document.dispatchEvent(new CustomEvent('cart:updated', { detail: this.items }));
  },

  add(product) {
    const existing = this.items.find(i => i.id === product.id && i.variant === product.variant);
    if (existing) {
      existing.qty += product.qty || 1;
    } else {
      this.items.push({ ...product, qty: product.qty || 1 });
    }
    this.save();
    AurumToast.show('Added to Cart', `${product.name} has been added to your cart.`, 'success');
  },

  remove(id, variant) {
    this.items = this.items.filter(i => !(i.id === id && i.variant === variant));
    this.save();
  },

  updateQty(id, variant, qty) {
    const item = this.items.find(i => i.id === id && i.variant === variant);
    if (item) {
      item.qty = Math.max(1, qty);
      this.save();
    }
  },

  clear() {
    this.items = [];
    this.save();
  },

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  getMakingCharges() {
    return this.items.reduce((sum, i) => sum + (i.makingCharges || 0) * i.qty, 0);
  },

  getCount() {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
  },

  updateBadge() {
    const badges = document.querySelectorAll('.navbar__cart-count, .cart-count-badge');
    const count = this.getCount();
    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
      badge.classList.remove('bump');
      void badge.offsetWidth; // Force reflow
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 300);
    });
  }
};

// ---- Toast Notification System ----
const AurumToast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(title, message, type = 'info', duration = 4000) {
    this.init();

    const icons = {
      success: '<svg viewBox="0 0 24 24" fill="none" stroke="#2D7A3A" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="#B33A3A" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
      warning: '<svg viewBox="0 0 24 24" fill="none" stroke="#C08B30" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="#C9A96E" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
      <div class="toast__icon">${icons[type] || icons.info}</div>
      <div class="toast__content">
        <div class="toast__title">${title}</div>
        <div class="toast__message">${message}</div>
      </div>
      <div class="toast__close" onclick="this.parentElement.classList.add('removing'); setTimeout(() => this.parentElement.remove(), 300);">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </div>
    `;

    this.container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

// ---- Mobile Navigation ----
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const drawer = document.querySelector('.mobile-drawer');
  const overlay = document.querySelector('.mobile-drawer__overlay');

  if (!hamburger || !drawer) return;

  function toggleDrawer() {
    const isOpen = drawer.classList.toggle('open');
    hamburger.classList.toggle('active');
    if (overlay) overlay.classList.toggle('visible', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', toggleDrawer);
  if (overlay) overlay.addEventListener('click', toggleDrawer);

  // Close on link click
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (drawer.classList.contains('open')) toggleDrawer();
    });
  });
}

// ---- Navbar Scroll Effect ----
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const isTransparent = navbar.classList.contains('navbar--transparent');

  function onScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar--solid');
      if (isTransparent) navbar.classList.remove('navbar--transparent');
    } else {
      navbar.classList.remove('navbar--solid');
      if (isTransparent) navbar.classList.add('navbar--transparent');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ---- Smooth Scroll for Anchors ----
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ---- Intersection Observer for Animations ----
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in-up');
        entry.target.style.opacity = '1';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('[data-animate]').forEach(el => {
    el.style.opacity = '0';
    observer.observe(el);
  });
}

// ---- Wishlist ----
const AurumWishlist = {
  items: JSON.parse(localStorage.getItem('aurum_wishlist') || '[]'),

  save() {
    localStorage.setItem('aurum_wishlist', JSON.stringify(this.items));
  },

  toggle(id) {
    const idx = this.items.indexOf(id);
    if (idx > -1) {
      this.items.splice(idx, 1);
      AurumToast.show('Removed from Wishlist', 'Item removed from your wishlist.', 'info');
    } else {
      this.items.push(id);
      AurumToast.show('Added to Wishlist', 'Item added to your wishlist.', 'success');
    }
    this.save();
  },

  has(id) {
    return this.items.includes(id);
  }
};

// ---- Format Currency ----
function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  });
}

// ---- Product Data Store ----
const ProductData = [
  {
    id: 'prod-001',
    name: 'Aria Solitaire Ring',
    category: 'Rings',
    metal: '18K Gold',
    purity: '75%',
    weight: 4.2,
    price: 42500,
    makingCharges: 3200,
    image: 'https://picsum.photos/seed/ring1/600/800',
    images: [
      'https://picsum.photos/seed/ring1/600/800',
      'https://picsum.photos/seed/ring1b/600/800',
      'https://picsum.photos/seed/ring1c/600/800',
      'https://picsum.photos/seed/ring1d/600/800'
    ],
    badge: 'Bestseller',
    variants: ['6', '7', '8', '9', '10']
  },
  {
    id: 'prod-002',
    name: 'Lumina Bangles',
    category: 'Bangles',
    metal: '22K Gold',
    purity: '91.6%',
    weight: 18.5,
    price: 125000,
    makingCharges: 8500,
    image: 'https://picsum.photos/seed/bangle1/600/800',
    images: [
      'https://picsum.photos/seed/bangle1/600/800',
      'https://picsum.photos/seed/bangle1b/600/800',
      'https://picsum.photos/seed/bangle1c/600/800',
      'https://picsum.photos/seed/bangle1d/600/800'
    ],
    badge: 'New',
    variants: ['2.4', '2.6', '2.8']
  },
  {
    id: 'prod-003',
    name: 'Heritage Kundan Set',
    category: 'Necklaces',
    metal: '22K Gold',
    purity: '91.6%',
    weight: 45.0,
    price: 345000,
    makingCharges: 22000,
    image: 'https://picsum.photos/seed/necklace1/600/800',
    images: [
      'https://picsum.photos/seed/necklace1/600/800',
      'https://picsum.photos/seed/necklace1b/600/800',
      'https://picsum.photos/seed/necklace1c/600/800',
      'https://picsum.photos/seed/necklace1d/600/800'
    ],
    badge: '',
    variants: ['Standard']
  },
  {
    id: 'prod-004',
    name: 'Minimal Gold Chain',
    category: 'Chains',
    metal: '18K Gold',
    purity: '75%',
    weight: 8.0,
    price: 56000,
    makingCharges: 4200,
    image: 'https://picsum.photos/seed/chain1/600/800',
    images: [
      'https://picsum.photos/seed/chain1/600/800',
      'https://picsum.photos/seed/chain1b/600/800',
      'https://picsum.photos/seed/chain1c/600/800',
      'https://picsum.photos/seed/chain1d/600/800'
    ],
    badge: '',
    variants: ['16"', '18"', '20"', '22"']
  },
  {
    id: 'prod-005',
    name: 'Celestia Diamond Pendant',
    category: 'Pendants',
    metal: '18K White Gold',
    purity: '75%',
    weight: 3.5,
    price: 68000,
    makingCharges: 5500,
    image: 'https://picsum.photos/seed/pendant1/600/800',
    images: [
      'https://picsum.photos/seed/pendant1/600/800',
      'https://picsum.photos/seed/pendant1b/600/800',
      'https://picsum.photos/seed/pendant1c/600/800',
      'https://picsum.photos/seed/pendant1d/600/800'
    ],
    badge: 'Trending',
    variants: ['Standard']
  },
  {
    id: 'prod-006',
    name: 'Royal Jhumka Earrings',
    category: 'Earrings',
    metal: '22K Gold',
    purity: '91.6%',
    weight: 12.0,
    price: 89000,
    makingCharges: 6500,
    image: 'https://picsum.photos/seed/earring1/600/800',
    images: [
      'https://picsum.photos/seed/earring1/600/800',
      'https://picsum.photos/seed/earring1b/600/800',
      'https://picsum.photos/seed/earring1c/600/800',
      'https://picsum.photos/seed/earring1d/600/800'
    ],
    badge: '',
    variants: ['Standard']
  },
  {
    id: 'prod-007',
    name: 'Eternity Band',
    category: 'Rings',
    metal: '18K Rose Gold',
    purity: '75%',
    weight: 3.8,
    price: 38000,
    makingCharges: 2800,
    image: 'https://picsum.photos/seed/ring2/600/800',
    images: [
      'https://picsum.photos/seed/ring2/600/800',
      'https://picsum.photos/seed/ring2b/600/800',
      'https://picsum.photos/seed/ring2c/600/800',
      'https://picsum.photos/seed/ring2d/600/800'
    ],
    badge: '',
    variants: ['5', '6', '7', '8', '9']
  },
  {
    id: 'prod-008',
    name: 'Maharani Temple Necklace',
    category: 'Necklaces',
    metal: '22K Gold',
    purity: '91.6%',
    weight: 52.0,
    price: 420000,
    makingCharges: 28000,
    image: 'https://picsum.photos/seed/necklace2/600/800',
    images: [
      'https://picsum.photos/seed/necklace2/600/800',
      'https://picsum.photos/seed/necklace2b/600/800',
      'https://picsum.photos/seed/necklace2c/600/800',
      'https://picsum.photos/seed/necklace2d/600/800'
    ],
    badge: 'Limited Edition',
    variants: ['Standard']
  },
  {
    id: 'prod-009',
    name: 'Whisper Thin Bracelet',
    category: 'Bracelets',
    metal: '18K Gold',
    purity: '75%',
    weight: 6.5,
    price: 45000,
    makingCharges: 3500,
    image: 'https://picsum.photos/seed/bracelet1/600/800',
    images: [
      'https://picsum.photos/seed/bracelet1/600/800',
      'https://picsum.photos/seed/bracelet1b/600/800',
      'https://picsum.photos/seed/bracelet1c/600/800',
      'https://picsum.photos/seed/bracelet1d/600/800'
    ],
    badge: 'New',
    variants: ['S', 'M', 'L']
  },
  {
    id: 'prod-010',
    name: 'Classic Nose Pin',
    category: 'Nose Pins',
    metal: '22K Gold',
    purity: '91.6%',
    weight: 0.8,
    price: 8500,
    makingCharges: 1200,
    image: 'https://picsum.photos/seed/nosepin1/600/800',
    images: [
      'https://picsum.photos/seed/nosepin1/600/800',
      'https://picsum.photos/seed/nosepin1b/600/800',
      'https://picsum.photos/seed/nosepin1c/600/800',
      'https://picsum.photos/seed/nosepin1d/600/800'
    ],
    badge: '',
    variants: ['Standard']
  },
  {
    id: 'prod-011',
    name: 'Zenith Cuff Links',
    category: 'Accessories',
    metal: '18K Gold',
    purity: '75%',
    weight: 9.0,
    price: 62000,
    makingCharges: 4800,
    image: 'https://picsum.photos/seed/cuff1/600/800',
    images: [
      'https://picsum.photos/seed/cuff1/600/800',
      'https://picsum.photos/seed/cuff1b/600/800',
      'https://picsum.photos/seed/cuff1c/600/800',
      'https://picsum.photos/seed/cuff1d/600/800'
    ],
    badge: '',
    variants: ['Standard']
  },
  {
    id: 'prod-012',
    name: 'Prism Studs',
    category: 'Earrings',
    metal: '18K White Gold',
    purity: '75%',
    weight: 2.2,
    price: 28000,
    makingCharges: 2200,
    image: 'https://picsum.photos/seed/studs1/600/800',
    images: [
      'https://picsum.photos/seed/studs1/600/800',
      'https://picsum.photos/seed/studs1b/600/800',
      'https://picsum.photos/seed/studs1c/600/800',
      'https://picsum.photos/seed/studs1d/600/800'
    ],
    badge: 'Trending',
    variants: ['Standard']
  }
];

// ---- Generate Product Card HTML ----
function createProductCard(product) {
  const wishActive = AurumWishlist.has(product.id) ? 'color: #B33A3A; fill: #B33A3A;' : '';
  return `
    <div class="product-card" data-id="${product.id}" data-category="${product.category}" data-metal="${product.metal}" data-price="${product.price}" data-weight="${product.weight}">
      <div class="product-card__image-wrap">
        <img class="product-card__image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.badge ? `<div class="product-card__badge">${product.badge}</div>` : ''}
        <div class="product-card__wishlist" onclick="event.preventDefault(); event.stopPropagation(); AurumWishlist.toggle('${product.id}'); this.querySelector('svg').style.cssText = AurumWishlist.has('${product.id}') ? 'fill:#B33A3A;stroke:#B33A3A;' : '';">
          <svg viewBox="0 0 24 24" style="${wishActive}"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
        </div>
        <div class="product-card__actions">
          <button class="btn btn-primary btn-sm" onclick="event.preventDefault(); event.stopPropagation(); AurumCart.add({id:'${product.id}', name:'${product.name}', price:${product.price}, makingCharges:${product.makingCharges}, image:'${product.image}', weight:${product.weight}, variant:'${product.variants[0]}'})">Add to Cart</button>
        </div>
      </div>
      <a href="product.html?id=${product.id}" class="product-card__info">
        <div class="product-card__category">${product.category}</div>
        <div class="product-card__name">${product.name}</div>
        <div class="product-card__meta">
          <span class="product-card__weight">${product.weight}g · ${product.metal}</span>
        </div>
        <div class="product-card__price">${formatINR(product.price)}</div>
      </a>
    </div>
  `;
}

// ---- Touch Device Detection ----
function initTouchDetection() {
  let touchDetected = false;
  let mouseDetected = false;

  function onFirstTouch() {
    if (!touchDetected) {
      touchDetected = true;
      document.body.classList.add('touch-device');
      document.body.classList.remove('mouse-device');
    }
  }

  function onMouseMove(e) {
    // Only flag mouse if it's a real mouse (not touch-simulated)
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    if (!mouseDetected && !touchDetected) {
      mouseDetected = true;
      document.body.classList.add('mouse-device');
    }
  }

  window.addEventListener('touchstart', onFirstTouch, { passive: true, once: true });
  window.addEventListener('mousemove', onMouseMove, { passive: true });
}

// ---- Swipe Gesture Utility ----
function detectSwipe(element, callback, options = {}) {
  const threshold = options.threshold || 50;
  let startX = 0, startY = 0, startTime = 0;

  element.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    startTime = Date.now();
  }, { passive: true });

  element.addEventListener('touchend', (e) => {
    if (!startTime) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    const elapsed = Date.now() - startTime;

    // Must be fast enough to be a swipe (< 500ms)
    if (elapsed > 500) return;

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx < threshold && absDy < threshold) return;

    let direction;
    if (absDx > absDy) {
      direction = dx > 0 ? 'right' : 'left';
    } else {
      direction = dy > 0 ? 'down' : 'up';
    }

    callback({
      direction,
      distance: Math.max(absDx, absDy),
      dx,
      dy,
      elapsed
    });

    startTime = 0;
  }, { passive: true });
}

// ---- Init on DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
  initTouchDetection();
  initMobileNav();
  initNavbarScroll();
  initSmoothScroll();
  initScrollAnimations();
  AurumCart.updateBadge();
});
