/* ============================================
   AURUM — Admin Panel JavaScript
   ============================================ */

(function() {
  'use strict';

  // ---- Admin Sidebar Toggle (Mobile) ----
  function initAdminSidebar() {
    const toggle = document.getElementById('admin-sidebar-toggle');
    const sidebar = document.querySelector('.admin-sidebar');
    const overlay = document.querySelector('.admin-overlay');

    function closeSidebar() {
      sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('visible');
    }

    function openSidebar() {
      sidebar.classList.add('open');
      if (overlay) overlay.classList.add('visible');
    }

    if (toggle && sidebar) {
      toggle.addEventListener('click', () => {
        if (sidebar.classList.contains('open')) closeSidebar();
        else openSidebar();
      });
    }

    if (overlay) {
      overlay.addEventListener('click', closeSidebar);
    }

    // Swipe gestures: right to open, left to close
    if (sidebar && typeof detectSwipe === 'function') {
      // Swipe left on sidebar to close
      detectSwipe(sidebar, (swipe) => {
        if (swipe.direction === 'left') closeSidebar();
      }, { threshold: 60 });

      // Swipe right on body edge to open
      const edgeZone = document.createElement('div');
      edgeZone.style.cssText = 'position:fixed;top:0;left:0;width:20px;height:100%;z-index:299;';
      document.body.appendChild(edgeZone);
      detectSwipe(edgeZone, (swipe) => {
        if (swipe.direction === 'right') openSidebar();
      }, { threshold: 30 });
    }
  }

  // ---- Gold Inventory Management ----
  const GoldInventory = {
    items: JSON.parse(localStorage.getItem('aurum_gold_inventory') || '[]'),
    liveRate: 6250, // per gram for 24K

    save() {
      localStorage.setItem('aurum_gold_inventory', JSON.stringify(this.items));
    },

    add(entry) {
      entry.id = 'inv-' + Date.now();
      entry.status = 'Available';
      entry.dateAdded = new Date().toISOString();
      this.items.push(entry);
      this.save();
    },

    remove(id) {
      this.items = this.items.filter(i => i.id !== id);
      this.save();
    },

    updateStatus(id, status) {
      const item = this.items.find(i => i.id === id);
      if (item) {
        item.status = status;
        this.save();
      }
    },

    getCurrentValue(item) {
      const purityFactor = item.purity / 100;
      return Math.round(item.weight * this.liveRate * purityFactor);
    },

    getTotalWeight() {
      return this.items.reduce((s, i) => s + i.weight, 0).toFixed(2);
    },

    getTotalPurchaseValue() {
      return this.items.reduce((s, i) => s + (i.weight * i.purchasePrice), 0);
    },

    getTotalMarketValue() {
      return this.items.reduce((s, i) => s + this.getCurrentValue(i), 0);
    },

    getPnL() {
      return this.getTotalMarketValue() - this.getTotalPurchaseValue();
    }
  };

  // ---- Seed demo inventory if empty ----
  function seedInventory() {
    if (GoldInventory.items.length === 0) {
      const demoData = [
        { purchaseDate: '2025-11-15', weight: 100, purity: 99.9, purchasePrice: 5800, invoiceNumber: 'INV-2025-001', supplier: 'Mumbai Gold Refinery', status: 'Available' },
        { purchaseDate: '2025-12-01', weight: 250, purity: 91.6, purchasePrice: 5650, invoiceNumber: 'INV-2025-002', supplier: 'Rajesh Exports', status: 'Listed' },
        { purchaseDate: '2026-01-10', weight: 50, purity: 75.0, purchasePrice: 5500, invoiceNumber: 'INV-2025-003', supplier: 'TBZ Wholesale', status: 'Available' },
        { purchaseDate: '2026-01-22', weight: 180, purity: 99.9, purchasePrice: 6100, invoiceNumber: 'INV-2026-001', supplier: 'MMTC-PAMP', status: 'Sold' },
        { purchaseDate: '2026-02-05', weight: 75, purity: 91.6, purchasePrice: 6050, invoiceNumber: 'INV-2026-002', supplier: 'Mumbai Gold Refinery', status: 'Available' }
      ];
      demoData.forEach(d => {
        d.id = 'inv-' + Date.now() + Math.random().toString(36).slice(2, 6);
        d.dateAdded = new Date().toISOString();
        GoldInventory.items.push(d);
      });
      GoldInventory.save();
    }
  }

  // ---- Render Inventory Table ----
  function renderInventoryTable() {
    const tbody = document.getElementById('inventory-tbody');
    if (!tbody) return;

    const items = GoldInventory.items;

    if (items.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:2rem; color:var(--color-text-muted);">No inventory records yet. Add your first gold purchase above.</td></tr>`;
      updateSummaryCards();
      return;
    }

    tbody.innerHTML = items.map(item => {
      const currentVal = GoldInventory.getCurrentValue(item);
      const purchaseVal = Math.round(item.weight * item.purchasePrice);
      const statusClass = item.status.toLowerCase();
      return `
        <tr data-id="${item.id}">
          <td>${item.purchaseDate}</td>
          <td>${item.weight}g</td>
          <td>${item.purity}%</td>
          <td>${formatINR(item.purchasePrice)}/g</td>
          <td>${formatINR(currentVal)}</td>
          <td>${item.invoiceNumber}</td>
          <td><span class="status-badge status-badge--${statusClass}">${item.status}</span></td>
          <td>
            ${item.status === 'Available' ? `<button class="btn btn-sm btn-gold" onclick="listInventory('${item.id}')">List on Website</button>` : ''}
            ${item.status === 'Listed' ? `<button class="btn btn-sm btn-secondary" onclick="unlistInventory('${item.id}')">Unlist</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    updateSummaryCards();
  }

  function updateSummaryCards() {
    const totalWeight = document.getElementById('total-gold-weight');
    const totalPurchase = document.getElementById('total-purchase-value');
    const totalMarket = document.getElementById('total-market-value');
    const totalPnl = document.getElementById('total-pnl');
    const pnlCard = document.getElementById('pnl-card');

    if (totalWeight) totalWeight.textContent = GoldInventory.getTotalWeight() + 'g';
    if (totalPurchase) totalPurchase.textContent = formatINR(GoldInventory.getTotalPurchaseValue());
    if (totalMarket) totalMarket.textContent = formatINR(GoldInventory.getTotalMarketValue());
    
    const pnl = GoldInventory.getPnL();
    if (totalPnl) {
      totalPnl.textContent = (pnl >= 0 ? '+' : '') + formatINR(pnl);
    }
    if (pnlCard) {
      pnlCard.className = `summary-card ${pnl >= 0 ? 'summary-card--profit' : 'summary-card--loss'}`;
    }
  }

  // Global functions for inline onclick
  window.listInventory = function(id) {
    GoldInventory.updateStatus(id, 'Listed');
    renderInventoryTable();
    AurumToast.show('Listed', 'Gold inventory item listed on website.', 'success');
  };

  window.unlistInventory = function(id) {
    GoldInventory.updateStatus(id, 'Available');
    renderInventoryTable();
    AurumToast.show('Unlisted', 'Item removed from website listings.', 'info');
  };

  // ---- Add Gold Form ----
  function initAddGoldForm() {
    const form = document.getElementById('add-gold-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const entry = {
        purchaseDate: document.getElementById('gold-date').value,
        weight: parseFloat(document.getElementById('gold-weight').value),
        purity: parseFloat(document.getElementById('gold-purity').value),
        purchasePrice: parseFloat(document.getElementById('gold-price').value),
        invoiceNumber: document.getElementById('gold-invoice').value.trim(),
        supplier: document.getElementById('gold-supplier').value.trim()
      };

      if (!entry.purchaseDate || !entry.weight || !entry.purity || !entry.purchasePrice) {
        AurumToast.show('Missing Fields', 'Please fill in all required fields.', 'error');
        return;
      }

      GoldInventory.add(entry);
      renderInventoryTable();
      form.reset();
      AurumToast.show('Gold Added', `${entry.weight}g of ${entry.purity}% gold added to inventory.`, 'success');
    });
  }

  // ---- Live Rate Update ----
  function initLiveRateInput() {
    const rateInput = document.getElementById('live-gold-rate');
    if (!rateInput) {
      return;
    }
    rateInput.value = GoldInventory.liveRate;
    rateInput.addEventListener('input', () => {
      GoldInventory.liveRate = parseFloat(rateInput.value) || 6250;
      renderInventoryTable();
    });
  }

  // ---- Table Sorting ----
  function initTableSort() {
    document.querySelectorAll('.admin-table th[data-sort]').forEach(th => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        const dir = th.classList.contains('sorted-asc') ? 'desc' : 'asc';

        document.querySelectorAll('.admin-table th').forEach(t => {
          t.classList.remove('sorted', 'sorted-asc', 'sorted-desc');
        });
        th.classList.add('sorted', `sorted-${dir}`);

        GoldInventory.items.sort((a, b) => {
          let valA = a[key], valB = b[key];
          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();
          if (valA < valB) return dir === 'asc' ? -1 : 1;
          if (valA > valB) return dir === 'asc' ? 1 : -1;
          return 0;
        });

        renderInventoryTable();
      });
    });
  }

  // ---- GSTIN Validation (Settings Page) ----
  function initGSTSettings() {
    const gstinInput = document.getElementById('admin-gstin');
    const gstinStatus = document.getElementById('gstin-status');

    if (gstinInput) {
      gstinInput.addEventListener('input', () => {
        const val = gstinInput.value.trim().toUpperCase();
        gstinInput.value = val;
        const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        
        if (!val) {
          if (gstinStatus) { gstinStatus.textContent = ''; }
          gstinInput.classList.remove('form-input--error');
        } else if (regex.test(val)) {
          gstinInput.classList.remove('form-input--error');
          if (gstinStatus) {
            gstinStatus.textContent = '✓ Valid GSTIN';
            gstinStatus.style.color = 'var(--color-success)';
          }
        } else {
          gstinInput.classList.add('form-input--error');
          if (gstinStatus) {
            gstinStatus.textContent = `${val.length}/15 chars`;
            gstinStatus.style.color = val.length === 15 ? 'var(--color-error)' : 'var(--color-text-muted)';
          }
        }
      });
    }

    // Save settings form
    const settingsForm = document.getElementById('gst-settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        AurumToast.show('Settings Saved', 'GST configuration has been updated successfully.', 'success');
      });
    }

    const rateForm = document.getElementById('gst-rate-form');
    if (rateForm) {
      rateForm.addEventListener('submit', (e) => {
        e.preventDefault();
        AurumToast.show('Rates Updated', 'GST rates have been saved.', 'success');
      });
    }

    const invoiceForm = document.getElementById('invoice-settings-form');
    if (invoiceForm) {
      invoiceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        AurumToast.show('Invoice Settings Saved', 'Tax invoice configuration updated.', 'success');
      });
    }

    // Toggle switches
    document.querySelectorAll('.toggle input').forEach(toggle => {
      toggle.addEventListener('change', () => {
        const label = toggle.closest('.toggle').querySelector('.toggle__label');
        AurumToast.show('Setting Updated', `${label ? label.textContent : 'Setting'} has been ${toggle.checked ? 'enabled' : 'disabled'}.`, 'info');
      });
    });
  }

  // ---- Inventory Filter ----
  function initInventoryFilter() {
    const filterSelect = document.getElementById('inventory-filter');
    if (!filterSelect) return;

    filterSelect.addEventListener('change', () => {
      const val = filterSelect.value;
      const rows = document.querySelectorAll('#inventory-tbody tr');
      rows.forEach(row => {
        if (!val || val === 'all') {
          row.style.display = '';
        } else {
          const badge = row.querySelector('.status-badge');
          if (badge) {
            const status = badge.textContent.trim().toLowerCase();
            row.style.display = status === val.toLowerCase() ? '' : 'none';
          }
        }
      });
    });
  }

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', () => {
    initAdminSidebar();
    seedInventory();
    renderInventoryTable();
    initAddGoldForm();
    initLiveRateInput();
    initTableSort();
    initGSTSettings();
    initInventoryFilter();
  });
})();
