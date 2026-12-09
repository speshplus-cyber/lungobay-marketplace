(function () {
  const STORAGE_KEY = 'lungobay_platform_v4';
  const SESSION_KEY = 'lungobay_sid_v1';

  function guestCustomer() {
    return {
      id: null,
      name: 'Guest Shopper',
      shortName: 'Sign In',
      initials: 'LB',
      phone: '',
      email: '',
      address: 'Douala, Cameroon',
      savedAddresses: [],
      notifications: []
    };
  }

  const CITIES = [
    { name: 'Douala', region: 'Littoral Region', eta: 'Same-Day / Next-Day', freeThreshold: 25000 },
    { name: 'Yaoundé', region: 'Centre Region', eta: '1–2 Business Days', freeThreshold: 30000 },
    { name: 'Bafoussam', region: 'West Region', eta: '2–3 Business Days', freeThreshold: 40000 },
    { name: 'Bamenda', region: 'North-West Region', eta: '2–4 Business Days', freeThreshold: 45000 },
    { name: 'Limbe', region: 'South-West Region', eta: '1–2 Business Days', freeThreshold: 30000 },
    { name: 'Kribi', region: 'South Region', eta: '1–3 Business Days', freeThreshold: 35000 },
    { name: 'Garoua', region: 'North Region', eta: '3–5 Business Days', freeThreshold: 50000 }
  ];

  const CATEGORIES = [
    { id: 'Electronics', label: 'Electronics & Audio', countLabel: '1,840+ verified items', image: '/assets/images/prod-headphones.jpg' },
    { id: 'Phones & Tablets', label: 'Phones & Tablets', countLabel: '2,310+ verified items', image: '/assets/images/prod-smartphone.jpg' },
    { id: 'Fashion', label: 'Fashion Collections', countLabel: '3,190+ verified items', image: '/assets/images/prod-fashion-bag.jpg' },
    { id: 'Home & Furniture', label: 'Home & Lifestyle', countLabel: '1,560+ verified items', image: '/assets/images/prod-home-lamp.jpg' },
    { id: 'Computers', label: 'Computers & Laptops', countLabel: '640+ verified items', image: '/assets/images/product_details.png' },
    { id: 'Beauty & Personal Care', label: 'Beauty & Personal Care', countLabel: '980+ verified items', image: '/assets/images/customer_marketplace_homepage.png' },
    { id: 'Appliances', label: 'Appliances', countLabel: '720+ verified items', image: '/assets/images/prod-blender.jpg' },
    { id: 'Groceries', label: 'Groceries', countLabel: '1,120+ verified items', image: '/assets/images/prod-home-lamp.jpg' },
    { id: 'Sports & Outdoors', label: 'Sports & Outdoors', countLabel: '540+ verified items', image: '/assets/images/prod-sneakers.svg' },
    { id: 'Automotive', label: 'Automotive', countLabel: '410+ verified items', image: '/assets/images/prod-smartwatch.jpg' }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: 'probook-14',
      title: 'ProBook 14 Core i5 16GB / 512GB NVMe SSD Business Laptop',
      shortTitle: 'ProBook 14 Core i5 16GB/512GB SSD Laptop',
      category: 'Computers',
      filterGroup: 'Computers & Laptops',
      brand: 'HP & ProBook',
      price: 385000,
      originalPrice: 470000,
      discountPct: 18,
      rating: 4.8,
      reviewsCount: 142,
      sellerId: 'douala-tech-hub',
      sellerName: 'Douala Tech Hub',
      sellerLocation: 'Douala (Littoral)',
      sellerAddress: 'Akwa, Douala • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 14,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: true,
      isBestSeller: false,
      popularity: 98,
      createdAt: '2026-12-01',
      image: '/assets/images/product_details.png',
      gallery: [
        '/assets/images/product_details.png',
        '/assets/images/prod-headphones.jpg',
        '/assets/images/prod-smartwatch.jpg',
        '/assets/images/prod-smartphone.jpg'
      ],
      description: 'Engineered for Cameroonian professionals and students. Features an aluminum chassis, 14-inch Full HD anti-glare display, 11-hour battery life, and official 12-month seller warranty.',
      specs: {
        'Processor': 'Intel Core i5 (13th Gen)',
        'Memory / Storage': '16 GB RAM • 512 GB SSD',
        'Display': '14.0" FHD IPS Anti-Glare',
        'Condition': 'Brand New (Sealed Box)'
      },
      reviews: [
        { author: 'Patrick T. • Yaoundé', rating: 5.0, text: 'Arrived sealed in Yaoundé within 24 hours. Paid with MTN Mobile Money and confirmed delivery right at the doorstep.', date: '05 Dec 2026' },
        { author: 'Mireille K. • Douala', rating: 5.0, text: 'Fast boot time and solid battery life for office work. Douala Tech Hub included the official warranty card.', date: '02 Dec 2026' }
      ],
      qa: [
        { q: 'Does it come with an AZERTY or QWERTY keyboard?', a: 'Both French AZERTY and English QWERTY layouts are available in stock — select your preference at checkout.' },
        { q: 'Can I inspect the parcel before confirming escrow release?', a: 'Yes, you confirm delivery in your LUNGOBAY account after receiving and checking the sealed package.' }
      ]
    },
    {
      id: 'hisense-55-tv',
      title: 'Hisense 55" 4K UHD Frameless Smart Google TV',
      shortTitle: 'Hisense 55" 4K Smart TV',
      category: 'Electronics',
      filterGroup: 'TV & Home Audio',
      brand: 'Hisense',
      price: 265000,
      originalPrice: 350000,
      discountPct: 24,
      rating: 4.9,
      reviewsCount: 89,
      sellerId: 'bafoussam-electro',
      sellerName: 'Bafoussam Electro',
      sellerLocation: 'Bafoussam (West)',
      sellerAddress: 'Marché A, Bafoussam • 98% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 9,
      freeDelivery: false,
      deliveryFee: 3500,
      sameDayEligible: false,
      isFlashDeal: true,
      isBestSeller: false,
      popularity: 92,
      createdAt: '2026-12-03',
      image: '/assets/images/prod-smarttv.jpg',
      gallery: ['/assets/images/prod-smarttv.jpg', '/assets/images/prod-headphones.jpg'],
      description: 'Crisp 4K UHD HDR10+ panel with built-in Google TV, voice remote, Wi-Fi dual-band, and voltage surge protection tailored for Cameroonian homes.',
      specs: {
        'Resolution': '3840 × 2160 (4K UHD)',
        'Smart OS': 'Google TV + Chromecast',
        'Audio': 'Dolby Atmos 20W',
        'Warranty': '24 Months Official'
      },
      reviews: [
        { author: 'Jean-Paul M. • Douala', rating: 5.0, text: 'Picture clarity is outstanding and CamPost Express delivered safely in a reinforced crate.', date: '01 Dec 2026' }
      ],
      qa: [
        { q: 'Does it include a wall mount bracket?', a: 'Yes, a heavy-duty tilt wall mount and tabletop stand are both included in the box.' }
      ]
    },
    {
      id: 'active-pro-watch',
      title: 'Active Pro AMOLED GPS Smartwatch — Navy',
      shortTitle: 'Active Pro Smartwatch',
      category: 'Phones & Tablets',
      filterGroup: 'Phones & Wearables',
      brand: 'Samsung',
      price: 49000,
      originalPrice: 70000,
      discountPct: 30,
      rating: 4.7,
      reviewsCount: 64,
      sellerId: 'yaounde-elegance',
      sellerName: 'Yaoundé Gadgets',
      sellerLocation: 'Yaoundé (Centre)',
      sellerAddress: 'Bastos, Yaoundé • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 22,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: true,
      isBestSeller: false,
      popularity: 88,
      createdAt: '2026-12-05',
      image: '/assets/images/prod-smartwatch.jpg',
      gallery: ['/assets/images/prod-smartwatch.jpg', '/assets/images/prod-smartphone.jpg'],
      description: '1.43-inch AMOLED always-on display, 14-day battery, Bluetooth calling, SpO2 & heart-rate tracking, and 5ATM water resistance.',
      specs: {
        'Display': '1.43" AMOLED 60Hz',
        'Battery': 'Up to 14 Days',
        'Water Resistance': '5ATM Waterproof',
        'Compatibility': 'Android & iOS'
      },
      reviews: [
        { author: 'Nadine F. • Yaoundé', rating: 4.8, text: 'Battery really lasts nearly two weeks. Received same afternoon in Bastos.', date: '04 Dec 2026' }
      ],
      qa: []
    },
    {
      id: 'binatone-blender',
      title: 'Binatone 1500W Stainless Steel Power Blender',
      shortTitle: 'Binatone 1500W Stainless Steel Blender',
      category: 'Appliances',
      filterGroup: 'Kitchen Appliances',
      brand: 'Binatone',
      price: 34500,
      originalPrice: 44000,
      discountPct: 22,
      rating: 4.6,
      reviewsCount: 118,
      sellerId: 'kribi-home-living',
      sellerName: 'Kribi Home Living',
      sellerLocation: 'Limbe & Kribi',
      sellerAddress: 'Centre Ville, Kribi • 97% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 19,
      freeDelivery: false,
      deliveryFee: 2000,
      sameDayEligible: false,
      isFlashDeal: true,
      isBestSeller: false,
      popularity: 86,
      createdAt: '2026-11-28',
      image: '/assets/images/prod-blender.jpg',
      gallery: ['/assets/images/prod-blender.jpg', '/assets/images/prod-home-lamp.jpg'],
      description: 'Heavy-duty 1500W copper motor blender with 2L thermal-shock glass pitcher and stainless steel 6-blade ice crusher.',
      specs: {
        'Motor Power': '1500W Pure Copper',
        'Capacity': '2.0L Glass Pitcher',
        'Speeds': 'Variable + Pulse',
        'Warranty': '12 Months'
      },
      reviews: [
        { author: 'Hélène B. • Douala', rating: 4.7, text: 'Crushes ginger and spices effortlessly for local dishes.', date: '29 Nov 2026' }
      ],
      qa: []
    },
    {
      id: 'urban-stride-sneakers',
      title: 'Urban Stride Breathable Running Sneakers',
      shortTitle: 'Urban Stride Running Sneakers',
      category: 'Fashion',
      filterGroup: 'Fashion',
      brand: 'Urban Stride',
      price: 28500,
      originalPrice: 35000,
      discountPct: 0,
      rating: 4.8,
      reviewsCount: 214,
      sellerId: 'yaounde-elegance',
      sellerName: 'Yaoundé Elegance',
      sellerLocation: 'Yaoundé (Centre)',
      sellerAddress: 'Bastos, Yaoundé • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 31,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: true,
      popularity: 95,
      createdAt: '2026-11-30',
      image: '/assets/images/prod-sneakers.svg',
      gallery: ['/assets/images/prod-sneakers.svg', '/assets/images/prod-fashion-bag.jpg'],
      description: 'Lightweight knit mesh upper with responsive EVA cushioning sole built for all-day walking and sport.',
      specs: {
        'Upper': 'Breathable Flyknit Mesh',
        'Sole': 'Dual-Density EVA Grip',
        'Sizes': 'EU 39 – 45',
        'Condition': 'Brand New'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'botanical-serum',
      title: 'Botanical Vitamin C Glow Serum & Cream Set',
      shortTitle: 'Botanical Vitamin C Serum Set',
      category: 'Beauty & Personal Care',
      filterGroup: 'Beauty',
      brand: 'Limbe Naturals',
      price: 19000,
      originalPrice: 24000,
      discountPct: 0,
      rating: 4.9,
      reviewsCount: 176,
      sellerId: 'limbe-naturals',
      sellerName: 'Limbe Naturals',
      sellerLocation: 'Limbe & Kribi',
      sellerAddress: 'Down Beach, Limbe • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 40,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: false,
      isFlashDeal: false,
      isBestSeller: true,
      popularity: 94,
      createdAt: '2026-12-04',
      image: '/assets/images/customer_marketplace_homepage.png',
      gallery: ['/assets/images/customer_marketplace_homepage.png', '/assets/images/customer_account_dashboard.png'],
      description: 'Cold-pressed Cameroonian botanicals enriched with 15% Vitamin C and shea moisture complex for radiant daily skincare.',
      specs: {
        'Volume': '30ml Serum + 50ml Cream',
        'Key Actives': '15% Vitamin C, Shea, Aloe',
        'Origin': 'Formulated in Limbe, CM',
        'Skin Type': 'All Skin Types'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'studio-anc-headphones',
      title: 'Studio ANC Wireless Over-Ear Headphones',
      shortTitle: 'Studio ANC Wireless Headphones',
      category: 'Electronics',
      filterGroup: 'TV & Home Audio',
      brand: 'Studio Audio',
      price: 58000,
      originalPrice: 68000,
      discountPct: 0,
      rating: 4.7,
      reviewsCount: 95,
      sellerId: 'douala-tech-hub',
      sellerName: 'Douala Tech Hub',
      sellerLocation: 'Douala (Littoral)',
      sellerAddress: 'Akwa, Douala • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 18,
      freeDelivery: false,
      deliveryFee: 1500,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: true,
      popularity: 91,
      createdAt: '2026-12-02',
      image: '/assets/images/prod-headphones.jpg',
      gallery: ['/assets/images/prod-headphones.jpg', '/assets/images/product_details.png'],
      description: 'Hybrid Active Noise Cancellation (-38dB), 45-hour USB-C battery, multipoint Bluetooth 5.3, and plush memory-foam earcups.',
      specs: {
        'Noise Cancellation': 'Hybrid ANC (-38dB)',
        'Battery Life': '45 Hours Playback',
        'Connectivity': 'Bluetooth 5.3 + AUX',
        'Charging': 'USB-C Fast Charge'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'galaxy-a55',
      title: 'Galaxy A55 5G 256GB Dual SIM — Awesome Navy',
      shortTitle: 'Galaxy A55 5G 256GB Dual SIM',
      category: 'Phones & Tablets',
      filterGroup: 'Phones & Wearables',
      brand: 'Samsung',
      price: 215000,
      originalPrice: 268000,
      discountPct: 20,
      rating: 4.9,
      reviewsCount: 312,
      sellerId: 'akwa-mobile-store',
      sellerName: 'Akwa Mobile Store',
      sellerLocation: 'Douala (Littoral)',
      sellerAddress: 'Boulevard de la Liberté, Akwa • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 11,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: true,
      popularity: 99,
      createdAt: '2026-12-06',
      image: '/assets/images/prod-smartphone.jpg',
      gallery: ['/assets/images/prod-smartphone.jpg', '/assets/images/prod-smartwatch.jpg'],
      description: '6.6" Super AMOLED 120Hz display, 50MP OIS triple camera, metal frame with IP67 water resistance, and official Cameroon network warranty.',
      specs: {
        'Storage / RAM': '256 GB • 8 GB RAM',
        'Display': '6.6" Super AMOLED 120Hz',
        'Camera': '50MP OIS + 12MP + 5MP',
        'SIM': 'Dual Nano-SIM 5G'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'elitebook-840-refurb',
      title: 'HP EliteBook 840 G8 Core i7 16GB/512GB Certified Refurbished',
      shortTitle: 'HP EliteBook 840 G8 Certified',
      category: 'Computers',
      filterGroup: 'Computers & Laptops',
      brand: 'HP & ProBook',
      price: 295000,
      originalPrice: 360000,
      discountPct: 18,
      rating: 4.8,
      reviewsCount: 53,
      sellerId: 'douala-tech-hub',
      sellerName: 'Douala Tech Hub',
      sellerLocation: 'Douala (Littoral)',
      sellerAddress: 'Akwa, Douala • 99% on-time delivery',
      condition: 'Certified Refurbished',
      inStock: true,
      stockCount: 6,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: false,
      popularity: 84,
      createdAt: '2026-11-26',
      image: '/assets/images/product_details.png',
      gallery: ['/assets/images/product_details.png', '/assets/images/prod-headphones.jpg'],
      description: 'Grade-A certified refurbished business ultrabook tested on 28 hardware checkpoints with 6-month LUNGOBAY seller warranty.',
      specs: {
        'Processor': 'Intel Core i7-1165G7',
        'Memory / Storage': '16 GB RAM • 512 GB NVMe',
        'Condition': 'Certified Refurbished (Grade A)',
        'Warranty': '6 Months Seller Warranty'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'bamenda-arabica-pack',
      title: 'Bamenda Highland Single-Origin Roasted Arabica Coffee (1kg)',
      shortTitle: 'Bamenda Arabica Coffee 1kg',
      category: 'Groceries',
      filterGroup: 'Groceries',
      brand: 'Bamenda Agro',
      price: 16500,
      originalPrice: 19500,
      discountPct: 15,
      rating: 4.9,
      reviewsCount: 84,
      sellerId: 'limbe-naturals',
      sellerName: 'Limbe Naturals',
      sellerLocation: 'Limbe & Kribi',
      sellerAddress: 'Down Beach, Limbe • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 55,
      freeDelivery: false,
      deliveryFee: 1000,
      sameDayEligible: false,
      isFlashDeal: false,
      isBestSeller: false,
      popularity: 80,
      createdAt: '2026-12-02',
      image: '/assets/images/prod-home-lamp.jpg',
      gallery: ['/assets/images/prod-home-lamp.jpg'],
      description: 'Medium-dark roast washed Arabica harvested from 1,800m volcanic slopes in North-West Cameroon, vacuum-sealed for peak aroma.',
      specs: {
        'Weight': '1,000g Whole Bean / Ground',
        'Origin': 'North-West Highlands, CM',
        'Roast Profile': 'Medium-Dark Balanced',
        'Packaging': 'One-Way Valve Bag'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'home-decor-lamp-set',
      title: 'Nordic Brass & Linen Living Room Table Lamp Set',
      shortTitle: 'Nordic Brass Table Lamp Set',
      category: 'Home & Furniture',
      filterGroup: 'Home & Lifestyle',
      brand: 'Kribi Home',
      price: 42000,
      originalPrice: 52000,
      discountPct: 19,
      rating: 4.7,
      reviewsCount: 41,
      sellerId: 'kribi-home-living',
      sellerName: 'Kribi Home Living',
      sellerLocation: 'Limbe & Kribi',
      sellerAddress: 'Centre Ville, Kribi • 97% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 12,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: false,
      isFlashDeal: false,
      isBestSeller: false,
      popularity: 77,
      createdAt: '2026-11-22',
      image: '/assets/images/prod-home-lamp.jpg',
      gallery: ['/assets/images/prod-home-lamp.jpg'],
      description: 'Warm ambient lighting pair with brushed brass stems, woven linen shades, and energy-saving E27 warm LED bulbs included.',
      specs: {
        'Set': '2 Lamps + 2 LED Bulbs',
        'Height': '46 cm',
        'Voltage': '220V–240V (Cameroon)',
        'Material': 'Brushed Brass & Linen'
      },
      reviews: [],
      qa: []
    },
    {
      id: 'leather-tote-collection',
      title: 'Bastos Executive Leather Briefcase & Tote Set',
      shortTitle: 'Executive Leather Briefcase',
      category: 'Fashion',
      filterGroup: 'Fashion',
      brand: 'Yaoundé Elegance',
      price: 46000,
      originalPrice: 55000,
      discountPct: 16,
      rating: 4.8,
      reviewsCount: 68,
      sellerId: 'yaounde-elegance',
      sellerName: 'Yaoundé Elegance',
      sellerLocation: 'Yaoundé (Centre)',
      sellerAddress: 'Bastos, Yaoundé • 99% on-time delivery',
      condition: 'Brand New',
      inStock: true,
      stockCount: 15,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: false,
      popularity: 85,
      createdAt: '2026-11-29',
      image: '/assets/images/prod-fashion-bag.jpg',
      gallery: ['/assets/images/prod-fashion-bag.jpg'],
      description: 'Full-grain leather laptop briefcase fits up to 15.6" laptops with padded divider, reinforced brass hardware, and matching cardholder.',
      specs: {
        'Material': 'Full-Grain Pebble Leather',
        'Laptop Fit': 'Up to 15.6 inches',
        'Color': 'Cognac / Deep Navy',
        'Included': 'Briefcase + Cardholder'
      },
      reviews: [],
      qa: []
    }
  ];

  const DEFAULT_SELLERS = [
    {
      id: 'douala-tech-hub',
      initials: 'DT',
      name: 'Douala Tech Hub',
      location: 'Akwa, Douala',
      specialty: 'Electronics',
      rating: 4.9,
      reviewsCount: 1240,
      verified: true,
      momoPhone: '+237 677 42 18 90',
      orangePhone: '+237 699 42 18 90',
      totalRevenue: 14850000,
      availableEscrow: 1920000,
      awaitingEscrow: 1280000,
      totalPayouts: 10462000,
      commissions: 1188000,
      totalOrders: 412,
      pendingOrders: 18,
      completedOrders: 394,
      activeSkus: 68,
      lowStockAlerts: 4
    },
    { id: 'yaounde-elegance', initials: 'YE', name: 'Yaoundé Elegance', location: 'Bastos, Yaoundé', specialty: 'Fashion', rating: 4.8, reviewsCount: 860, verified: true },
    { id: 'kribi-home-living', initials: 'KH', name: 'Kribi Home Living', location: 'Kribi', specialty: 'Home & Kitchen', rating: 4.8, reviewsCount: 530, verified: true },
    { id: 'limbe-naturals', initials: 'LN', name: 'Limbe Naturals', location: 'Limbe', specialty: 'Beauty & Care', rating: 4.9, reviewsCount: 710, verified: true },
    { id: 'akwa-mobile-store', initials: 'AM', name: 'Akwa Mobile Store', location: 'Akwa, Douala', specialty: 'Phones & Tablets', rating: 4.9, reviewsCount: 920, verified: true },
    { id: 'bafoussam-electro', initials: 'BE', name: 'Bafoussam Electro', location: 'Bafoussam', specialty: 'TV & Appliances', rating: 4.9, reviewsCount: 410, verified: true }
  ];

  const DEFAULT_SELLER_APPLICATIONS = [
    { id: 1, businessName: 'Bamenda Agro & Coffee Co.', ownerName: 'Fon Paul Ndi', cityRegion: 'Bamenda, North-West', docs: 'RCCM • NIU • CNI • Store Photos', cni: 'CM-204198221', rccm: 'RC/BDA/2025/A/0198', momo: '+237 674 11 22 33', om: '+237 695 44 55 66', status: 'Under Review' },
    { id: 2, businessName: 'Bonabéri Solar & Power SARL', ownerName: 'Alain Tchoupo', cityRegion: 'Douala, Littoral', docs: 'RCCM • NIU • CNI • Address GPS', cni: 'CM-118273904', rccm: 'RC/DLA/2024/B/2281', momo: '+237 670 88 99 11', om: '+237 691 22 33 44', status: 'Pending Verification' },
    { id: 3, businessName: 'Garoua Textile Traders', ownerName: 'Aminatou Bello', cityRegion: 'Garoua, North', docs: 'CNI • Store Photos • MoMo Payout', cni: 'CM-309812774', rccm: 'RC/GRA/2023/A/0089', momo: '+237 677 55 44 33', om: '+237 699 00 11 22', status: 'Verified' }
  ];

  const DEFAULT_ORDERS = [
    {
      id: '#LB-2026-85188', trackingId: 'LB-TRK-774210', productId: 'probook-14', productTitle: 'ProBook 14 Core i5 Laptop',
      image: '/assets/images/product_details.png', sellerId: 'douala-tech-hub', sellerName: 'Douala Tech Hub',
      customerName: 'Samuel Eto\'o Jr', customerLocation: 'Bastos, Yaoundé', placedDate: '07 Dec 2026', expectedDelivery: '09 Dec 2026',
      amount: 385000, qty: 1, paymentMethod: 'MTN Mobile Money', paymentRef: 'MOMO-CM-992710',
      courierCompany: 'CamPost Express', courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: 'Awaiting Fulfilment', escrowState: 'Escrow Protected (MTN Mobile Money)', trackingStage: 2, belongsToCurrentUser: false
    },
    {
      id: '#LB-2026-84921', trackingId: 'LB-TRK-774088', productId: 'studio-anc-headphones', productTitle: 'Studio ANC Wireless Over-Ear Headphones',
      image: '/assets/images/prod-headphones.jpg', sellerId: 'douala-tech-hub', sellerName: 'Douala Tech Hub',
      customerName: 'Clarisse Ngono', customerLocation: 'Bonapriso, Douala', placedDate: '04 Dec 2026', deliveredDate: '07 Dec 2026', expectedDelivery: '07 Dec 2026',
      amount: 58000, qty: 1, paymentMethod: 'MTN Mobile Money', paymentRef: 'MOMO-CM-991402',
      courierCompany: 'CamPost Express', courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: 'Delivered — Awaiting Confirmation', escrowState: 'Escrow Protected (MTN Mobile Money)', trackingStage: 7, belongsToCurrentUser: true
    },
    {
      id: '#LB-2026-85104', trackingId: 'LB-TRK-774129', productId: 'galaxy-a55', productTitle: 'Galaxy A55 5G 256GB Dual SIM — Navy',
      image: '/assets/images/prod-smartphone.jpg', sellerId: 'akwa-mobile-store', sellerName: 'Akwa Mobile Store',
      customerName: 'Clarisse Ngono', customerLocation: 'Bonapriso, Douala', placedDate: '06 Dec 2026', expectedDelivery: 'Today, 16:00–18:00',
      amount: 215000, qty: 1, paymentMethod: 'Orange Money', paymentRef: 'OM-CM-441920',
      courierCompany: 'CamPost Express', courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: 'Out for Delivery', escrowState: 'Escrow Protected (Orange Money)', trackingStage: 6, belongsToCurrentUser: true
    },
    {
      id: '#LB-2026-84605', trackingId: 'LB-TRK-774102', productId: 'binatone-blender', productTitle: 'Binatone 1500W Stainless Steel Power Blender',
      image: '/assets/images/prod-blender.jpg', sellerId: 'kribi-home-living', sellerName: 'Kribi Home Living',
      customerName: 'Clarisse Ngono', customerLocation: 'Bonapriso, Douala', placedDate: '01 Dec 2026', deliveredDate: '07 Dec 2026', expectedDelivery: '07 Dec 2026',
      amount: 34500, qty: 1, paymentMethod: 'MTN Mobile Money', paymentRef: 'MOMO-CM-989112',
      courierCompany: 'CamPost Express', courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: 'Disputed — Escrow Frozen', escrowState: 'Escrow Hold: 34 500 FCFA frozen until resolved', trackingStage: 7, belongsToCurrentUser: true
    },
    {
      id: '#LB-2026-84710', trackingId: 'LB-TRK-773990', productId: 'galaxy-a55', productTitle: 'Galaxy A55 5G 256GB — Navy',
      image: '/assets/images/prod-smartphone.jpg', sellerId: 'douala-tech-hub', sellerName: 'Douala Tech Hub',
      customerName: 'Brice Kamga', customerLocation: 'Bafoussam', placedDate: '28 Nov 2026', deliveredDate: '01 Dec 2026', expectedDelivery: '01 Dec 2026',
      amount: 215000, qty: 1, paymentMethod: 'Orange Money', paymentRef: 'OM-CM-440100',
      courierCompany: 'CamPost Express', courierAgent: 'Michel D. • +237 655 81 02 19',
      status: 'Completed', escrowState: 'Payment Released to Seller (Orange Money)', trackingStage: 8, belongsToCurrentUser: false
    },
    {
      id: '#LB-2026-83410', trackingId: 'LB-TRK-773412', productId: 'botanical-serum', productTitle: 'Botanical Vitamin C Glow Serum & Cream Set',
      image: '/assets/images/customer_account_dashboard.png', sellerId: 'limbe-naturals', sellerName: 'Limbe Naturals',
      customerName: 'Clarisse Ngono', customerLocation: 'Bonapriso, Douala', placedDate: '24 Nov 2026', deliveredDate: '27 Nov 2026', expectedDelivery: '27 Nov 2026',
      amount: 19000, qty: 1, paymentMethod: 'Visa Card', paymentRef: 'VISA-CM-338120',
      courierCompany: 'CamPost Express', courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: 'Completed', escrowState: 'Payment Released to Seller (Visa)', trackingStage: 8, belongsToCurrentUser: true
    }
  ];

  const DEFAULT_DISPUTES = [
    {
      id: '#DSP-2026-0914',
      orderId: '#LB-2026-84605',
      reason: 'Damaged Product Received',
      notes: 'Received the parcel in Bonapriso, Douala, but the blender glass jar arrived cracked inside the box.',
      amount: 34500,
      paymentMethod: 'MTN MoMo',
      customerName: 'Clarisse Ngono',
      customerMeta: 'Bonapriso, Douala • 14 orders',
      sellerName: 'Kribi Home Living',
      sellerMeta: 'Verified Seller • 4.8 ★',
      courierMeta: 'Courier: CamPost Express (#CP-77412)',
      deliveryNote: 'Signed: 07 Dec 2026, 08:40 • Outer carton dented',
      evidenceImage: '/assets/images/dispute_and_refund_centre.png',
      evidenceFiles: ['package_damage_01.jpg', 'label.jpg'],
      status: 'Under Investigation',
      adminStatus: 'Awaiting Admin Decision',
      adminNotes: 'Transit damage confirmed via courier note and buyer photos.',
      history: '09:15 Buyer opened claim • 09:42 Courier confirmed outer box impact during transit • 10:02 Escrow freeze verified.',
      messages: [
        {
          sender: 'LUNGOBAY Protection Specialist',
          time: '10:02',
          text: 'We have received your photos for Order #LB-2026-84605. Your 34 500 FCFA payment is safely held in escrow.'
        }
      ]
    }
  ];

  const DEFAULT_LEDGER = [
    { ref: 'TXN-98412-LB', type: 'Escrow Hold (#LB-2026-85104)', channel: 'Orange Money', gross: 215000, commission: 17200, status: 'Out for Delivery', tone: 'warning' },
    { ref: 'PAY-44201-LB', type: 'Seller Payout (Douala Tech Hub)', channel: 'MTN Mobile Money', gross: 354200, commission: 30800, status: 'Completed', tone: 'success' },
    { ref: 'RFD-10932-LB', type: 'Buyer Refund (#LB-2026-84102)', channel: 'Visa Card', gross: 42000, commission: 0, status: 'Refunded', tone: 'neutral' },
    { ref: 'TXN-98389-LB', type: 'Failed Checkout Attempt', channel: 'MTN Mobile Money', gross: 75000, commission: 0, status: 'Failed', tone: 'error' }
  ];

  const DEFAULT_PARTNER_PARCELS = [
    { trackingId: 'LB-TRK-774129', orderId: '#LB-2026-85104', seller: 'Akwa Mobile Store', destination: 'Bonapriso, Douala', status: 'Out for Delivery', stage: 6 },
    { trackingId: 'LB-TRK-774195', orderId: '#LB-2026-85188', seller: 'Douala Tech Hub', destination: 'Bastos, Yaoundé', status: 'In Transit', stage: 5 }
  ];

  function getSessionId() {
    try {
      let sid = localStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = 'lb_' + Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
        localStorage.setItem(SESSION_KEY, sid);
      }
      return sid;
    } catch (_) {
      return 'lb_guest_session';
    }
  }

  function createInitialState() {
    return {
      authenticated: false,
      userId: null,
      selectedCity: 'Douala',
      customer: guestCustomer(),
      // New visitors always start with a completely empty basket
      cart: [],
      wishlist: [],
      products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
      sellers: JSON.parse(JSON.stringify(DEFAULT_SELLERS)),
      sellerApplications: JSON.parse(JSON.stringify(DEFAULT_SELLER_APPLICATIONS)),
      orders: JSON.parse(JSON.stringify(DEFAULT_ORDERS)),
      disputes: JSON.parse(JSON.stringify(DEFAULT_DISPUTES)),
      ledger: JSON.parse(JSON.stringify(DEFAULT_LEDGER)),
      partnerParcels: JSON.parse(JSON.stringify(DEFAULT_PARTNER_PARCELS))
    };
  }

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return Object.assign(createInitialState(), parsed);
    } catch (_) {
      return createInitialState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (err) {
        console.error(err);
      }
    });
  }

  async function apiRequest(url, options = {}) {
    const headers = Object.assign(
      { 'x-lungobay-session': getSessionId() },
      options.body ? { 'Content-Type': 'application/json' } : {},
      options.headers || {}
    );
    const res = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers
    });
    let data = {};
    try {
      data = await res.json();
    } catch (_) {}
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.details = data;
      throw err;
    }
    return data;
  }

  function fireSync(url, method, body) {
    apiRequest(url, {
      method,
      body: body ? JSON.stringify(body) : undefined
    }).catch(() => {});
  }

  async function refresh() {
    try {
      const data = await apiRequest('/api/bootstrap', { method: 'GET' });
      if (data.sessionId) {
        try {
          localStorage.setItem(SESSION_KEY, data.sessionId);
        } catch (_) {}
      }
      const isAuthed = Boolean(data.authenticated && data.customer);
      state = Object.assign(createInitialState(), {
        authenticated: isAuthed,
        userId: data.userId || (data.customer ? data.customer.id : null),
        selectedCity: data.selectedCity || 'Douala',
        customer: isAuthed ? data.customer : guestCustomer(),
        cart: Array.isArray(data.cart) ? data.cart : [],
        wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
        products: Array.isArray(data.products) && data.products.length ? data.products : state.products,
        sellers: Array.isArray(data.sellers) && data.sellers.length ? data.sellers : state.sellers,
        sellerApplications: Array.isArray(data.sellerApplications) ? data.sellerApplications : state.sellerApplications,
        orders: Array.isArray(data.orders) ? data.orders : state.orders,
        disputes: Array.isArray(data.disputes) ? data.disputes : state.disputes,
        ledger: Array.isArray(data.ledger) ? data.ledger : state.ledger,
        partnerParcels: Array.isArray(data.partnerParcels) ? data.partnerParcels : state.partnerParcels
      });
      saveState();
      return state;
    } catch (_) {
      return state;
    }
  }

  function isAuthenticated() {
    return Boolean(state.authenticated && state.userId);
  }

  async function register(payload) {
    const data = await apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'register', ...payload })
    });
    if (data.user) {
      state.authenticated = true;
      state.userId = data.user.id;
      state.customer = data.user;
      state.selectedCity = data.user.city || state.selectedCity;
      saveState();
    }
    await refresh();
    return data;
  }

  async function login(payload) {
    const data = await apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'login', ...payload })
    });
    if (data.user) {
      state.authenticated = true;
      state.userId = data.user.id;
      state.customer = data.user;
      state.selectedCity = data.user.city || state.selectedCity;
      saveState();
    }
    await refresh();
    return data;
  }

  async function forgotPassword(email) {
    return apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'forgot_password', email })
    });
  }

  async function resetPassword(payload) {
    const data = await apiRequest('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'reset_password', ...payload })
    });
    if (data.user) {
      state.authenticated = true;
      state.userId = data.user.id;
      state.customer = data.user;
      state.selectedCity = data.user.city || state.selectedCity;
      saveState();
    }
    await refresh();
    return data;
  }

  async function logout() {
    try {
      await apiRequest('/api/auth', {
        method: 'POST',
        body: JSON.stringify({ action: 'logout' })
      });
    } catch (_) {}
    state.authenticated = false;
    state.userId = null;
    state.customer = guestCustomer();
    state.cart = [];
    saveState();
    await refresh();
  }

  const ready = refresh();

  function formatFCFA(amount) {
    const n = Math.round(Number(amount) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
  }

  function formatNumberSpace(amount) {
    const n = Math.round(Number(amount) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function getProduct(id) {
    return state.products.find((p) => p.id === id) || state.products[0];
  }

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartDetailed() {
    return state.cart
      .map((item) => {
        const product = getProduct(item.productId);
        return product ? { ...item, product, lineTotal: product.price * item.qty } : null;
      })
      .filter(Boolean);
  }

  function addToCart(productId, qty = 1) {
    const existing = state.cart.find((c) => c.productId === productId);
    if (existing) existing.qty += qty;
    else state.cart.push({ productId, qty });
    saveState();
    fireSync('/api/cart', 'POST', { action: 'add', productId, qty });
    return getCartCount();
  }

  function updateCartQty(productId, qty) {
    if (qty <= 0) {
      state.cart = state.cart.filter((c) => c.productId !== productId);
    } else {
      const item = state.cart.find((c) => c.productId === productId);
      if (item) item.qty = qty;
    }
    saveState();
    fireSync('/api/cart', 'POST', { action: 'update_qty', productId, qty });
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((c) => c.productId !== productId);
    saveState();
    fireSync('/api/cart', 'POST', { action: 'remove', productId });
  }

  function clearCart() {
    state.cart = [];
    saveState();
    fireSync('/api/cart', 'POST', { action: 'clear' });
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    const added = idx === -1;
    if (added) state.wishlist.push(productId);
    else state.wishlist.splice(idx, 1);
    saveState();
    fireSync('/api/cart', 'POST', { action: 'toggle_wishlist', productId });
    return added;
  }

  function setCity(cityName) {
    state.selectedCity = cityName;
    saveState();
    fireSync('/api/cart', 'POST', { action: 'set_city', city: cityName });
  }

  function addAddress(addr) {
    const newAddr = {
      id: 'addr-' + Date.now(),
      label: addr.label || `${addr.city} Address`,
      recipient: addr.recipient || state.customer.name,
      phone: addr.phone || state.customer.phone,
      line: addr.line,
      city: addr.city || state.selectedCity,
      isDefault: true
    };
    state.customer.savedAddresses.forEach((a) => (a.isDefault = false));
    state.customer.savedAddresses.unshift(newAddr);
    state.customer.address = newAddr.line;
    state.customer.phone = newAddr.phone;
    state.selectedCity = newAddr.city;
    saveState();
    fireSync('/api/cart', 'POST', { action: 'add_address', address: newAddr });
    return newAddr;
  }

  function setDefaultAddress(addrId) {
    const target = state.customer.savedAddresses.find((a) => a.id === addrId);
    if (!target) return;
    state.customer.savedAddresses.forEach((a) => (a.isDefault = a.id === addrId));
    state.customer.address = target.line;
    state.customer.phone = target.phone;
    state.selectedCity = target.city;
    saveState();
    fireSync('/api/cart', 'POST', { action: 'set_default_address', addrId });
  }

  function updateProfile({ name, phone, email }) {
    if (name) {
      state.customer.name = name.trim();
      const parts = state.customer.name.split(/\s+/);
      state.customer.shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : state.customer.name;
      state.customer.initials = parts.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase();
    }
    if (phone) state.customer.phone = phone.trim();
    if (email) state.customer.email = email.trim();
    saveState();
    fireSync('/api/cart', 'POST', { action: 'update_profile', name, phone, email });
  }

  function placeOrder({ items, shippingMethod, shippingFee, paymentMethod, paymentAccount, addressLine, transId, externalId, fapshiStatus, fapshiMode, clearCart: shouldClear = true }) {
    const orderNum = '#LB-2026-' + String(Math.floor(85209 + Math.random() * 700));
    const trackingId = 'LB-TRK-' + String(Math.floor(774300 + Math.random() * 600));
    const prefix = paymentMethod.includes('MTN') ? 'MOMO-CM-' : paymentMethod.includes('Orange') ? 'OM-CM-' : 'CARD-CM-';
    const paymentRef = transId || prefix + String(Math.floor(992841 + Math.random() * 5000));
    const subtotal = items.reduce((s, it) => s + it.product.price * it.qty, 0);
    const total = subtotal + (shippingFee || 0);
    const primary = items[0].product;
    const totalQty = items.reduce((s, it) => s + it.qty, 0);
    const titleSummary = items.length > 1 ? `${primary.shortTitle} (+${items.length - 1} more)` : primary.title;

    const newOrder = {
      id: orderNum,
      trackingId,
      externalId: externalId || orderNum,
      productId: primary.id,
      productTitle: titleSummary,
      image: primary.image,
      sellerId: primary.sellerId,
      sellerName: primary.sellerName,
      customerName: state.customer.name,
      customerLocation: state.selectedCity + ', Cameroon',
      placedDate: '08 Dec 2026',
      expectedDelivery: '10 Dec 2026 (' + (shippingMethod.includes('Pickup') ? 'Akwa Hub Pickup' : state.selectedCity + ' Express') + ')',
      amount: total,
      qty: totalQty,
      paymentMethod,
      paymentAccount,
      paymentRef,
      fapshiStatus: fapshiStatus || 'PENDING',
      fapshiMode: fapshiMode || 'production',
      courierCompany: 'CamPost Express',
      courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: fapshiStatus === 'SUCCESSFUL' ? 'Payment Secured — Awaiting Fulfilment' : `Awaiting MoMo Prompt (${fapshiStatus || 'PENDING'})`,
      escrowState: `Escrow Protected (${paymentMethod})`,
      trackingStage: fapshiStatus === 'SUCCESSFUL' ? 2 : 1,
      belongsToCurrentUser: true,
      shippingAddress: addressLine || state.customer.address
    };

    state.orders.unshift(newOrder);
    state.partnerParcels.unshift({
      trackingId,
      orderId: orderNum,
      seller: primary.sellerName,
      destination: state.selectedCity + ', Cameroon',
      status: 'Awaiting Pickup',
      stage: newOrder.trackingStage
    });
    const commission = Math.round(total * 0.08);
    state.ledger.unshift({
      ref: 'TXN-' + Math.floor(98500 + Math.random() * 400) + '-LB',
      transId: paymentRef,
      type: `Escrow Hold (${orderNum})`,
      channel: paymentMethod,
      gross: total,
      commission,
      status: fapshiStatus === 'SUCCESSFUL' ? 'Escrow Locked' : (fapshiStatus || 'PENDING'),
      tone: 'warning'
    });
    const seller = state.sellers.find((s) => s.id === primary.sellerId);
    if (seller && typeof seller.awaitingEscrow === 'number') {
      seller.awaitingEscrow += total;
      seller.totalOrders = (seller.totalOrders || 0) + 1;
      seller.pendingOrders = (seller.pendingOrders || 0) + 1;
    }
    if (shouldClear) state.cart = [];
    state.customer.notifications.unshift({
      id: 'n-' + Date.now(),
      title: `Order ${orderNum} Initiated (${paymentRef})`,
      text: `${formatFCFA(total)} protected via ${paymentMethod}. Tracking ID: ${trackingId}.`,
      time: 'Just now',
      unread: true
    });
    saveState();
    return newOrder;
  }

  async function placeOrderAsync(orderPayload) {
    const {
      items,
      shippingMethod,
      shippingFee,
      paymentMethod,
      paymentAccount,
      addressLine,
      transId,
      externalId,
      fapshiStatus,
      fapshiMode,
      clearCart: shouldClear = true
    } = orderPayload;

    const orderNum = '#LB-2026-' + String(Math.floor(85209 + Math.random() * 700));
    const resp = await apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        orderId: orderNum,
        items: items.map((it) => ({ productId: it.product.id, qty: it.qty })),
        city: state.selectedCity,
        shippingMethod,
        shippingFee,
        paymentMethod,
        paymentAccount,
        addressLine,
        transId,
        externalId: externalId || orderNum,
        fapshiStatus: fapshiStatus || 'PENDING',
        fapshiMode: fapshiMode || 'production',
        clearCart: shouldClear
      })
    });

    if (resp.order) {
      state.orders.unshift(resp.order);
      if (shouldClear) state.cart = [];
      saveState();
      await refresh();
      return resp.order;
    }
    throw new Error('Failed to create order');
  }

  function confirmDelivery(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status === 'Completed') return null;

    order.status = 'Completed';
    order.deliveredDate = order.deliveredDate || '08 Dec 2026';
    order.escrowState = `Payment Released to Seller (${order.paymentMethod})`;
    order.trackingStage = 8;

    const commission = Math.round(order.amount * 0.08);
    const netPayout = order.amount - commission;
    const seller = state.sellers.find((s) => s.id === order.sellerId) || state.sellers[0];
    if (seller && typeof seller.availableEscrow === 'number') {
      seller.availableEscrow += netPayout;
      seller.awaitingEscrow = Math.max(0, (seller.awaitingEscrow || 0) - order.amount);
      seller.commissions = (seller.commissions || 0) + commission;
      seller.totalRevenue = (seller.totalRevenue || 0) + order.amount;
      seller.completedOrders = (seller.completedOrders || 0) + 1;
      seller.pendingOrders = Math.max(0, (seller.pendingOrders || 0) - 1);
    }

    state.ledger.unshift({
      ref: 'PAY-' + Math.floor(44300 + Math.random() * 500) + '-LB',
      type: `Escrow Release (${order.sellerName})`,
      channel: order.paymentMethod,
      gross: netPayout,
      commission,
      status: 'Completed',
      tone: 'success'
    });

    saveState();
    fireSync('/api/orders', 'PATCH', { action: 'confirm_delivery', orderId });
    return order;
  }

  function advanceOrderTracking(orderOrTrackingId, targetStage, statusText) {
    const order = state.orders.find((o) => o.id === orderOrTrackingId || o.trackingId === orderOrTrackingId);
    if (order) {
      order.trackingStage = targetStage;
      order.status = statusText;
      if (targetStage >= 7 && !order.deliveredDate) order.deliveredDate = '08 Dec 2026';
    }
    const parcel = state.partnerParcels.find((p) => p.trackingId === orderOrTrackingId || p.orderId === orderOrTrackingId);
    if (parcel) {
      parcel.stage = targetStage;
      parcel.status = statusText === 'Delivered — Awaiting Confirmation' ? 'Delivered' : statusText;
    }
    saveState();
    fireSync('/api/orders', 'PATCH', { action: 'advance_tracking', trackingIdOrOrderId: orderOrTrackingId, targetStage, statusText });
    return order;
  }

  function submitDispute({ orderId, reason, notes, files }) {
    const order = state.orders.find((o) => o.id === orderId) || state.orders[0];
    const amount = order ? order.amount : 34500;
    const caseId = '#DSP-2026-' + String(Math.floor(920 + Math.random() * 800));
    if (order) {
      order.status = 'Disputed — Escrow Frozen';
      order.escrowState = `Escrow Hold: ${formatFCFA(amount)} frozen until resolved`;
    }
    const newCase = {
      id: caseId,
      orderId: order ? order.id : orderId,
      reason,
      notes,
      amount,
      paymentMethod: order ? order.paymentMethod : 'MTN MoMo',
      customerName: state.customer.name,
      customerMeta: `${state.selectedCity} • ${state.orders.filter((o) => o.belongsToCurrentUser).length} orders`,
      sellerName: order ? order.sellerName : 'Verified Seller',
      sellerMeta: 'Verified Seller • 4.8 ★',
      courierMeta: 'Courier: CamPost Express (#CP-77412)',
      deliveryNote: 'Dispute logged • Parcel inspection requested',
      evidenceImage: order ? order.image : '/assets/images/dispute_and_refund_centre.png',
      evidenceFiles: files && files.length ? files : ['evidence_photo_01.jpg'],
      status: 'Under Investigation',
      adminStatus: 'Awaiting Admin Decision',
      adminNotes: 'New buyer protection claim opened; awaiting courier & seller statement.',
      history: 'Just now: Buyer opened claim • Escrow freeze verified.',
      messages: [
        {
          sender: 'LUNGOBAY Protection Specialist',
          time: 'Just now',
          text: `We have received your dispute for Order ${order ? order.id : orderId}. ${formatFCFA(amount)} remains safely locked in escrow.`
        }
      ]
    };
    state.disputes.unshift(newCase);
    saveState();
    fireSync('/api/disputes', 'POST', { orderId, reason, notes, files });
    return newCase;
  }

  function addDisputeMessage(caseId, sender, text) {
    const d = state.disputes.find((x) => x.id === caseId) || state.disputes[0];
    if (!d || !text.trim()) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    d.messages.push({ sender, time: `${hh}:${mm}`, text: text.trim() });
    saveState();
    fireSync('/api/disputes', 'PATCH', { action: 'message', caseId: d.id, sender, text: text.trim() });
  }

  function resolveDispute(caseId, outcome, adminNotes) {
    const d = state.disputes.find((x) => x.id === caseId) || state.disputes[0];
    if (!d) return null;
    d.adminStatus = outcome;
    d.status = outcome;
    if (adminNotes) d.adminNotes = adminNotes;

    const order = state.orders.find((o) => o.id === d.orderId);
    if (outcome.includes('Refund')) {
      if (order) {
        order.status = 'Refunded';
        order.escrowState = `${outcome} (${formatFCFA(d.amount)})`;
      }
      state.ledger.unshift({
        ref: 'RFD-' + Math.floor(11000 + Math.random() * 800) + '-LB',
        type: `Buyer Refund (${d.orderId})`,
        channel: d.paymentMethod,
        gross: outcome.includes('Partial') ? Math.round(d.amount * 0.5) : d.amount,
        commission: 0,
        status: 'Refunded',
        tone: 'neutral'
      });
    } else if (outcome.includes('Payout')) {
      if (order) {
        order.status = 'Completed';
        order.escrowState = 'Seller Payout Released via Dispute Resolution';
      }
      const commission = Math.round(d.amount * 0.08);
      state.ledger.unshift({
        ref: 'PAY-' + Math.floor(44500 + Math.random() * 400) + '-LB',
        type: `Dispute Payout (${d.sellerName})`,
        channel: d.paymentMethod,
        gross: d.amount - commission,
        commission,
        status: 'Completed',
        tone: 'success'
      });
    }
    saveState();
    fireSync('/api/disputes', 'PATCH', { action: 'resolve', caseId: d.id, outcome, notes: adminNotes });
    return d;
  }

  function submitSellerApplication(appData) {
    const newApp = {
      id: Date.now(),
      businessName: appData.businessName,
      ownerName: appData.ownerName || 'Store Owner',
      cityRegion: appData.cityRegion,
      docs: 'RCCM • NIU • CNI • Payout Verified',
      cni: appData.cni,
      rccm: appData.rccm,
      momo: appData.momo,
      om: appData.om,
      status: 'Under Review'
    };
    state.sellerApplications.unshift(newApp);
    saveState();
    fireSync('/api/sellers', 'POST', appData);
    return newApp;
  }

  async function submitSellerApplicationAsync(appData) {
    const resp = await apiRequest('/api/sellers', {
      method: 'POST',
      body: JSON.stringify(appData)
    });
    if (resp.application) {
      state.sellerApplications.unshift(resp.application);
      saveState();
      await refresh();
      return resp.application;
    }
    throw new Error('Could not submit business application');
  }

  async function getMySellerApplications() {
    try {
      return await apiRequest('/api/sellers?mine=1', { method: 'GET' });
    } catch (_) {
      return { authenticated: isAuthenticated(), myApplications: [], myShop: null };
    }
  }

  async function saveShopAsync(shopData) {
    const resp = await apiRequest('/api/sellers', {
      method: 'POST',
      body: JSON.stringify({ action: 'save_shop', ...(shopData || {}) })
    });
    if (resp && resp.shop) {
      const idx = state.sellers.findIndex((s) => s.id === resp.shop.id);
      if (idx >= 0) {
        state.sellers[idx] = { ...state.sellers[idx], ...resp.shop };
      } else {
        state.sellers.unshift(resp.shop);
      }
      saveState();
      await refresh();
      return resp.shop;
    }
    throw new Error('Could not save shop configuration');
  }

  async function getShopBySlug(slug) {
    return apiRequest('/api/sellers?slug=' + encodeURIComponent(String(slug || '').trim()), { method: 'GET' });
  }

  function updateSellerApplicationStatus(appId, status) {
    const app = state.sellerApplications.find((a) => String(a.id) === String(appId));
    if (!app) return null;
    app.status = status;
    if (status === 'Verified') {
      const exists = state.sellers.some((s) => s.name.toLowerCase() === app.businessName.toLowerCase());
      if (!exists) {
        const initials = app.businessName.split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
        state.sellers.push({
          id: 'seller-' + app.id,
          initials: initials || 'LB',
          name: app.businessName,
          location: app.cityRegion,
          specialty: 'Verified Merchant',
          rating: 5.0,
          reviewsCount: 1,
          verified: true
        });
      }
    }
    saveState();
    fireSync('/api/sellers', 'PATCH', { appId, status });
    return app;
  }

  function publishProduct({ title, price, category, stockCount, condition, sellerId }) {
    const seller = state.sellers.find((s) => s.id === (sellerId || 'douala-tech-hub')) || state.sellers[0];
    const cleanPrice = Number(String(price).replace(/[^\d]/g, '')) || 45000;
    const catMap = {
      'Computers & Laptops': { category: 'Computers', filterGroup: 'Computers & Laptops', image: '/assets/images/product_details.png' },
      'Phones & Tablets': { category: 'Phones & Tablets', filterGroup: 'Phones & Wearables', image: '/assets/images/prod-smartphone.jpg' },
      'Electronics & Audio': { category: 'Electronics', filterGroup: 'TV & Home Audio', image: '/assets/images/prod-headphones.jpg' },
      'Home & Lifestyle': { category: 'Home & Furniture', filterGroup: 'Home & Lifestyle', image: '/assets/images/prod-home-lamp.jpg' }
    };
    const mapped = catMap[category] || catMap['Computers & Laptops'];
    const newProd = {
      id: 'sku-' + Date.now(),
      title: title.trim(),
      shortTitle: title.trim(),
      category: mapped.category,
      filterGroup: mapped.filterGroup,
      brand: 'Douala Tech Hub',
      price: cleanPrice,
      originalPrice: Math.round(cleanPrice * 1.15),
      discountPct: 13,
      rating: 5.0,
      reviewsCount: 1,
      sellerId: seller.id,
      sellerName: seller.name,
      sellerLocation: 'Douala (Littoral)',
      sellerAddress: seller.location + ' • Verified Seller',
      condition: condition || 'Brand New',
      inStock: true,
      stockCount: Number(stockCount) || 12,
      freeDelivery: true,
      deliveryFee: 0,
      sameDayEligible: true,
      isFlashDeal: false,
      isBestSeller: true,
      popularity: 90,
      createdAt: new Date().toISOString().slice(0, 10),
      image: mapped.image,
      gallery: [mapped.image],
      description: 'Published directly from LUNGOBAY Seller Central with nationwide escrow protection and CamPost Express fulfilment.',
      specs: {
        'Seller': seller.name,
        'Condition': condition || 'Brand New',
        'Stock Available': `${stockCount || 12} units`,
        'Fulfilment': 'LUNGOBAY Express'
      },
      reviews: [],
      qa: []
    };
    state.products.unshift(newProd);
    if (typeof seller.activeSkus === 'number') seller.activeSkus += 1;
    saveState();
    fireSync('/api/products', 'POST', { action: 'publish', title, price: cleanPrice, category, stockCount, condition, sellerId: seller.id });
    return newProd;
  }

  async function publishProductAsync(prodData) {
    const resp = await apiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify({ action: 'publish', ...(prodData || {}) })
    });
    if (resp && resp.product) {
      state.products.unshift(resp.product);
      saveState();
      await refresh();
      return resp.product;
    }
    throw new Error('Could not publish product');
  }

  async function deleteProductAsync(productId) {
    const resp = await apiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', productId })
    });
    state.products = state.products.filter((p) => String(p.id) !== String(productId));
    saveState();
    await refresh();
    return resp;
  }

  function requestSellerPayout(sellerId, channel, skipServer = false) {
    const seller = state.sellers.find((s) => s.id === (sellerId || 'douala-tech-hub'));
    if (!seller || !seller.availableEscrow) return 0;
    const amount = seller.availableEscrow;
    seller.availableEscrow = 0;
    seller.totalPayouts = (seller.totalPayouts || 0) + amount;
    state.ledger.unshift({
      ref: 'PAY-' + Math.floor(44600 + Math.random() * 400) + '-LB',
      type: `Seller Payout (${seller.name})`,
      channel: channel || 'MTN Mobile Money',
      gross: amount,
      commission: 0,
      status: 'Completed',
      tone: 'success'
    });
    saveState();
    if (!skipServer) {
      fireSync('/api/fapshi/payout', 'POST', { sellerId: seller.id, amount, medium: channel });
    }
    return amount;
  }

  function addProductReview(productId, author, rating, text) {
    const p = getProduct(productId);
    if (!p || !text.trim()) return;
    const resolvedAuthor = author || state.customer.name + ' • ' + state.selectedCity;
    p.reviews.unshift({
      author: resolvedAuthor,
      rating: Number(rating) || 5.0,
      text: text.trim(),
      date: '08 Dec 2026'
    });
    p.reviewsCount += 1;
    saveState();
    fireSync('/api/products', 'POST', { action: 'review', productId: p.id, author: resolvedAuthor, rating, text: text.trim() });
  }

  function addProductQuestion(productId, question) {
    const p = getProduct(productId);
    if (!p || !question.trim()) return;
    p.qa.unshift({
      q: question.trim(),
      a: `Pending response from ${p.sellerName} (usually replies within 2 hours).`
    });
    saveState();
    fireSync('/api/products', 'POST', { action: 'question', productId: p.id, question: question.trim() });
  }

  function markNotificationsRead() {
    state.customer.notifications.forEach((n) => (n.unread = false));
    saveState();
    fireSync('/api/cart', 'POST', { action: 'mark_notifications_read' });
  }

  function resetDemoData() {
    state = createInitialState();
    saveState();
    fireSync('/api/bootstrap', 'POST', { action: 'reset_session' });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.LungobayStore = {
    CITIES,
    CATEGORIES,
    ready,
    refresh,
    apiRequest,
    getSessionId,
    isAuthenticated,
    register,
    login,
    forgotPassword,
    resetPassword,
    logout,
    getState: () => state,
    subscribe,
    formatFCFA,
    formatNumberSpace,
    getProduct,
    getCartCount,
    getCartDetailed,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    setCity,
    addAddress,
    setDefaultAddress,
    updateProfile,
    placeOrder,
    placeOrderAsync,
    confirmDelivery,
    advanceOrderTracking,
    submitDispute,
    addDisputeMessage,
    resolveDispute,
    submitSellerApplication,
    submitSellerApplicationAsync,
    getMySellerApplications,
    saveShopAsync,
    getShopBySlug,
    updateSellerApplicationStatus,
    publishProduct,
    publishProductAsync,
    deleteProductAsync,
    requestSellerPayout,
    addProductReview,
    addProductQuestion,
    markNotificationsRead,
    resetDemoData
  };
})();
