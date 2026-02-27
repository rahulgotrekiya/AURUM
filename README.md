# AURUM — Premium Jewelry E-Commerce Template

A fully static, framework-free frontend template for a luxury jewelry e-commerce brand with an integrated admin panel. No build tools needed — just open `index.html` in your browser.

---

## ✨ Features

- **8 complete pages** — Landing, Shop, Product Detail, Cart, Checkout + 3 Admin pages
- **Pure HTML/CSS/JS** — No frameworks, no dependencies, no build step
- **Fully responsive** — Optimized for desktop, tablet, and mobile
- **Touch-friendly** — Swipe gestures, 48px tap targets, bottom-sheet drawers
- **Indian GST ready** — Auto-calculates 3% gold GST + 5% making charges GST
- **Gold inventory manager** — Track purchases, live market value, unrealized P&L
- **GSTIN validation** — Real-time 15-character format check
- **Cart with promo codes** — AURUM10 (10% off), GOLD5 (5%), WELCOME15 (15%)
- **Dark admin panel** — Premium SaaS-style dashboard

---

## 🚀 Quick Start

```bash
# Clone or download, then serve locally
cd aurum-jewelry
python3 -m http.server 8080

# Open http://localhost:8080
```

Or just double-click `index.html` to open directly in your browser.

---

## 📁 File Structure

```
aurum-jewelry/
├── index.html              # Landing page
├── shop.html               # Shop with filters & sorting
├── product.html            # Product detail with gallery
├── cart.html                # Shopping cart with GST breakdown
├── checkout.html            # Multi-step checkout
├── admin/
│   ├── index.html          # Dashboard with stats & orders
│   ├── gold-inventory.html # Gold purchase tracking
│   └── gst-settings.html  # Tax configuration
└── assets/
    ├── css/
    │   ├── global.css      # Design tokens & base styles
    │   ├── components.css  # All UI components
    │   └── admin.css       # Admin panel styles
    └── js/
        ├── main.js         # Shared utilities (cart, toasts, nav)
        ├── shop.js         # Shop page logic
        ├── product.js      # Product detail logic
        ├── cart.js          # Cart page logic
        ├── checkout.js     # Checkout form logic
        └── admin.js        # Admin panel logic
```

---

## 📄 Pages

| Page | URL | Description |
|------|-----|-------------|
| Landing | `/index.html` | Hero section, featured collections, new arrivals, marquee |
| Shop | `/shop.html` | Product grid with category/metal/price filters and sorting |
| Product | `/product.html?id=prod-001` | Image gallery (swipeable), specs, GST pricing, variants |
| Cart | `/cart.html` | Item list, quantity controls, promo codes, GST breakdown |
| Checkout | `/checkout.html` | 3-step form: Shipping → Payment → Confirmation |
| Admin Dashboard | `/admin/index.html` | Revenue stats, recent orders, low stock alerts |
| Gold Inventory | `/admin/gold-inventory.html` | Add purchases, track market value vs purchase cost |
| GST Settings | `/admin/gst-settings.html` | GSTIN config, tax rates, invoice settings |

---

## 🎨 Customization

### Change the Brand Name

Replace **"AURUM"** in these locations across all HTML files:
- `.navbar__brand` — The nav logo
- `.footer__brand` — Footer logo
- `.admin-sidebar__brand` — Admin sidebar
- `<title>` tags — Browser tab title

### Change the Color Palette

Edit the CSS variables at the top of `assets/css/global.css`:

```css
:root {
  --color-gold:       #C9A96E;   /* Your primary accent */
  --color-gold-light: #D4B97E;   /* Hover/lighter shade */
  --color-gold-dark:  #A88A4E;   /* Active/pressed shade */
  --color-bg:         #F9F6F0;   /* Page background */
  --color-bg-dark:    #0A0A0A;   /* Hero/footer/admin */
}
```

### Change Fonts

Replace the Google Fonts import and font variables in `assets/css/global.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=YOUR_HEADING_FONT&family=YOUR_BODY_FONT&display=swap');

:root {
  --font-heading: 'Your Heading Font', serif;
  --font-body:    'Your Body Font', sans-serif;
}
```

### Replace Product Data

All products live in the `ProductData` array in `assets/js/main.js`. Edit the objects to use your own products:

```javascript
{
  id: 'your-001',
  name: 'Your Product Name',
  category: 'Rings',
  metal: '22K Gold',
  purity: '91.6%',
  weight: 4.2,
  price: 42500,
  makingCharges: 3200,
  image: 'https://your-cdn.com/image.jpg',
  images: ['img1.jpg', 'img2.jpg', 'img3.jpg', 'img4.jpg'],
  badge: 'New',
  variants: ['6', '7', '8', '9']
}
```

### Replace Placeholder Images

All images currently use `picsum.photos` placeholders. Replace `src` URLs with your own images in:
- `ProductData` array in `main.js` (product images)
- `index.html` (hero background, collection cards, editorial grid)

### Connect a Real Gold Price API

In `assets/js/admin.js`, replace the static rate with a live API:

```javascript
async function fetchGoldRate() {
  const res = await fetch('https://your-gold-api.com/rate');
  const data = await res.json();
  GoldInventory.liveRate = data.rate;
  renderInventoryTable();
}
```

---

## 💰 GST Calculation Logic

```
Gold GST     = Gold Value × 3%  (CGST 1.5% + SGST 1.5%)
Making GST   = Making Charges × 5%  (CGST 2.5% + SGST 2.5%)

Total Price  = Gold Value + Making Charges + Gold GST + Making GST
```

**Example:** ₹42,500 ring + ₹3,200 making = ₹1,275 gold GST + ₹160 making GST = **₹47,135 total**

---

## 📱 Touch & Mobile Behavior

- **Swipe left/right** on product gallery images to browse
- **Swipe right** from left screen edge to open admin sidebar
- **Swipe left** on admin sidebar to close it
- **Scroll-snap** on collections strip (landing page)
- All buttons and links are **minimum 48px** touch targets
- Filter sidebar opens as a **bottom sheet** on mobile
- Checkout steps collapse to **numbered dots** on small screens

---

## 🌐 Browser Support

| Browser | Version |
|---------|---------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |
| iOS Safari | 14+ |
| Chrome Android | 90+ |

---

## 📝 License

Free to use for personal and commercial projects. Attribution appreciated but not required.
