(() => {
  'use strict';

  const products = [
    { id: 'rose', name: 'Rosé Daydream', category: 'bows', label: 'Hair bows', price: 18, image: 'images/bow-rose.svg', bg: '#f7e2e0', badge: 'Bestseller', isNew: false, soldOut: false, description: 'Our signature hand-tied bow in dusty rose satin. A little extra length in the tails makes it lovely for ponytails, half-up styles and special mornings.' },
    { id: 'pearl', name: 'Pearl & Cream', category: 'bows', label: 'Hair bows', price: 22, image: 'images/bow-pearl.svg', bg: '#f6ede1', badge: 'New', isNew: true, soldOut: false, description: 'Warm cream satin, finished with a scattering of pearl-like beads. Understated enough for every day, and just right for a celebration.' },
    { id: 'blush', name: 'Sunday Blush', category: 'bows', label: 'Hair bows', price: 15, image: 'images/bow-blush.svg', bg: '#fae9df', badge: '', isNew: false, soldOut: false, description: 'A soft blush bow with delicate bow motifs on both tails. Light, easy to clip in and sweet with everything from denim to dresses.' },
    { id: 'gingham', name: 'Picnic Gingham', category: 'bows', label: 'Hair bows', price: 17, image: 'images/bow-gingham.svg', bg: '#e8efe3', badge: 'New', isNew: true, soldOut: false, description: 'Sage gingham with a fresh country feel. Hand-cut and gathered for a full shape that holds its own in a ponytail or bun.' },
    { id: 'sage', name: 'Sage Whisper', category: 'scrunchies', label: 'Scrunchies', price: 14, image: 'images/bow-sage.svg', bg: '#e8f0e7', badge: '', isNew: false, soldOut: false, description: 'A softly gathered sage scrunchie with a removable leaf detail. Gentle on hair, with plenty of stretch for an everyday top knot.' },
    { id: 'honey', name: 'Honey Bun', category: 'scrunchies', label: 'Scrunchies', price: 13, image: 'images/bow-honey.svg', bg: '#fbf0d9', badge: '', isNew: false, soldOut: false, description: 'Sunny honey-yellow satin with tiny hand-stitched daisies. A cheerful little pop of colour for school runs, studio days and weekends.' },
    { id: 'terracotta', name: 'Terracotta Velvet', category: 'bows', label: 'Hair bows', price: 19, image: 'images/bow-terracotta.svg', bg: '#f5e3d9', badge: 'Bestseller', isNew: false, soldOut: false, description: 'A rich terracotta bow in soft velvet. The warm colour and plump hand-tied loops make it an easy favourite for autumn and beyond.' },
    { id: 'midnight', name: 'Midnight Muse', category: 'accessories', label: 'Accessories', price: 24, image: 'images/bow-midnight.svg', bg: '#e4e8ef', badge: '', isNew: false, soldOut: true, description: 'Our midnight-blue velvet bow, sprinkled with gold-tone stars. A special-occasion style with a tiny bit of sparkle. Sign up to hear when it’s back.' }
  ];

  const builderOptions = {
    colors: [
      { id: 'rose', name: 'Rose', color: '#b94a62' },
      { id: 'cream', name: 'Cream', color: '#efe2d2' },
      { id: 'sage', name: 'Sage', color: '#91a9a0' },
      { id: 'honey', name: 'Honey', color: '#e9bd6a' }
    ],
    sizes: [
      { id: 'classic', name: 'Classic' },
      { id: 'petite', name: 'Petite' },
      { id: 'oversized', name: 'Oversized' }
    ],
    finishes: [
      { id: 'satin', name: 'Satin' },
      { id: 'velvet', name: 'Velvet' }
    ]
  };

  const categoryNames = { all: 'bows', bows: 'hair bows', scrunchies: 'scrunchies', accessories: 'accessories' };
  const builderSelection = { color: builderOptions.colors[0], size: builderOptions.sizes[0], finish: builderOptions.finishes[0] };
  const state = { filter: 'all', sort: 'featured', cart: [], wishlist: [], preview: null, lastFocus: null };
  const FREE_SHIPPING = 45;
  const WHATSAPP_NUMBER = '8618367595';
  const CART_KEY = 'safa-hair-bag-v1';
  const WISHLIST_KEY = 'safa-hair-wishlist-v1';
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const formatPrice = (value) => currency.format(value);
  const byId = (id) => document.getElementById(id);

  const getProduct = (id) => products.find((item) => item.id === id);
  const getWhatsAppLink = (message = '') => `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  const getOrderMessage = () => {
    const lines = state.cart.map((item) => `• ${item.quantity} × ${item.name}${item.meta ? ` (${item.meta})` : ''} — ${formatPrice(item.price * item.quantity)}`);
    const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
    return ['Hi Safa Hair! I’d like to place an order:', ...lines, '', `Subtotal: ${formatPrice(subtotal)}`].join('\n');
  };
  const readSaved = (key) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  };
  const save = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be disabled by the browser. */ }
  };
  const createIcon = (paths) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    paths.forEach((d) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  };

  function notify(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    byId('toast-region').appendChild(toast);
    window.setTimeout(() => {
      toast.classList.add('is-leaving');
      toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    }, 3600);
  }

  function getOrderedProducts() {
    const list = products.filter((item) => state.filter === 'all' || item.category === state.filter);
    if (state.sort === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'high') return [...list].sort((a, b) => b.price - a.price);
    if (state.sort === 'new') return [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return list;
  }

  function renderProducts() {
    const grid = byId('product-grid');
    const visible = getOrderedProducts();
    grid.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = '<strong>Nothing here just yet.</strong><p>Try another little corner of the shop.</p>';
      grid.appendChild(empty);
    }
    visible.forEach((product) => {
      const card = document.createElement('article');
      card.className = `product-card${product.soldOut ? ' sold-out' : ''}`;
      const media = document.createElement('div');
      media.className = 'product-media';
      media.style.setProperty('--card-bg', product.bg);
      const image = document.createElement('img');
      image.src = product.image;
      image.width = 420;
      image.height = 360;
      image.alt = product.name + (product.soldOut ? ', sold out' : '');
      image.loading = 'lazy';
      media.appendChild(image);
      if (product.badge) {
        const badge = document.createElement('span');
        badge.className = 'product-badge';
        badge.textContent = product.badge;
        media.appendChild(badge);
      }
      const wish = document.createElement('button');
      const isSaved = state.wishlist.includes(product.id);
      wish.type = 'button';
      wish.className = 'wish-button';
      wish.dataset.wish = product.id;
      wish.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Save'} ${product.name} ${isSaved ? 'from' : 'to'} saved bows`);
      wish.setAttribute('aria-pressed', String(isSaved));
      wish.title = isSaved ? 'Remove from saved bows' : 'Save this bow';
      wish.appendChild(createIcon(['M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z']));
      media.appendChild(wish);

      const info = document.createElement('div');
      info.className = 'product-info';
      const category = document.createElement('span');
      category.className = 'product-category';
      category.textContent = product.label;
      const title = document.createElement('h3');
      title.className = 'product-title';
      const view = document.createElement('button');
      view.type = 'button';
      view.dataset.preview = product.id;
      view.textContent = product.name;
      title.appendChild(view);
      const bottom = document.createElement('div');
      bottom.className = 'product-bottom';
      const price = document.createElement('span');
      price.className = 'product-price';
      price.textContent = formatPrice(product.price);
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'quick-add';
      add.dataset.add = product.id;
      add.disabled = product.soldOut;
      add.setAttribute('aria-label', product.soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`);
      add.textContent = product.soldOut ? 'Sold out' : 'Add +';
      bottom.append(price, add);
      info.append(category, title, bottom);
      card.append(media, info);
      grid.appendChild(card);
    });
    byId('shop-count').textContent = `Showing ${visible.length} ${visible.length === 1 ? 'little treasure' : 'little treasures'}`;
  }

  function updateWishlistCount() {
    const count = state.wishlist.length;
    byId('wishlist-count').textContent = count;
    byId('wishlist-count').setAttribute('aria-label', `${count} saved ${count === 1 ? 'bow' : 'bows'}`);
  }

  function renderWishlist() {
    const list = byId('wishlist-items');
    list.replaceChildren();
    updateWishlistCount();
    if (!state.wishlist.length) {
      const empty = document.createElement('div');
      empty.className = 'drawer-empty';
      empty.innerHTML = `<div class="empty-art"><img src="images/bow-rose.svg" alt="" width="87" height="87"></div><h3>Save a little something.</h3><p>Tap the heart on any bow and it will wait for you here.</p><button type="button" class="button button-primary" data-close-drawer>Find a favourite</button>`;
      list.appendChild(empty);
      return;
    }
    state.wishlist.forEach((id) => {
      const product = getProduct(id);
      if (!product) return;
      const row = document.createElement('div');
      row.className = 'drawer-item';
      const art = document.createElement('div');
      art.className = 'drawer-item-art';
      art.style.setProperty('--card-bg', product.bg);
      const image = document.createElement('img');
      image.src = product.image;
      image.alt = product.name;
      image.width = 86;
      image.height = 98;
      art.appendChild(image);
      const details = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'drawer-item-head';
      const title = document.createElement('h3');
      title.className = 'drawer-item-title';
      title.textContent = product.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'wishlist-remove';
      remove.dataset.unwish = product.id;
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${product.name} from saved bows`);
      head.append(title, remove);
      const meta = document.createElement('span');
      meta.className = 'drawer-item-meta';
      meta.textContent = `${product.label} · ${product.soldOut ? 'Sold out' : 'Ready to ship'}`;
      const controls = document.createElement('div');
      controls.className = 'drawer-item-controls';
      const price = document.createElement('span');
      price.className = 'drawer-item-price';
      price.textContent = formatPrice(product.price);
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'quick-add';
      add.dataset.add = product.id;
      add.disabled = product.soldOut;
      add.textContent = product.soldOut ? 'Sold out' : 'Move to bag +';
      add.setAttribute('aria-label', product.soldOut ? `${product.name} is sold out` : `Move ${product.name} to bag`);
      controls.append(price, add);
      details.append(head, meta, controls);
      row.append(art, details);
      list.appendChild(row);
    });
  }

  function updateCartCount() {
    const count = state.cart.reduce((total, item) => total + item.quantity, 0);
    byId('cart-count').textContent = count;
    byId('cart-toggle').setAttribute('aria-label', `Open shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  }

  function renderCart() {
    const list = byId('cart-items');
    const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0);
    list.replaceChildren();
    updateCartCount();
    byId('cart-footer').hidden = !state.cart.length;
    if (!state.cart.length) {
      const empty = document.createElement('div');
      empty.className = 'drawer-empty';
      empty.innerHTML = `<div class="empty-art"><img src="images/bow-rose.svg" alt="" width="87" height="87"></div><h3>Your bag is waiting.</h3><p>Your next favourite little bow is just a click away.</p><button type="button" class="button button-primary" data-close-drawer>Browse the bows</button>`;
      list.appendChild(empty);
    }
    state.cart.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'drawer-item';
      const art = document.createElement('div');
      art.className = 'drawer-item-art';
      art.style.setProperty('--card-bg', item.bg);
      const image = document.createElement('img');
      image.src = item.image;
      image.alt = item.name;
      image.width = 86;
      image.height = 98;
      art.appendChild(image);
      const details = document.createElement('div');
      const head = document.createElement('div');
      head.className = 'drawer-item-head';
      const title = document.createElement('h3');
      title.className = 'drawer-item-title';
      title.textContent = item.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove-item';
      remove.dataset.remove = item.id;
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${item.name} from bag`);
      head.append(title, remove);
      const meta = document.createElement('span');
      meta.className = 'drawer-item-meta';
      meta.textContent = item.meta || item.label;
      const price = document.createElement('div');
      price.className = 'drawer-item-price';
      price.textContent = formatPrice(item.price * item.quantity);
      const controls = document.createElement('div');
      controls.className = 'drawer-item-controls';
      const quantity = document.createElement('div');
      quantity.className = 'quantity-control';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.dataset.quantity = '-1';
      minus.dataset.item = item.id;
      minus.textContent = '−';
      minus.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
      minus.disabled = item.quantity <= 1;
      const value = document.createElement('span');
      value.textContent = item.quantity;
      value.setAttribute('aria-label', `Quantity: ${item.quantity}`);
      const plus = document.createElement('button');
      plus.type = 'button';
      plus.dataset.quantity = '1';
      plus.dataset.item = item.id;
      plus.textContent = '+';
      plus.setAttribute('aria-label', `Increase quantity of ${item.name}`);
      quantity.append(minus, value, plus);
      controls.append(quantity, price);
      details.append(head, meta, controls);
      row.append(art, details);
      list.appendChild(row);
    });
    const remaining = Math.max(0, FREE_SHIPPING - subtotal);
    byId('cart-subtotal').textContent = formatPrice(subtotal);
    byId('shipping-message').textContent = remaining > 0
      ? `You're ${formatPrice(remaining)} away from free shipping.`
      : 'Lovely! You’ve unlocked free shipping.';
    byId('shipping-meter').style.width = `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%`;
    byId('whatsapp-checkout').href = getWhatsAppLink(state.cart.length ? getOrderMessage() : 'Hi Safa Hair! I have a question about your bows.');
  }

  function addToCart(id, quantity = 1) {
    const product = getProduct(id);
    if (!product || product.soldOut) return;
    const existing = state.cart.find((item) => item.id === id);
    if (existing) existing.quantity = Math.min(99, existing.quantity + quantity);
    else state.cart.push({ id, name: product.name, label: product.label, price: product.price, image: product.image, bg: product.bg, meta: product.label, quantity });
    save(CART_KEY, state.cart);
    renderCart();
    notify(`${product.name} is in your bag.`);
  }

  function toggleWish(id) {
    const product = getProduct(id);
    if (!product) return;
    const index = state.wishlist.indexOf(id);
    const adding = index === -1;
    if (adding) state.wishlist.push(id);
    else state.wishlist.splice(index, 1);
    save(WISHLIST_KEY, state.wishlist);
    renderProducts();
    renderWishlist();
    notify(adding ? `${product.name} saved to your wishlist.` : `${product.name} removed from saved bows.`);
  }

  function getFocusable(container) {
    return [...container.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), summary, [tabindex]:not([tabindex="-1"])')].filter((el) => !el.closest('[hidden]'));
  }

  function syncPageLock() {
    const anyOpen = !byId('drawer-backdrop').hidden || !byId('lightbox').hidden;
    document.body.classList.toggle('no-scroll', anyOpen);
  }

  function closeOverlay(restoreFocus = true) {
    const openDrawer = document.querySelector('.drawer.is-open');
    const lightbox = byId('lightbox');
    const previewOpen = !lightbox.hidden;
    if (openDrawer) {
      openDrawer.classList.remove('is-open');
      openDrawer.hidden = true;
      byId(openDrawer.id + '-toggle').setAttribute('aria-expanded', 'false');
      window.setTimeout(() => { if (!document.querySelector('.drawer.is-open')) byId('drawer-backdrop').hidden = true; }, 290);
    }
    if (previewOpen) {
      lightbox.classList.remove('is-visible');
      state.preview = null;
      window.setTimeout(() => { if (!lightbox.classList.contains('is-visible')) lightbox.hidden = true; }, 210);
    }
    if (openDrawer || previewOpen) syncPageLock();
    if (restoreFocus && state.lastFocus) state.lastFocus.focus({ preventScroll: true });
    state.lastFocus = null;
  }

  function openDrawer(id, trigger) {
    closeOverlay(false);
    state.lastFocus = trigger || document.activeElement;
    byId('drawer-backdrop').hidden = false;
    const drawer = byId(id);
    drawer.hidden = false;
    drawer.classList.remove('is-open');
    requestAnimationFrame(() => {
      byId('drawer-backdrop').classList.add('is-visible');
      drawer.classList.add('is-open');
      drawer.focus({ preventScroll: true });
    });
    trigger?.setAttribute('aria-expanded', 'true');
    syncPageLock();
  }

  function openPreview(id, trigger) {
    const product = getProduct(id);
    if (!product) return;
    closeOverlay(false);
    state.preview = id;
    state.lastFocus = trigger || document.activeElement;
    byId('lightbox-category').textContent = product.label;
    byId('lightbox-title').textContent = product.name;
    byId('lightbox-price').textContent = formatPrice(product.price);
    byId('lightbox-description').textContent = product.description;
    const art = byId('lightbox-art');
    art.replaceChildren();
    art.style.setProperty('--card-bg', product.bg);
    const image = document.createElement('img');
    image.src = product.image;
    image.alt = `${product.name} ${product.label.toLowerCase()}`;
    image.width = 420;
    image.height = 360;
    art.appendChild(image);
    const add = byId('lightbox-add');
    add.disabled = product.soldOut;
    add.textContent = product.soldOut ? 'Currently sold out' : 'Add to bag +';
    const lightbox = byId('lightbox');
    lightbox.hidden = false;
    requestAnimationFrame(() => {
      lightbox.classList.add('is-visible');
      lightbox.querySelector('.lightbox-close').focus({ preventScroll: true });
    });
    syncPageLock();
  }

  function renderBuilder() {
    const groups = [
      ['builder-colors', 'colors', 'color'],
      ['builder-sizes', 'sizes', 'size'],
      ['builder-finishes', 'finishes', 'finish']
    ];
    groups.forEach(([containerId, optionsKey, stateKey]) => {
      const container = byId(containerId);
      container.replaceChildren();
      builderOptions[optionsKey].forEach((option) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'builder-option';
        button.dataset.builder = stateKey;
        button.dataset.value = option.id;
        button.setAttribute('aria-pressed', String(builderSelection[stateKey].id === option.id));
        if (option.color) {
          const swatch = document.createElement('span');
          swatch.className = 'swatch';
          swatch.style.setProperty('--swatch', option.color);
          swatch.setAttribute('aria-hidden', 'true');
          button.appendChild(swatch);
        }
        button.append(option.name);
        container.appendChild(button);
      });
    });
    updateBuilderSummary();
  }

  function updateBuilderSummary() {
    const { color, size, finish } = builderSelection;
    const price = 18 + (size.id === 'oversized' ? 4 : 0) + (finish.id === 'velvet' ? 3 : 0) - (size.id === 'petite' ? 2 : 0);
    byId('builder-summary').textContent = `${color.name} · ${size.name} · ${finish.name}`;
    byId('builder-price').textContent = formatPrice(price);
  }

  function addCustomBow() {
    const { color, size, finish } = builderSelection;
    const id = `custom-${color.id}-${size.id}-${finish.id}`;
    const price = 18 + (size.id === 'oversized' ? 4 : 0) + (finish.id === 'velvet' ? 3 : 0) - (size.id === 'petite' ? 2 : 0);
    const colorImages = { rose: 'images/bow-rose.svg', cream: 'images/bow-pearl.svg', sage: 'images/bow-gingham.svg', honey: 'images/bow-honey.svg' };
    const colorBgs = { rose: '#f7e2e0', cream: '#f6ede1', sage: '#e8efe3', honey: '#fbf0d9' };
    const existing = state.cart.find((item) => item.id === id);
    const meta = `${color.name} · ${size.name} · ${finish.name}`;
    if (existing) existing.quantity = Math.min(99, existing.quantity + 1);
    else state.cart.push({ id, name: 'My custom bow', label: 'Custom bows', meta, price, image: colorImages[color.id], bg: colorBgs[color.id], quantity: 1 });
    save(CART_KEY, state.cart);
    renderCart();
    notify(`Your ${color.name.toLowerCase()} ${size.name.toLowerCase()} ${finish.name.toLowerCase()} bow is in the bag.`);
  }

  function initialize() {
    const storedCart = readSaved(CART_KEY).filter((item) => item && Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0 && (item.id.startsWith('custom-') || getProduct(item.id)));
    const storedWish = readSaved(WISHLIST_KEY).filter((id) => getProduct(id));
    state.cart = storedCart;
    state.wishlist = [...new Set(storedWish)];
    byId('copyright-year').textContent = new Date().getFullYear();
    renderProducts();
    renderWishlist();
    renderCart();
    renderBuilder();

    byId('filters').addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      state.filter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((item) => {
        item.classList.toggle('is-active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      renderProducts();
    });

    byId('sort-products').addEventListener('change', (event) => {
      state.sort = event.target.value;
      renderProducts();
    });

    byId('product-grid').addEventListener('click', (event) => {
      const add = event.target.closest('[data-add]');
      if (add) { addToCart(add.dataset.add); return; }
      const wish = event.target.closest('[data-wish]');
      if (wish) { toggleWish(wish.dataset.wish); return; }
      const preview = event.target.closest('[data-preview]');
      if (preview) openPreview(preview.dataset.preview, preview);
    });

    byId('wishlist-items').addEventListener('click', (event) => {
      const remove = event.target.closest('[data-unwish]');
      if (remove) { toggleWish(remove.dataset.unwish); return; }
      const add = event.target.closest('[data-add]');
      if (add) { addToCart(add.dataset.add); closeOverlay(false); openDrawer('cart-drawer', byId('cart-toggle')); }
    });

    byId('cart-items').addEventListener('click', (event) => {
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        state.cart = state.cart.filter((item) => item.id !== remove.dataset.remove);
        save(CART_KEY, state.cart);
        renderCart();
        return;
      }
      const quantity = event.target.closest('[data-quantity]');
      if (quantity) {
        const item = state.cart.find((entry) => entry.id === quantity.dataset.item);
        if (!item) return;
        item.quantity = Math.min(99, Math.max(1, item.quantity + Number(quantity.dataset.quantity)));
        save(CART_KEY, state.cart);
        renderCart();
        byId('cart-items').querySelector(`[data-item="${CSS.escape(item.id)}"]`)?.focus();
      }
    });

    byId('cart-toggle').addEventListener('click', (event) => {
      if (byId('cart-drawer').classList.contains('is-open')) closeOverlay();
      else openDrawer('cart-drawer', event.currentTarget);
    });
    byId('wishlist-toggle').addEventListener('click', (event) => {
      if (byId('wishlist-drawer').classList.contains('is-open')) closeOverlay();
      else openDrawer('wishlist-drawer', event.currentTarget);
    });
    byId('drawer-backdrop').addEventListener('click', () => closeOverlay());
    document.querySelectorAll('.drawer-close').forEach((button) => button.addEventListener('click', () => closeOverlay()));
    document.querySelectorAll('[data-close-drawer]').forEach((button) => button.addEventListener('click', () => {
      closeOverlay();
      byId('shop').scrollIntoView({ behavior: 'smooth' });
    }));

    byId('bow-builder').addEventListener('click', (event) => {
      const option = event.target.closest('[data-builder]');
      if (!option) return;
      const stateKey = option.dataset.builder;
      const group = { color: 'colors', size: 'sizes', finish: 'finishes' }[stateKey];
      const selected = builderOptions[group].find((item) => item.id === option.dataset.value);
      if (!selected) return;
      builderSelection[stateKey] = selected;
      renderBuilder();
      byId(`builder-${group}`).querySelector(`[data-value="${CSS.escape(selected.id)}"]`)?.focus();
    });
    byId('bow-builder').addEventListener('submit', (event) => {
      event.preventDefault();
      addCustomBow();
    });

    byId('lightbox-add').addEventListener('click', () => {
      if (!state.preview) return;
      addToCart(state.preview);
      closeOverlay();
    });
    byId('lightbox').addEventListener('click', (event) => {
      if (event.target === event.currentTarget || event.target.closest('.lightbox-close')) closeOverlay();
    });
    byId('checkout-button').addEventListener('click', () => notify('Checkout is a demo for now. Your bag is saved on this device.'));
    document.querySelectorAll('[data-whatsapp]').forEach((link) => { link.href = getWhatsAppLink(link.dataset.whatsapp || ''); });

    byId('newsletter-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = byId('newsletter-email');
      const status = byId('newsletter-status');
      if (!input.checkValidity()) {
        input.setAttribute('aria-invalid', 'true');
        status.textContent = 'Please enter a valid email address to join.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      status.textContent = `You're on the list! A little love note is on its way to ${input.value}.`;
      event.currentTarget.reset();
    });

    document.addEventListener('keydown', (event) => {
      const openDrawerElement = document.querySelector('.drawer.is-open');
      const lightbox = byId('lightbox');
      const dialog = lightbox.hidden ? openDrawerElement : lightbox;
      if (event.key === 'Escape' && dialog) {
        event.preventDefault();
        closeOverlay();
        return;
      }
      if (event.key === 'Tab' && dialog) {
        const focusable = getFocusable(dialog);
        if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    const navLinks = [...document.querySelectorAll('[data-nav-link]')];
    const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const active = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-current', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-17% 0px -58% 0px' });
      sections.forEach((section) => observer.observe(section));
    }
  }

  initialize();
})();
