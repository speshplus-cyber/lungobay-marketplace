(function () {
  const LANG_STORAGE_KEY = 'lungobay_lang_override';

  function detectBrowserLang() {
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || navigator.userLanguage || 'en'];

    for (const loc of candidates) {
      const lower = String(loc || '').toLowerCase();
      if (lower.startsWith('fr')) return 'fr';
      if (lower.startsWith('en')) return 'en';
    }
    return 'en';
  }

  function resolveInitialLang() {
    try {
      const override = localStorage.getItem(LANG_STORAGE_KEY);
      if (override === 'fr' || override === 'en') return override;
    } catch (_) {
      // Ignore storage errors
    }
    return detectBrowserLang();
  }

  let currentLang = resolveInitialLang();
  document.documentElement.lang = currentLang;

  const DICT = {
    en: {
      // Shared Nav & Footer
      'nav.deliverTo': 'Deliver to',
      'nav.cameroon': 'Cameroon',
      'nav.searchPlaceholder': 'Search for products, brands and stores...',
      'nav.accountLists': 'Account & Lists',
      'nav.escrowProtected': 'Escrow Protected',
      'nav.ordersReturns': 'Orders & Returns',
      'nav.cart': 'Cart',
      'nav.allCategories': 'All Categories',
      'nav.deals': 'Deals',
      'nav.createShop': 'Create My Shop',
      'nav.sellerCentral': 'Seller Central',
      'nav.adminPanel': 'Admin Panel',
      'cat.Electronics': 'Electronics',
      'cat.Phones & Tablets': 'Phones & Tablets',
      'cat.Fashion': 'Fashion',
      'cat.Beauty & Personal Care': 'Beauty & Personal Care',
      'cat.Home & Furniture': 'Home & Furniture',
      'cat.Groceries': 'Groceries',
      'cat.Computers': 'Computers',
      'cat.Appliances': 'Appliances',
      'cat.Sports & Outdoors': 'Sports & Outdoors',
      'cat.Automotive': 'Automotive',
      'footer.tagline': "Cameroon's trusted multi-vendor marketplace connecting verified local businesses with shoppers nationwide.",
      'footer.resetDemo': 'Reset Demo Marketplace Data',
      'footer.customerSupport': 'Customer Support',
      'footer.customerAccount': 'Customer Account',
      'footer.trackOrder': 'Track Your Order',
      'footer.disputeCentre': 'Dispute & Refund Centre',
      'footer.deliveryPartners': 'Delivery Partners (CamPost)',
      'footer.sellOn': 'Sell on LUNGOBAY',
      'footer.registerBusiness': 'Register a Business',
      'footer.bizVerification': 'Business Verification',
      'footer.escrowPayouts': 'Escrow & Payouts',
      'footer.governance': 'Governance & Trust',
      'footer.escrowCheckout': 'Escrow Checkout',
      'footer.adminMediation': 'Admin Dispute Mediation',
      'footer.adminDashboard': 'Administration Dashboard',
      'footer.verifiedCatalog': 'Verified Product Catalog',
      'footer.copyright': '© 2026 LUNGOBAY Cameroon. All rights reserved.',
      'footer.slogan': 'Everything You Need. One Marketplace.',
      // Product Card & Cart
      'card.addToCart': 'Add to Cart',
      'card.freeDelivery': 'Free Delivery',
      'card.deliveryFee': 'Delivery: {fee}',
      'card.verifiedSeller': 'Verified Seller',
      'cart.title': 'Your Cart ({count})',
      'cart.empty': 'Your cart is empty. Explore verified deals across Cameroon.',
      'cart.browseCatalog': 'Browse Catalog',
      'cart.subtotal': 'Escrow Subtotal',
      'cart.escrowNote': 'Protected by LUNGOBAY Buyer Escrow & Fapshi',
      'cart.checkoutBtn': 'Proceed to Escrow Checkout',
      'city.modalTitle': 'Choose Delivery City',
      'city.modalDesc': 'Select your Cameroonian city to see accurate CamPost Express & local courier delivery estimates.',
      // Homepage
      'home.heroBadge': 'Escrow Buyer Protection Included',
      'home.heroTitle': 'Everything You Need. One Marketplace.',
      'home.heroSub': 'Shop verified Cameroonian businesses with nationwide delivery and safeguarded MTN MoMo, Orange Money, and card payments via Fapshi.',
      'home.shopDeals': 'Shop Flash Deals',
      'home.createShop': 'Create My Shop',
      'home.sellBtn': 'Create My Shop',
      'home.merchantPrompt': 'Are you a merchant? Launch your online storefront in 2 minutes →',
      'home.popCategories': 'Popular Categories',
      'home.browseAll': 'Browse all categories',
      'home.flashDeals': 'Flash Deals',
      'home.endsIn': 'Ends in',
      'home.seeAllDeals': 'See all deals',
      'home.bestSelling': 'Best-Selling Across Cameroon',
      'home.viewAll': 'View all',
      'home.topSellers': 'Top-Rated Verified Sellers',
      'home.exploreStores': 'Explore all stores',
      'home.visitStore': 'Visit Store',
      'home.forCameroonBiz': 'FOR CAMEROONIAN BUSINESSES',
      'home.promoTitle': 'Shop Smarter. Sell Easier. Pay Securely.',
      'home.promoDesc': 'Register your verified business on LUNGOBAY, reach shoppers in all 10 regions, and receive automated Fapshi payouts via MTN Mobile Money or Orange Money upon delivery confirmation.',
      'home.registerStore': 'Register Your Store',
      'home.protectionTitle': 'LUNGOBAY Escrow Buyer Protection',
      'home.protectionDesc': 'Your payment is protected through our buyer-protection process powered by Fapshi. Sellers receive payouts only after successful delivery confirmation or applicable dispute resolution.',
      'home.supportedMethods': 'Supported Payment Methods',
      // Catalog
      'catalog.home': 'Home',
      'catalog.results': 'Search Results',
      'catalog.sortBy': 'Sort by',
      'catalog.filters': 'Filters',
      'catalog.clearAll': 'Clear all',
      'catalog.category': 'Category',
      'catalog.priceRange': 'Price Range (FCFA)',
      'catalog.sellerLocation': 'Seller Location',
      'catalog.brand': 'Brand',
      'catalog.sellerRating': 'Seller Rating',
      'catalog.condition': 'Condition & Availability',
      'catalog.deliveryOptions': 'Delivery Options',
      'catalog.emptyTitle': 'No matching products found',
      'catalog.emptyDesc': 'Try clearing a few filters or searching for another product, brand, or verified Cameroonian store.',
      'catalog.resetBtn': 'Reset All Filters',
      // Product Details
      'prod.keySpecs': 'Key Specifications',
      'prod.quantity': 'Quantity',
      'prod.buyNow': 'Buy Now',
      'prod.addWishlist': 'Add to Wishlist',
      'prod.savedWishlist': 'Saved in Wishlist',
      'prod.soldBy': 'Sold & Fulfilled by',
      'prod.protectionHeading': 'LUNGOBAY BUYER PROTECTION',
      'prod.protectionBody': 'Your payment is protected via Fapshi escrow. The seller receives payment after successful delivery confirmation or dispute resolution.',
      'prod.reviewsHeading': 'Customer Reviews',
      'prod.writeReview': 'Write a Customer Review',
      'prod.postReview': 'Post Review',
      'prod.qaHeading': 'Questions & Answers',
      'prod.askBtn': 'Ask',
      // Checkout
      'chk.backToCatalog': 'Back to Catalog',
      'chk.secured': 'Fapshi Escrow Checkout',
      'chk.step1': 'Delivery Address',
      'chk.step2': 'Shipping Method',
      'chk.step3': 'Payment Method',
      'chk.step4': 'Order Summary',
      'chk.step5': 'Confirmation',
      'chk.h1Address': '1. Delivery Address',
      'chk.change': 'Change',
      'chk.h2Shipping': '2. Shipping Method',
      'chk.h3Payment': '3. Select Payment Method (Fapshi)',
      'chk.summary': 'Order Summary',
      'chk.subtotal': 'Subtotal',
      'chk.platformFee': 'Escrow & Platform Fee (8%)',
      'chk.sellerNet': 'Seller Escrow Net',
      'chk.totalPay': 'Total Escrow Payment',
      'chk.payNow': 'Pay {amount} via Fapshi',
      'chk.successTitle': 'Payment Successful — Protected in Escrow',
      'chk.trackOrder': 'Track Order',
      'chk.viewOrders': 'View My Orders',
      'chk.fapshiNotice': 'Powered by Fapshi Cameroon — supports MTN MoMo, Orange Money direct prompts & Visa/Mastercard hosted checkout.',
      // Account, Tracking, Disputes, Seller, Admin
      'acc.overview': 'Account Overview',
      'acc.subtitle': 'Manage your orders, confirm deliveries to release escrow payments, and track shipments across Cameroon.',
      'acc.protectionActive': 'Escrow Protection Active',
      'acc.confirmDelivery': 'Confirm Delivery',
      'trk.title': 'Delivery & Order Tracking',
      'trk.tabPackage': 'Track Package',
      'trk.tabPartner': 'Delivery Partner',
      'trk.selectShipment': 'Select Shipment:',
      'dsp.title': 'Buyer Protection & Dispute Centre',
      'dsp.tabCustomer': 'Customer Claim',
      'dsp.tabAdmin': 'Admin Resolution',
      'dsp.heading': 'Open a Buyer Protection Dispute',
      'dsp.submit': 'Submit Dispute Claim',
      'reg.subtitle': 'Seller Onboarding & Business Verification',
      'reg.heading': 'Register Your Verified Business',
      'reg.submit': 'Submit Application',
      'sel.title': 'Seller Central',
      'sel.addProduct': 'Add New Product',
      'sel.requestPayout': 'Request Fapshi Payout',
      'sel.publish': 'Publish Listing',
      'adm.title': 'Marketplace Control Panel',
      'adm.subtitle': 'Cameroon Operations • Real-Time Escrow & Verification Oversight',
      'adm.exportCsv': 'Export Reconciliation'
    },
    fr: {
      // Shared Nav & Footer
      'nav.deliverTo': 'Livrer à',
      'nav.cameroon': 'Cameroun',
      'nav.searchPlaceholder': 'Rechercher des produits, marques et boutiques...',
      'nav.accountLists': 'Compte et Listes',
      'nav.escrowProtected': 'Sécurisé par Séquestre',
      'nav.ordersReturns': 'Commandes et Retours',
      'nav.cart': 'Panier',
      'nav.allCategories': 'Toutes Catégories',
      'nav.deals': 'Promos',
      'nav.createShop': 'Créer ma boutique',
      'nav.sellerCentral': 'Espace Vendeur',
      'nav.adminPanel': 'Administration',
      'cat.Electronics': 'Électronique',
      'cat.Phones & Tablets': 'Téléphones & Tablettes',
      'cat.Fashion': 'Mode',
      'cat.Beauty & Personal Care': 'Beauté & Soins',
      'cat.Home & Furniture': 'Maison & Mobilier',
      'cat.Groceries': 'Épicerie',
      'cat.Computers': 'Informatique',
      'cat.Appliances': 'Électroménager',
      'cat.Sports & Outdoors': 'Sport & Plein air',
      'cat.Automotive': 'Automobile',
      'footer.tagline': 'La place de marché multi-vendeurs de confiance au Cameroun reliant les entreprises locales vérifiées aux acheteurs partout au pays.',
      'footer.resetDemo': 'Réinitialiser les données de démo',
      'footer.customerSupport': 'Service Client',
      'footer.customerAccount': 'Mon Compte Client',
      'footer.trackOrder': 'Suivre ma commande',
      'footer.disputeCentre': 'Centre de Litiges & Remboursements',
      'footer.deliveryPartners': 'Partenaires Livraison (CamPost)',
      'footer.sellOn': 'Vendre sur LUNGOBAY',
      'footer.registerBusiness': 'Inscrire une entreprise',
      'footer.bizVerification': 'Vérification commerciale',
      'footer.escrowPayouts': 'Séquestre & Paiements',
      'footer.governance': 'Gouvernance & Confiance',
      'footer.escrowCheckout': 'Paiement sous Séquestre',
      'footer.adminMediation': 'Médiation des Litiges Admin',
      'footer.adminDashboard': 'Tableau de bord Admin',
      'footer.verifiedCatalog': 'Catalogue Produits Vérifiés',
      'footer.copyright': '© 2026 LUNGOBAY Cameroun. Tous droits réservés.',
      'footer.slogan': 'Tout ce dont vous avez besoin. Une seule place de marché.',
      // Product Card & Cart
      'card.addToCart': 'Ajouter au panier',
      'card.freeDelivery': 'Livraison gratuite',
      'card.deliveryFee': 'Livraison : {fee}',
      'card.verifiedSeller': 'Vendeur Vérifié',
      'cart.title': 'Votre Panier ({count})',
      'cart.empty': 'Votre panier est vide. Découvrez les offres vérifiées partout au Cameroun.',
      'cart.browseCatalog': 'Parcourir le catalogue',
      'cart.subtotal': 'Sous-total Séquestre',
      'cart.escrowNote': 'Protégé par le Séquestre LUNGOBAY & Fapshi',
      'cart.checkoutBtn': 'Passer au paiement sécurisé',
      'city.modalTitle': 'Choisir la ville de livraison',
      'city.modalDesc': 'Sélectionnez votre ville au Cameroun pour obtenir les délais CamPost Express et livreurs locaux.',
      // Homepage
      'home.heroBadge': 'Protection Acheteur sous Séquestre Incluse',
      'home.heroTitle': 'Tout ce dont vous avez besoin. Une seule place de marché.',
      'home.heroSub': 'Achetez auprès d’entreprises camerounaises vérifiées avec livraison nationale et paiements sécurisés MTN MoMo, Orange Money et carte via Fapshi.',
      'home.shopDeals': 'Voir les Ventes Flash',
      'home.createShop': 'Créer ma boutique',
      'home.sellBtn': 'Créer ma boutique',
      'home.merchantPrompt': 'Vous êtes commerçant ? Lancez votre boutique en ligne en 2 minutes →',
      'home.popCategories': 'Catégories Populaires',
      'home.browseAll': 'Toutes les catégories',
      'home.flashDeals': 'Ventes Flash',
      'home.endsIn': 'Se termine dans',
      'home.seeAllDeals': 'Toutes les promos',
      'home.bestSelling': 'Meilleures Ventes au Cameroun',
      'home.viewAll': 'Tout voir',
      'home.topSellers': 'Vendeurs Vérifiés les Mieux Notés',
      'home.exploreStores': 'Toutes les boutiques',
      'home.visitStore': 'Visiter la boutique',
      'home.forCameroonBiz': 'POUR LES ENTREPRISES CAMEROUNAISES',
      'home.promoTitle': 'Achetez mieux. Vendez plus facilement. Payez en toute sécurité.',
      'home.promoDesc': 'Enregistrez votre entreprise vérifiée sur LUNGOBAY, touchez les 10 régions et recevez vos paiements automatiques Fapshi sur MTN MoMo ou Orange Money après confirmation de livraison.',
      'home.registerStore': 'Inscrire votre boutique',
      'home.protectionTitle': 'Protection Acheteur Séquestre LUNGOBAY',
      'home.protectionDesc': 'Votre paiement est protégé via Fapshi. Les vendeurs ne reçoivent les fonds qu’après confirmation de livraison ou résolution d’un éventuel litige.',
      'home.supportedMethods': 'Moyens de paiement acceptés',
      // Catalog
      'catalog.home': 'Accueil',
      'catalog.results': 'Résultats de recherche',
      'catalog.sortBy': 'Trier par',
      'catalog.filters': 'Filtres',
      'catalog.clearAll': 'Tout effacer',
      'catalog.category': 'Catégorie',
      'catalog.priceRange': 'Fourchette de prix (FCFA)',
      'catalog.sellerLocation': 'Ville du vendeur',
      'catalog.brand': 'Marque',
      'catalog.sellerRating': 'Note du vendeur',
      'catalog.condition': 'État & Disponibilité',
      'catalog.deliveryOptions': 'Options de livraison',
      'catalog.emptyTitle': 'Aucun produit correspondant',
      'catalog.emptyDesc': 'Essayez de modifier vos filtres ou de rechercher un autre produit, une marque ou une boutique vérifiée.',
      'catalog.resetBtn': 'Réinitialiser les filtres',
      // Product Details
      'prod.keySpecs': 'Caractéristiques principales',
      'prod.quantity': 'Quantité',
      'prod.buyNow': 'Acheter maintenant',
      'prod.addWishlist': 'Ajouter aux favoris',
      'prod.savedWishlist': 'Enregistré en favoris',
      'prod.soldBy': 'Vendu et expédié par',
      'prod.protectionHeading': 'PROTECTION ACHETEUR LUNGOBAY',
      'prod.protectionBody': 'Votre paiement est protégé via le séquestre Fapshi. Le vendeur est payé après confirmation de livraison ou médiation.',
      'prod.reviewsHeading': 'Avis Clients',
      'prod.writeReview': 'Laisser un avis client',
      'prod.postReview': 'Publier l’avis',
      'prod.qaHeading': 'Questions & Réponses',
      'prod.askBtn': 'Poser',
      // Checkout
      'chk.backToCatalog': 'Retour au catalogue',
      'chk.secured': 'Paiement Séquestre Fapshi',
      'chk.step1': 'Adresse de livraison',
      'chk.step2': 'Mode de livraison',
      'chk.step3': 'Moyen de paiement',
      'chk.step4': 'Récapitulatif',
      'chk.step5': 'Confirmation',
      'chk.h1Address': '1. Adresse de livraison',
      'chk.change': 'Modifier',
      'chk.h2Shipping': '2. Mode de livraison',
      'chk.h3Payment': '3. Choisir le paiement (Fapshi)',
      'chk.summary': 'Récapitulatif de commande',
      'chk.subtotal': 'Sous-total',
      'chk.platformFee': 'Frais plateforme & séquestre (8%)',
      'chk.sellerNet': 'Net vendeur en séquestre',
      'chk.totalPay': 'Total à payer en séquestre',
      'chk.payNow': 'Payer {amount} via Fapshi',
      'chk.successTitle': 'Paiement réussi — Protégé en séquestre',
      'chk.trackOrder': 'Suivre la commande',
      'chk.viewOrders': 'Voir mes commandes',
      'chk.fapshiNotice': 'Propulsé par Fapshi Cameroun — notifications directes MTN MoMo / Orange Money et paiement par carte Visa/Mastercard.',
      // Account, Tracking, Disputes, Seller, Admin
      'acc.overview': 'Aperçu du compte',
      'acc.subtitle': 'Gérez vos commandes, confirmez vos livraisons pour libérer le séquestre et suivez vos colis au Cameroun.',
      'acc.protectionActive': 'Protection Séquestre Active',
      'acc.confirmDelivery': 'Confirmer la livraison',
      'trk.title': 'Suivi de livraison et commandes',
      'trk.tabPackage': 'Suivre un colis',
      'trk.tabPartner': 'Partenaire Livreur',
      'trk.selectShipment': 'Choisir l’expédition :',
      'dsp.title': 'Centre de Litiges & Remboursements',
      'dsp.tabCustomer': 'Réclamation Client',
      'dsp.tabAdmin': 'Décision Admin',
      'dsp.heading': 'Ouvrir un litige Protection Acheteur',
      'dsp.submit': 'Soumettre le litige',
      'reg.subtitle': 'Inscription Vendeur & Vérification',
      'reg.heading': 'Inscrire votre entreprise vérifiée',
      'reg.submit': 'Soumettre la demande',
      'sel.title': 'Espace Vendeur',
      'sel.addProduct': 'Ajouter un produit',
      'sel.requestPayout': 'Demander un retrait Fapshi',
      'sel.publish': 'Publier l’annonce',
      'adm.title': 'Panneau de Contrôle Marketplace',
      'adm.subtitle': 'Opérations Cameroun • Supervision Séquestre & Vérification en temps réel',
      'adm.exportCsv': 'Exporter la réconciliation'
    }
  };

  function t(key, vars = {}) {
    const table = DICT[currentLang] || DICT.en;
    let str = table[key] !== undefined ? table[key] : DICT.en[key] !== undefined ? DICT.en[key] : key;
    Object.entries(vars).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
    return str;
  }

  function applyTranslations(root = document) {
    document.documentElement.lang = currentLang;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });
  }

  function setLang(lang) {
    if (lang === 'auto') {
      try {
        localStorage.removeItem(LANG_STORAGE_KEY);
      } catch (_) {}
      currentLang = detectBrowserLang();
    } else if (lang === 'fr' || lang === 'en') {
      currentLang = lang;
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch (_) {}
    }
    applyTranslations();
    window.dispatchEvent(new CustomEvent('lungobay:langchange', { detail: { lang: currentLang } }));
  }

  function renderLangToggleHtml() {
    return `
      <div class="inline-flex items-center rounded-sm bg-primary-container border border-primary p-0.5 shrink-0" role="group" aria-label="Language switcher">
        <button type="button" data-set-lang="en" class="lang-switch-btn px-2 py-0.5 rounded-sm font-label text-label-sm ${currentLang === 'en' ? 'bg-secondary text-on-secondary' : 'text-on-primary-container hover:text-on-primary'}">EN</button>
        <button type="button" data-set-lang="fr" class="lang-switch-btn px-2 py-0.5 rounded-sm font-label text-label-sm ${currentLang === 'fr' ? 'bg-secondary text-on-secondary' : 'text-on-primary-container hover:text-on-primary'}">FR</button>
      </div>
    `;
  }

  function bindLangToggle(root = document) {
    root.querySelectorAll('[data-set-lang]').forEach((btn) => {
      if (btn.dataset.langBound) return;
      btn.dataset.langBound = '1';
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-set-lang');
        setLang(next);
        window.location.reload();
      });
    });
  }

  window.LungobayI18n = {
    getLang: () => currentLang,
    getBrowserLang: detectBrowserLang,
    setLang,
    t,
    applyTranslations,
    renderLangToggleHtml,
    bindLangToggle
  };
})();
