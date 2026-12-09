(function () {
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t(key, vars) {
    return window.LungobayI18n ? window.LungobayI18n.t(key, vars) : key;
  }

  function renderHeader({ activeCategory = '', searchValue = '', activeAccount = false } = {}) {
    const store = window.LungobayStore;
    const i18n = window.LungobayI18n;
    const state = store.getState();
    const cartCount = store.getCartCount();

    const navCats = [
      { id: 'Electronics', label: t('cat.Electronics') },
      { id: 'Phones & Tablets', label: t('cat.Phones & Tablets') },
      { id: 'Fashion', label: t('cat.Fashion') },
      { id: 'Beauty & Personal Care', label: t('cat.Beauty & Personal Care') },
      { id: 'Home & Furniture', label: t('cat.Home & Furniture') },
      { id: 'Groceries', label: t('cat.Groceries') },
      { id: 'Computers', label: t('cat.Computers') },
      { id: 'Appliances', label: t('cat.Appliances') },
      { id: 'Sports & Outdoors', label: t('cat.Sports & Outdoors') },
      { id: 'Automotive', label: t('cat.Automotive') }
    ];

    const headerEl = document.getElementById('app-header');
    if (!headerEl) return;

    headerEl.className = 'bg-primary text-on-primary sticky top-0 z-40 border-b border-primary-container';
    headerEl.innerHTML = `
      <div class="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-sm flex flex-wrap lg:flex-nowrap items-center justify-between gap-gutter-md">
        <div class="flex items-center gap-gutter-lg shrink-0">
          <a href="/" class="flex items-center gap-gutter-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm px-gutter-xs py-gutter-xs">
            <span class="material-symbols-outlined text-secondary text-headline-lg" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">shopping_bag</span>
            <span class="font-headline text-headline-md tracking-tight">
              <span class="text-on-primary">LUNGO</span><span class="text-secondary">BAY</span>
            </span>
          </a>

          <div class="hidden sm:flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm hover:bg-primary-container transition-colors duration-state-change">
            <span class="material-symbols-outlined text-secondary text-headline-sm" aria-hidden="true">location_on</span>
            <div class="flex flex-col">
              <span class="font-label text-label-sm text-on-primary-container">${escapeHtml(t('nav.deliverTo'))}</span>
              <button type="button" id="city-picker-btn" class="text-left font-label text-label-md text-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-sm hover:text-secondary transition-colors">
                ${escapeHtml(state.selectedCity)}, ${escapeHtml(t('nav.cameroon'))}
              </button>
            </div>
          </div>
        </div>

        <div class="order-3 lg:order-2 w-full lg:flex-1 lg:max-w-2xl">
          <form id="global-search-form" role="search" class="flex items-stretch w-full bg-surface rounded overflow-hidden border border-outline-variant focus-within:ring-2 focus-within:ring-secondary">
            <input id="global-search-input" type="search" value="${escapeHtml(searchValue)}" aria-label="${escapeHtml(t('nav.searchPlaceholder'))}" placeholder="${escapeHtml(t('nav.searchPlaceholder'))}" class="flex-1 border-0 bg-surface text-on-surface placeholder:text-on-surface-variant font-body text-body-md px-gutter-md py-gutter-sm focus:ring-0">
            <button type="submit" aria-label="Submit search" class="inline-flex items-center justify-center bg-secondary text-on-secondary px-gutter-lg hover:brightness-95 transition-colors duration-state-change">
              <span class="material-symbols-outlined text-headline-sm" aria-hidden="true">search</span>
            </button>
          </form>
        </div>

        <div class="order-2 lg:order-3 flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
          <a href="/create-shop" id="header-create-shop-cta" class="inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm md:text-label-md hover:brightness-95 transition-colors duration-state-change whitespace-nowrap">
            <span class="material-symbols-outlined text-body-md" aria-hidden="true">add_business</span>
            <span>${escapeHtml(t('nav.createShop'))}</span>
          </a>

          ${i18n ? i18n.renderLangToggleHtml() : ''}

          <a id="header-account-link" href="${store.isAuthenticated() ? '/account' : '/auth?tab=login'}" class="hidden md:flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm ${activeAccount ? 'bg-primary-container' : 'hover:bg-primary-container'} transition-colors duration-state-change">
            <span class="material-symbols-outlined ${activeAccount ? 'text-secondary' : 'text-on-primary-container'} text-headline-sm" ${activeAccount ? 'style="font-variation-settings: \'FILL\' 1;"' : ''} aria-hidden="true">person</span>
            <div class="flex flex-col">
              <span id="header-account-name" class="font-label text-label-sm text-on-primary-container">${escapeHtml(store.isAuthenticated() ? state.customer.shortName : (window.LungobayI18n?.getLang() === 'fr' ? 'Connexion' : 'Sign In / Join'))}</span>
              <span class="font-label text-label-md ${activeAccount ? 'text-secondary' : 'text-on-primary'}">${escapeHtml(t('nav.accountLists'))}</span>
            </div>
          </a>

          <a href="/tracking" class="hidden md:flex flex-col px-gutter-sm py-gutter-xs rounded-sm hover:bg-primary-container transition-colors duration-state-change">
            <span class="font-label text-label-sm text-on-primary-container">${escapeHtml(t('nav.escrowProtected'))}</span>
            <span class="font-label text-label-md text-on-primary">${escapeHtml(t('nav.ordersReturns'))}</span>
          </a>

          <button type="button" id="open-cart-btn" aria-label="Shopping cart with ${cartCount} items" class="relative flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm hover:bg-primary-container transition-colors duration-state-change">
            <span class="material-symbols-outlined text-on-primary text-headline-md" aria-hidden="true">shopping_cart</span>
            <span id="cart-count-badge" role="status" class="inline-flex items-center justify-center min-w-[20px] h-5 px-gutter-xs rounded-full bg-secondary text-on-secondary font-label text-label-sm tabular-nums">
              <span>${cartCount}</span>
            </span>
            <span class="hidden sm:inline font-label text-label-md text-on-primary">${escapeHtml(t('nav.cart'))}</span>
          </button>
        </div>
      </div>

      <nav aria-label="Marketplace Categories" class="bg-primary-container text-on-primary-container border-t border-primary">
        <div class="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-xs flex items-center justify-between gap-gutter-md">
          <div class="flex items-center gap-gutter-md overflow-x-auto no-scrollbar">
            <a href="/catalog" class="inline-flex items-center gap-gutter-xs shrink-0 px-gutter-sm py-gutter-xs rounded-sm bg-primary text-on-primary hover:text-secondary transition-colors duration-state-change">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">menu</span>
              <span class="font-label text-label-md">${escapeHtml(t('nav.allCategories'))}</span>
            </a>
            ${navCats
              .map((cat) => {
                const isActive = activeCategory === cat.id;
                return `<a href="/catalog?category=${encodeURIComponent(cat.id)}" class="shrink-0 font-label text-label-md ${isActive ? 'text-secondary' : 'text-on-primary-container hover:text-secondary'} px-gutter-xs py-gutter-xs transition-colors duration-state-change">${escapeHtml(cat.label)}</a>`;
              })
              .join('')}
            <a href="/catalog?deals=1" class="shrink-0 font-label text-label-md text-secondary hover:underline px-gutter-xs py-gutter-xs">${escapeHtml(t('nav.deals'))}</a>
          </div>
          <div class="hidden xl:flex items-center gap-gutter-md shrink-0 border-l border-primary pl-gutter-md">
            <a href="/seller" class="font-label text-label-sm text-on-primary-container hover:text-secondary transition-colors">${escapeHtml(t('nav.sellerCentral'))}</a>
            <a href="/admin" class="font-label text-label-sm text-on-primary-container hover:text-secondary transition-colors">${escapeHtml(t('nav.adminPanel'))}</a>
          </div>
        </div>
      </nav>
    `;

    if (i18n) {
      i18n.bindLangToggle(headerEl);
      i18n.applyTranslations();
    }

    const cityBtn = document.getElementById('city-picker-btn');
    if (cityBtn) cityBtn.addEventListener('click', openCityModal);

    const cartBtn = document.getElementById('open-cart-btn');
    if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);

    const searchForm = document.getElementById('global-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = (document.getElementById('global-search-input')?.value || '').trim();
        if (/(^|\/)catalog(\.html)?$/i.test(window.location.pathname) && typeof window.onCatalogSearch === 'function') {
          window.onCatalogSearch(q);
        } else {
          window.location.href = q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog';
        }
      });
    }
  }

  function renderFooter() {
    const footerEl = document.getElementById('app-footer');
    if (!footerEl) return;

    footerEl.className = 'bg-primary text-on-primary mt-section border-t border-primary-container';
    footerEl.innerHTML = `
      <div class="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-section grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
        <div class="flex flex-col gap-gutter-sm">
          <span class="font-headline text-headline-sm">
            <span class="text-on-primary">LUNGO</span><span class="text-secondary">BAY</span>
          </span>
          <p class="font-body text-body-sm text-on-primary-container text-pretty">
            ${escapeHtml(t('footer.tagline'))}
          </p>
          <div class="pt-gutter-xs flex flex-wrap items-center gap-gutter-md">
            <button type="button" id="reset-demo-btn" class="font-label text-label-sm text-secondary hover:underline">
              ${escapeHtml(t('footer.resetDemo'))}
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-gutter-sm">
          <h3 class="font-title text-title-sm text-on-primary">${escapeHtml(t('footer.customerSupport'))}</h3>
          <ul class="flex flex-col gap-gutter-xs">
            <li><a href="/account" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.customerAccount'))}</a></li>
            <li><a href="/tracking" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.trackOrder'))}</a></li>
            <li><a href="/disputes" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.disputeCentre'))}</a></li>
            <li><a href="/tracking?view=partner" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.deliveryPartners'))}</a></li>
          </ul>
        </div>

        <div class="flex flex-col gap-gutter-sm">
          <h3 class="font-title text-title-sm text-on-primary">${escapeHtml(t('footer.sellOn'))}</h3>
          <ul class="flex flex-col gap-gutter-xs">
            <li><a href="/create-shop" class="font-body text-body-sm text-secondary hover:underline">${escapeHtml(t('nav.createShop'))}</a></li>
            <li><a href="/seller-register" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.registerBusiness'))}</a></li>
            <li><a href="/seller-register" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.bizVerification'))}</a></li>
            <li><a href="/seller" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('nav.sellerCentral'))}</a></li>
            <li><a href="/seller#escrow-wallet" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.escrowPayouts'))}</a></li>
          </ul>
        </div>

        <div class="flex flex-col gap-gutter-sm">
          <h3 class="font-title text-title-sm text-on-primary">${escapeHtml(t('footer.governance'))}</h3>
          <ul class="flex flex-col gap-gutter-xs">
            <li><a href="/checkout" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.escrowCheckout'))}</a></li>
            <li><a href="/disputes?view=admin" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.adminMediation'))}</a></li>
            <li><a href="/admin" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.adminDashboard'))}</a></li>
            <li><a href="/catalog" class="font-body text-body-sm text-on-primary-container hover:text-secondary">${escapeHtml(t('footer.verifiedCatalog'))}</a></li>
          </ul>
        </div>
      </div>

      <div class="border-t border-primary-container">
        <div class="max-w-7xl mx-auto px-gutter-md lg:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <span class="font-body text-body-sm text-on-primary-container">${escapeHtml(t('footer.copyright'))}</span>
          <div class="flex flex-wrap items-center gap-gutter-md">
            <a href="/sitemap" class="font-label text-label-sm text-on-primary-container hover:text-secondary">Sitemap</a>
            <a href="/sitemap.xml" class="font-label text-label-sm text-on-primary-container hover:text-secondary">XML Sitemap</a>
            <span class="font-label text-label-sm text-secondary">${escapeHtml(t('footer.slogan'))}</span>
          </div>
        </div>
      </div>
    `;

    const resetBtn = document.getElementById('reset-demo-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        window.LungobayStore.resetDemoData();
        showToast('Marketplace demo data restored.');
        setTimeout(() => window.location.reload(), 500);
      });
    }

    if (window.LungobayI18n) {
      window.LungobayI18n.applyTranslations();
    }
  }

  function renderProductCard(product, { compact = false } = {}) {
    const store = window.LungobayStore;
    const state = store.getState();
    const isWished = state.wishlist.includes(product.id);
    const imgHeight = compact ? 'h-40' : 'h-44';

    const badgeTopLeft = product.discountPct > 0
      ? `<span class="font-label text-label-sm bg-error text-on-error px-gutter-sm py-gutter-xs rounded-sm absolute top-2 left-2 tabular-nums">-${product.discountPct}%</span>`
      : product.freeDelivery
        ? `<span class="font-label text-label-sm bg-tertiary-container text-on-tertiary-container px-gutter-sm py-gutter-xs rounded-sm absolute top-2 left-2">${escapeHtml(t('card.freeDelivery'))}</span>`
        : '';

    const deliveryMeta = compact
      ? (product.freeDelivery
          ? `<span class="font-label text-label-sm text-tertiary">${escapeHtml(t('card.freeDelivery'))}</span>`
          : `<span class="font-body text-body-sm text-on-surface-variant tabular-nums">${escapeHtml(t('card.deliveryFee', { fee: store.formatFCFA(product.deliveryFee) }))}</span>`)
      : '';

    return `
      <article data-product-id="${escapeHtml(product.id)}" class="card-lift bg-surface border border-outline-variant rounded p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-primary h-full">
        <div class="flex flex-col gap-gutter-sm">
          <div class="relative bg-surface-container-low rounded-sm ${imgHeight} overflow-hidden">
            <a href="/product?id=${encodeURIComponent(product.id)}" class="block w-full h-full">
              <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" loading="lazy" width="400" height="400" class="w-full h-full object-cover">
            </a>
            ${badgeTopLeft}
            <button type="button" data-wishlist-id="${escapeHtml(product.id)}" aria-label="${isWished ? 'Remove from wishlist' : 'Save to wishlist'}" class="wishlist-toggle-btn absolute top-2 right-2 w-8 h-8 rounded-full bg-surface border border-outline-variant flex items-center justify-center ${isWished ? 'text-error' : 'text-on-surface-variant hover:text-error'} transition-colors">
              <span class="material-symbols-outlined text-title-md" ${isWished ? 'style="font-variation-settings: \'FILL\' 1;"' : ''} aria-hidden="true">favorite</span>
            </button>
          </div>
          <div class="flex flex-col gap-gutter-xs">
            <a href="/product?id=${encodeURIComponent(product.id)}" class="hover:text-primary transition-colors">
              <h3 class="font-title text-title-sm text-on-surface text-balance line-clamp-2">${escapeHtml(compact ? product.shortTitle : product.title)}</h3>
            </a>
            <div class="flex items-center gap-gutter-xs">
              <span class="material-symbols-outlined text-trust-green text-body-md" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">verified</span>
              <span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(product.sellerName)}</span>
            </div>
            <div class="flex items-center gap-gutter-xs">
              <span class="material-symbols-outlined text-secondary text-body-md" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">star</span>
              <span class="font-label text-label-sm text-on-surface tabular-nums">${product.rating.toFixed(1)}</span>
              <span class="font-body text-body-sm text-on-surface-variant tabular-nums">(${product.reviewsCount})</span>
            </div>
            ${deliveryMeta}
          </div>
        </div>
        <div class="flex flex-col gap-gutter-sm pt-gutter-xs">
          <div class="flex items-baseline gap-gutter-sm flex-wrap">
            <span class="font-mono text-mono-md text-on-surface tabular-nums">${store.formatFCFA(product.price)}</span>
            ${product.originalPrice && product.originalPrice > product.price ? `<span class="font-body text-body-sm text-on-surface-variant line-through tabular-nums">${store.formatFCFA(product.originalPrice)}</span>` : ''}
          </div>
          <button type="button" data-add-cart-id="${escapeHtml(product.id)}" class="add-to-cart-btn w-full inline-flex items-center justify-center gap-gutter-xs bg-secondary text-on-secondary font-label text-label-md py-gutter-sm px-gutter-md rounded hover:brightness-95 transition-colors duration-state-change">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">shopping_cart</span>
            <span>${escapeHtml(t('card.addToCart'))}</span>
          </button>
        </div>
      </article>
    `;
  }

  function bindProductCardEvents(root = document) {
    root.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-add-cart-id');
        const prod = window.LungobayStore.getProduct(id);
        window.LungobayStore.addToCart(id, 1);
        updateCartBadges();
        showToast(`${prod.shortTitle}`, 'success', t('nav.cart'), () => openCartDrawer());
      });
    });

    root.querySelectorAll('.wishlist-toggle-btn').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-wishlist-id');
        const added = window.LungobayStore.toggleWishlist(id);
        const icon = btn.querySelector('.material-symbols-outlined');
        if (added) {
          btn.classList.remove('text-on-surface-variant');
          btn.classList.add('text-error');
          if (icon) icon.style.fontVariationSettings = "'FILL' 1";
          showToast(t('prod.savedWishlist'));
        } else {
          btn.classList.add('text-on-surface-variant');
          btn.classList.remove('text-error');
          if (icon) icon.style.fontVariationSettings = "'FILL' 0";
          showToast('Removed', 'info');
        }
      });
    });
  }

  function updateCartBadges() {
    const count = window.LungobayStore.getCartCount();
    const badge = document.getElementById('cart-count-badge');
    if (badge) {
      const sp = badge.querySelector('span');
      if (sp) sp.textContent = String(count);
    }
    const btn = document.getElementById('open-cart-btn');
    if (btn) btn.setAttribute('aria-label', `Shopping cart with ${count} items`);
  }

  function ensureOverlays() {
    if (!document.getElementById('toast-container')) {
      const tc = document.createElement('div');
      tc.id = 'toast-container';
      tc.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-gutter-sm max-w-sm w-full pointer-events-none px-gutter-md sm:px-0';
      document.body.appendChild(tc);
    }
    if (!document.getElementById('cart-drawer-root')) {
      const cd = document.createElement('div');
      cd.id = 'cart-drawer-root';
      document.body.appendChild(cd);
    }
    if (!document.getElementById('city-modal-root')) {
      const cm = document.createElement('div');
      cm.id = 'city-modal-root';
      document.body.appendChild(cm);
    }
  }

  function showToast(message, type = 'success', actionLabel = '', actionCb = null) {
    ensureOverlays();
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const iconName = type === 'error' ? 'error' : type === 'info' ? 'info' : 'check_circle';
    const iconColor = type === 'error' ? 'text-error' : type === 'info' ? 'text-secondary' : 'text-trust-green';

    toast.className = 'toast-enter pointer-events-auto bg-primary text-on-primary border border-primary-container rounded shadow-lg px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md';
    toast.innerHTML = `
      <div class="flex items-center gap-gutter-sm">
        <span class="material-symbols-outlined ${iconColor} text-headline-sm" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">${iconName}</span>
        <span class="font-body text-body-sm text-on-primary">${escapeHtml(message)}</span>
      </div>
      ${actionLabel ? `<button type="button" class="toast-action font-label text-label-sm text-secondary hover:underline shrink-0">${escapeHtml(actionLabel)}</button>` : ''}
    `;

    if (actionLabel && typeof actionCb === 'function') {
      toast.querySelector('.toast-action').addEventListener('click', () => {
        actionCb();
        toast.remove();
      });
    }

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 3600);
  }

  function openCartDrawer() {
    ensureOverlays();
    const root = document.getElementById('cart-drawer-root');
    const store = window.LungobayStore;
    const items = store.getCartDetailed();
    const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);

    root.innerHTML = `
      <div class="fixed inset-0 z-50 flex justify-end bg-primary/50" id="cart-backdrop">
        <aside aria-label="Shopping Cart" class="drawer-enter bg-surface w-full max-w-md h-full flex flex-col border-l border-outline-variant shadow-xl">
          <div class="bg-primary text-on-primary px-gutter-lg py-gutter-md flex items-center justify-between border-b border-primary-container">
            <div class="flex items-center gap-gutter-sm">
              <span class="material-symbols-outlined text-secondary text-headline-md" aria-hidden="true">shopping_cart</span>
              <h2 class="font-headline text-headline-sm">${escapeHtml(t('cart.title', { count: store.getCartCount() }))}</h2>
            </div>
            <button type="button" id="close-cart-btn" aria-label="Close cart" class="p-gutter-xs rounded-sm hover:bg-primary-container text-on-primary">
              <span class="material-symbols-outlined text-headline-sm" aria-hidden="true">close</span>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-gutter-md">
            ${
              items.length === 0
                ? `<div class="flex flex-col items-center justify-center text-center py-section gap-gutter-md">
                    <span class="material-symbols-outlined text-outline text-display-lg" aria-hidden="true">remove_shopping_cart</span>
                    <p class="font-body text-body-md text-on-surface-variant">${escapeHtml(t('cart.empty'))}</p>
                    <a href="/catalog" class="bg-secondary text-on-secondary font-label text-label-md px-gutter-lg py-gutter-sm rounded">${escapeHtml(t('cart.browseCatalog'))}</a>
                  </div>`
                : items
                    .map(
                      (it) => `
                  <div class="bg-surface-container-low border border-outline-variant rounded p-gutter-sm flex gap-gutter-sm items-center">
                    <img src="${escapeHtml(it.product.image)}" alt="${escapeHtml(it.product.shortTitle)}" class="w-16 h-16 rounded-sm object-cover border border-outline-variant shrink-0">
                    <div class="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                      <a href="/product?id=${encodeURIComponent(it.product.id)}" class="font-title text-title-sm text-on-surface truncate hover:text-primary">${escapeHtml(it.product.shortTitle)}</a>
                      <span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(it.product.sellerName)}</span>
                      <div class="flex items-center justify-between gap-gutter-sm">
                        <span class="font-mono text-mono-sm text-on-surface tabular-nums">${store.formatFCFA(it.lineTotal)}</span>
                        <div class="inline-flex items-center border border-outline-variant rounded-sm bg-surface">
                          <button type="button" data-qty-dec="${escapeHtml(it.product.id)}" class="px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:bg-surface-container" aria-label="Decrease quantity">-</button>
                          <span class="px-gutter-sm font-mono text-mono-sm tabular-nums">${it.qty}</span>
                          <button type="button" data-qty-inc="${escapeHtml(it.product.id)}" class="px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface hover:bg-surface-container" aria-label="Increase quantity">+</button>
                        </div>
                      </div>
                    </div>
                    <button type="button" data-qty-rm="${escapeHtml(it.product.id)}" aria-label="Remove item" class="p-gutter-xs text-on-surface-variant hover:text-error">
                      <span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
                    </button>
                  </div>
                `
                    )
                    .join('')
            }
          </div>

          <div class="border-t border-outline-variant p-gutter-md bg-surface flex flex-col gap-gutter-sm">
            <div class="flex items-center justify-between">
              <span class="font-body text-body-md text-on-surface-variant">${escapeHtml(t('cart.subtotal'))}</span>
              <span class="font-mono text-mono-md text-on-surface tabular-nums">${store.formatFCFA(subtotal)}</span>
            </div>
            <div class="flex items-center gap-gutter-xs text-tertiary">
              <span class="material-symbols-outlined text-body-md" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">shield_lock</span>
              <span class="font-body text-body-sm">${escapeHtml(t('cart.escrowNote'))}</span>
            </div>
            <div class="flex gap-gutter-sm">
              ${
                items.length > 0
                  ? `<button type="button" id="clear-cart-drawer-btn" class="px-gutter-md py-gutter-sm rounded border border-outline-variant font-label text-label-md text-on-surface hover:border-error hover:text-error shrink-0">
                      ${escapeHtml(window.LungobayI18n?.getLang() === 'fr' ? 'Vider' : 'Clear')}
                    </button>`
                  : ''
              }
              <a href="/checkout" class="flex-1 text-center bg-secondary text-on-secondary font-label text-label-lg py-gutter-sm px-gutter-md rounded hover:brightness-95 ${items.length === 0 ? 'pointer-events-none opacity-50' : ''}">
                ${escapeHtml(t('cart.checkoutBtn'))}
              </a>
            </div>
          </div>
        </aside>
      </div>
    `;

    document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
    document.getElementById('clear-cart-drawer-btn')?.addEventListener('click', () => {
      store.clearCart();
      updateCartBadges();
      openCartDrawer();
      showToast(window.LungobayI18n?.getLang() === 'fr' ? 'Panier vidé' : 'Basket cleared', 'info');
    });
    document.getElementById('cart-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'cart-backdrop') closeCartDrawer();
    });

    root.querySelectorAll('[data-qty-inc]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-qty-inc');
        const current = store.getState().cart.find((c) => c.productId === id)?.qty || 1;
        store.updateCartQty(id, current + 1);
        updateCartBadges();
        openCartDrawer();
      })
    );
    root.querySelectorAll('[data-qty-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-qty-dec');
        const current = store.getState().cart.find((c) => c.productId === id)?.qty || 1;
        store.updateCartQty(id, current - 1);
        updateCartBadges();
        openCartDrawer();
      })
    );
    root.querySelectorAll('[data-qty-rm]').forEach((b) =>
      b.addEventListener('click', () => {
        store.removeFromCart(b.getAttribute('data-qty-rm'));
        updateCartBadges();
        openCartDrawer();
      })
    );
  }

  function closeCartDrawer() {
    const root = document.getElementById('cart-drawer-root');
    if (root) root.innerHTML = '';
  }

  function openCityModal() {
    ensureOverlays();
    const root = document.getElementById('city-modal-root');
    const store = window.LungobayStore;
    const currentCity = store.getState().selectedCity;

    root.innerHTML = `
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-primary/50 p-gutter-md" id="city-backdrop">
        <div role="dialog" aria-modal="true" aria-labelledby="city-modal-title" class="bg-surface border border-outline-variant rounded-md max-w-md w-full p-gutter-lg flex flex-col gap-gutter-md shadow-xl">
          <div class="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 id="city-modal-title" class="font-headline text-headline-sm text-on-surface">${escapeHtml(t('city.modalTitle'))}</h2>
            <button type="button" id="close-city-btn" aria-label="Close city selector" class="text-on-surface-variant hover:text-on-surface">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          </div>
          <p class="font-body text-body-sm text-on-surface-variant">${escapeHtml(t('city.modalDesc'))}</p>
          <div class="flex flex-col gap-gutter-xs max-h-80 overflow-y-auto">
            ${store.CITIES.map(
              (c) => `
              <button type="button" data-select-city="${escapeHtml(c.name)}" class="flex items-center justify-between p-gutter-sm rounded border ${c.name === currentCity ? 'border-primary bg-surface-container-low' : 'border-outline-variant hover:border-primary'} text-left">
                <div class="flex flex-col">
                  <span class="font-title text-title-sm text-on-surface">${escapeHtml(c.name)}</span>
                  <span class="font-body text-body-sm text-on-surface-variant">${escapeHtml(c.region)} &bull; ${escapeHtml(c.eta)}</span>
                </div>
                ${c.name === currentCity ? '<span class="material-symbols-outlined text-trust-green text-title-md" style="font-variation-settings: \'FILL\' 1;">check_circle</span>' : ''}
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('close-city-btn')?.addEventListener('click', closeCityModal);
    document.getElementById('city-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'city-backdrop') closeCityModal();
    });

    root.querySelectorAll('[data-select-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const city = btn.getAttribute('data-select-city');
        store.setCity(city);
        const label = document.getElementById('city-picker-btn');
        if (label) label.textContent = `${city}, ${t('nav.cameroon')}`;
        closeCityModal();
        showToast(`${city}, ${t('nav.cameroon')}`);
      });
    });
  }

  function closeCityModal() {
    const root = document.getElementById('city-modal-root');
    if (root) root.innerHTML = '';
  }

  if (window.LungobayStore && typeof window.LungobayStore.subscribe === 'function') {
    window.LungobayStore.subscribe(() => {
      updateCartBadges();
      const s = window.LungobayStore;
      const acctLink = document.getElementById('header-account-link');
      const acctName = document.getElementById('header-account-name');
      if (acctLink && acctName) {
        const authed = s.isAuthenticated();
        acctLink.setAttribute('href', authed ? '/account' : '/auth?tab=login');
        acctName.textContent = authed
          ? s.getState().customer.shortName
          : (window.LungobayI18n?.getLang() === 'fr' ? 'Connexion' : 'Sign In / Join');
      }
    });
  }

  window.LungobayUI = {
    escapeHtml,
    renderHeader,
    renderFooter,
    renderProductCard,
    bindProductCardEvents,
    updateCartBadges,
    showToast,
    openCartDrawer,
    closeCartDrawer,
    openCityModal,
    closeCityModal
  };
})();
