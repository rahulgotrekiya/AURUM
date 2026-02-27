# AURUM — Component Reference

Every reusable CSS class in `assets/css/components.css`, with modifiers and usage.

---

## Navbar `.navbar`
Fixed top bar with scroll transition. Modifiers: `--transparent`, `--solid`, `--dark`.

| Class | Purpose |
|-------|---------|
| `.navbar__brand` | Logo text |
| `.navbar__link` | Nav link (gold underline on hover), `--active` for current |
| `.navbar__icon-btn` | Circular icon button (48px on mobile) |
| `.navbar__cart-count` | Gold badge with cart count |

---

## Hamburger `.hamburger`
Three-line icon → X animation. Add `.active` to transform.

## Mobile Drawer `.mobile-drawer`
Right-side slide panel. Add `.open` to show. Overlay: `.mobile-drawer__overlay` + `.visible`.

---

## Buttons `.btn`
Base with uppercase text and sweep animation.

| Variant | Style |
|---------|-------|
| `.btn-primary` | Black → gold on hover |
| `.btn-secondary` | Outlined → filled on hover |
| `.btn-gold` | Gold → darker gold |
| `.btn-ghost` | Text only, no border |
| `.btn-sm` | Small padding |
| `.btn-lg` | Large padding |
| `.btn-icon` | 44px circle |

```html
<button class="btn btn-primary">Shop Now</button>
<button class="btn btn-gold btn-lg">Explore</button>
```

---

## Product Card `.product-card`
Card with image wrap, hover actions, and info block.

| Class | Purpose |
|-------|---------|
| `.product-card__image-wrap` | 3:4 container |
| `.product-card__badge` | Gold tag ("Bestseller", "New") |
| `.product-card__wishlist` | Heart icon (always visible on touch) |
| `.product-card__actions` | Slide-up Add to Cart overlay |
| `.product-card__info` | Name, category, price below image |

---

## Forms

| Class | Purpose |
|-------|---------|
| `.form-group` | Container with spacing |
| `.form-label` | Label text |
| `.form-input` | Text input (gold focus ring) |
| `.form-input--error` | Red border |
| `.form-error` | Error message text |
| `.form-select` | Styled dropdown with custom chevron |
| `.form-textarea` | Multi-line input |
| `.form-checkbox` | Checkbox + label |

```html
<div class="form-group">
  <label class="form-label">Full Name</label>
  <input type="text" class="form-input" placeholder="Enter name">
</div>
```

---

## Toast `.toast`
Notification card. Variants: `--success`, `--error`, `--warning`. Add `.removing` to dismiss.

## Marquee `.marquee`
Infinite scrolling horizontal text. Children: `.marquee__track`, `.marquee__content`, `.marquee__dot`.

---

## Footer `.footer`
Dark footer with 4-col grid. Children: `__brand`, `__newsletter`, `__heading`, `__links`, `__link`, `__bottom`, `__social-link`.

---

## Filter Sidebar `.filter-sidebar`
Product filter panel. Bottom-sheet drawer on mobile. Add `.open` to show.

| Class | Purpose |
|-------|---------|
| `.filter-group` | Collapsible filter section |
| `.filter-group__title` | Section header (add `.collapsed` to hide options) |
| `.filter-option` | Checkbox row (48px min on mobile) |
| `.filter-toggle` | Mobile "Filters" button |
| `.price-range` | Min/max price inputs |

---

## Gallery `.gallery`
`80px thumbnails | main image` grid. Children: `.gallery__thumbs`, `.gallery__thumb` (`.active`), `.gallery__main`.

## Cart Item `.cart-item`
Grid: image | info | actions. Children: `__image`, `__info`, `__name`, `__meta`, `__remove`, `__actions`, `__price`.

## Qty Stepper `.qty-stepper`
`−` / value / `+` inline control. Buttons: `.qty-stepper__btn` (44px). Display: `.qty-stepper__value`.

## Order Summary `.order-summary`
Price breakdown card. Rows: `__row`, `__row--muted`, `__row--total`. Promo: `__promo-input` + `__promo-btn`.

---

## Checkout Steps `.checkout-steps`
Horizontal step indicator. `.checkout-step` with `__number` (32px circle) and `__separator`. States: `.active` (gold), `.completed` (green).

## Variant Selector `.variant-selector`
Flex-wrap chips. `.variant-option` — add `.active` for gold fill. Min 44px on mobile.

## Payment Methods `.payment-methods`
Stacked cards. `.payment-method` + `.selected` state. Children: `__icon`, `__name`, `__desc`.

---

## Gold Rate Badge `.gold-rate-badge`
Inline badge with shimmer. Children: `__label`, `__price` (gold), `__dot` (green pulse).

## Breadcrumb `.breadcrumb`
Navigation trail. `__separator` (›), `__current` (bold).

## Tabs `.tabs` + `.tab`
Tab bar. Add `.active` for gold underline. Content: `.tab-panel` + `.active`.

---

## Status Badges `.status-badge`
Pill with colored dot. Modifiers: `--available` (green), `--listed` (gold), `--sold` (gray), `--pending` (amber), `--processing` (blue), `--delivered` (green), `--cancelled` (red).

## Toggle Switch `.toggle`
iOS-style switch. Children: `__switch` (48×26px), `__label`, `__desc`.

```html
<label class="toggle">
  <input type="checkbox" checked>
  <span class="toggle__switch"></span>
  <div class="toggle__label">Show GST</div>
</label>
```
