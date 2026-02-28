/* ============================================
   AURUM — Shop Page JavaScript
   ============================================ */

(function() {
  'use strict';

  const shopGrid = document.getElementById('shop-grid');
  const sortSelect = document.getElementById('shop-sort');
  const productCount = document.getElementById('product-count');
  const filterForm = document.getElementById('filter-form');
  const filterToggleBtn = document.getElementById('filter-toggle');
  const filterSidebar = document.getElementById('filter-sidebar');
  const filterOverlay = document.getElementById('filter-overlay');
  const filterCloseBtn = document.getElementById('filter-close');
  const clearFiltersBtn = document.getElementById('clear-filters');

  let currentProducts = [...ProductData];
  let activeFilters = {
    categories: [],
    metals: [],
    priceMin: 0,
    priceMax: Infinity,
    weightMin: 0,
    weightMax: Infinity
  };

  // ---- Skeleton Loading ----
  function showSkeletons(count = 8) {
    if (!shopGrid) return;
    shopGrid.innerHTML = '';
    for (let i = 0; i < count; i++) {
      shopGrid.innerHTML += `
        <div class="skeleton-card">
          <div class="skeleton skeleton-image"></div>
          <div style="padding: 1rem;">
            <div class="skeleton skeleton-text w-50"></div>
            <div class="skeleton skeleton-text w-75"></div>
            <div class="skeleton skeleton-text w-25"></div>
          </div>
        </div>
      `;
    }
  }

  // ---- Render Products ----
  function renderProducts(products) {
    if (!shopGrid) return;

    if (products.length === 0) {
      shopGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding: 4rem 1rem;">
          <h3 class="heading-3" style="margin-bottom:1rem;">No Products Found</h3>
          <p class="text-muted">Try adjusting your filters to find what you're looking for.</p>
          <button class="btn btn-secondary" style="margin-top:1.5rem;" onclick="document.getElementById('clear-filters').click()">Clear All Filters</button>
        </div>
      `;
    } else {
      shopGrid.innerHTML = products.map(p => createProductCard(p)).join('');
    }

    if (productCount) {
      productCount.textContent = `${products.length} product${products.length !== 1 ? 's' : ''}`;
    }
  }

  // ---- Filter Products ----
  function filterProducts() {
    let filtered = [...ProductData];

    if (activeFilters.categories.length > 0) {
      filtered = filtered.filter(p => activeFilters.categories.includes(p.category));
    }
    if (activeFilters.metals.length > 0) {
      filtered = filtered.filter(p => activeFilters.metals.includes(p.metal));
    }
    if (activeFilters.priceMin > 0) {
      filtered = filtered.filter(p => p.price >= activeFilters.priceMin);
    }
    if (activeFilters.priceMax < Infinity) {
      filtered = filtered.filter(p => p.price <= activeFilters.priceMax);
    }
    if (activeFilters.weightMin > 0) {
      filtered = filtered.filter(p => p.weight >= activeFilters.weightMin);
    }
    if (activeFilters.weightMax < Infinity) {
      filtered = filtered.filter(p => p.weight <= activeFilters.weightMax);
    }

    currentProducts = filtered;
    sortProducts();
  }

  // ---- Sort Products ----
  function sortProducts() {
    if (!sortSelect) return;
    const sortBy = sortSelect.value;

    switch (sortBy) {
      case 'price-low':
        currentProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        currentProducts.sort((a, b) => b.price - a.price);
        break;
      case 'weight-low':
        currentProducts.sort((a, b) => a.weight - b.weight);
        break;
      case 'weight-high':
        currentProducts.sort((a, b) => b.weight - a.weight);
        break;
      case 'newest':
        currentProducts.sort((a, b) => b.id.localeCompare(a.id));
        break;
      default:
        break;
    }

    renderProducts(currentProducts);
  }

  // ---- Filter Event Listeners ----
  function initFilters() {
    // Category checkboxes
    document.querySelectorAll('input[data-filter="category"]').forEach(cb => {
      cb.addEventListener('change', () => {
        activeFilters.categories = [...document.querySelectorAll('input[data-filter="category"]:checked')].map(el => el.value);
        filterProducts();
      });
    });

    // Metal checkboxes
    document.querySelectorAll('input[data-filter="metal"]').forEach(cb => {
      cb.addEventListener('change', () => {
        activeFilters.metals = [...document.querySelectorAll('input[data-filter="metal"]:checked')].map(el => el.value);
        filterProducts();
      });
    });

    // Price range
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    if (priceMin) {
      priceMin.addEventListener('input', debounce(() => {
        activeFilters.priceMin = Number(priceMin.value) || 0;
        filterProducts();
      }, 500));
    }
    if (priceMax) {
      priceMax.addEventListener('input', debounce(() => {
        activeFilters.priceMax = Number(priceMax.value) || Infinity;
        filterProducts();
      }, 500));
    }

    // Weight range
    const weightMin = document.getElementById('weight-min');
    const weightMax = document.getElementById('weight-max');
    if (weightMin) {
      weightMin.addEventListener('input', debounce(() => {
        activeFilters.weightMin = Number(weightMin.value) || 0;
        filterProducts();
      }, 500));
    }
    if (weightMax) {
      weightMax.addEventListener('input', debounce(() => {
        activeFilters.weightMax = Number(weightMax.value) || Infinity;
        filterProducts();
      }, 500));
    }

    // Sort
    if (sortSelect) {
      sortSelect.addEventListener('change', () => sortProducts());
    }

    // Clear filters
    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', () => {
        document.querySelectorAll('input[data-filter]').forEach(el => el.checked = false);
        ['price-min', 'price-max', 'weight-min', 'weight-max'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.value = '';
        });
        activeFilters = {
          categories: [],
          metals: [],
          priceMin: 0,
          priceMax: Infinity,
          weightMin: 0,
          weightMax: Infinity
        };
        filterProducts();
      });
    }

    // Filter group collapse
    document.querySelectorAll('.filter-group__title').forEach(title => {
      title.addEventListener('click', () => {
        title.parentElement.classList.toggle('collapsed');
      });
    });
  }

  // ---- Mobile Filter Toggle ----
  function initMobileFilter() {
    if (filterToggleBtn && filterSidebar) {
      filterToggleBtn.addEventListener('click', () => {
        filterSidebar.classList.add('open');
        if (filterOverlay) filterOverlay.classList.add('visible');
        document.body.style.overflow = 'hidden';
      });
    }

    if (filterCloseBtn && filterSidebar) {
      filterCloseBtn.addEventListener('click', closeFilter);
    }

    if (filterOverlay) {
      filterOverlay.addEventListener('click', closeFilter);
    }

    function closeFilter() {
      filterSidebar.classList.remove('open');
      if (filterOverlay) filterOverlay.classList.remove('visible');
      document.body.style.overflow = '';
    }
  }

  // ---- Debounce ----
  function debounce(fn, delay) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', () => {
    // Show skeleton, then load products after brief delay
    showSkeletons(8);
    setTimeout(() => {
      currentProducts = [...ProductData];
      renderProducts(currentProducts);
      initFilters();
      initMobileFilter();
    }, 800);
  });
})();
