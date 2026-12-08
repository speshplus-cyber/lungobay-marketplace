/**
 * Canonical seed dataset for LUNGOBAY Cameroon marketplace.
 * NOTE: New visitor sessions ALWAYS start with an empty basket (cart: []).
 */

export const DEFAULT_CUSTOMER_TEMPLATE = {
  name: 'Clarisse Ngono',
  shortName: 'Clarisse N.',
  initials: 'CN',
  phone: '+237 677 42 18 90',
  email: 'clarisse.ngono@lungobay.cm',
  address: 'Rue des Cocotiers, Bonapriso, Douala, Littoral Region, Cameroon',
  savedAddresses: [
    {
      id: 'addr-1',
      label: 'Home — Bonapriso, Douala',
      recipient: 'Clarisse Ngono',
      phone: '+237 677 42 18 90',
      line: 'Rue des Cocotiers, Bonapriso, Douala, Littoral Region, Cameroon',
      city: 'Douala',
      isDefault: true
    },
    {
      id: 'addr-2',
      label: 'Office — Bastos, Yaoundé',
      recipient: 'Clarisse Ngono',
      phone: '+237 677 42 18 90',
      line: 'Avenue Jean-Paul II, Bastos, Yaoundé, Centre Region, Cameroon',
      city: 'Yaoundé',
      isDefault: false
    }
  ],
  notifications: [
    {
      id: 'n1',
      title: 'Parcel Out for Delivery',
      text: 'Order #LB-2026-85104 is with CamPost Express courier Rodrigue N.',
      time: 'Today, 11:30',
      unread: true
    },
    {
      id: 'n2',
      title: 'Confirm Delivery to Release Escrow',
      text: 'Order #LB-2026-84921 was delivered. Please inspect and confirm.',
      time: 'Yesterday',
      unread: true
    },
    {
      id: 'n3',
      title: 'Dispute #DSP-2026-0914 Frozen in Escrow',
      text: '34 500 FCFA remains safeguarded while our team reviews evidence.',
      time: '07 Dec 2026',
      unread: false
    }
  ]
};

export function createInitialSessionState() {
  return {
    selectedCity: 'Douala',
    cart: [],
    wishlist: [],
    customer: JSON.parse(JSON.stringify(DEFAULT_CUSTOMER_TEMPLATE))
  };
}

export const DEFAULT_PRODUCTS = [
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
    description:
      'Engineered for Cameroonian professionals and students. Features an aluminum chassis, 14-inch Full HD anti-glare display, 11-hour battery life, and official 12-month seller warranty.',
    specs: {
      Processor: 'Intel Core i5 (13th Gen)',
      'Memory / Storage': '16 GB RAM • 512 GB SSD',
      Display: '14.0" FHD IPS Anti-Glare',
      Condition: 'Brand New (Sealed Box)'
    },
    reviews: [
      {
        author: 'Patrick T. • Yaoundé',
        rating: 5.0,
        text: 'Arrived sealed in Yaoundé within 24 hours. Paid with MTN Mobile Money and confirmed delivery right at the doorstep.',
        date: '05 Dec 2026'
      },
      {
        author: 'Mireille K. • Douala',
        rating: 5.0,
        text: 'Fast boot time and solid battery life for office work. Douala Tech Hub included the official warranty card.',
        date: '02 Dec 2026'
      }
    ],
    qa: [
      {
        q: 'Does it come with an AZERTY or QWERTY keyboard?',
        a: 'Both French AZERTY and English QWERTY layouts are available in stock — select your preference at checkout.'
      },
      {
        q: 'Can I inspect the parcel before confirming escrow release?',
        a: 'Yes, you confirm delivery in your LUNGOBAY account after receiving and checking the sealed package.'
      }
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
    description:
      'Crisp 4K UHD HDR10+ panel with built-in Google TV, voice remote, Wi-Fi dual-band, and voltage surge protection tailored for Cameroonian homes.',
    specs: {
      Resolution: '3840 × 2160 (4K UHD)',
      'Smart OS': 'Google TV + Chromecast',
      Audio: 'Dolby Atmos 20W',
      Warranty: '24 Months Official'
    },
    reviews: [
      {
        author: 'Jean-Paul M. • Douala',
        rating: 5.0,
        text: 'Picture clarity is outstanding and CamPost Express delivered safely in a reinforced crate.',
        date: '01 Dec 2026'
      }
    ],
    qa: [
      {
        q: 'Does it include a wall mount bracket?',
        a: 'Yes, a heavy-duty tilt wall mount and tabletop stand are both included in the box.'
      }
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
    description:
      '1.43-inch AMOLED always-on display, 14-day battery, Bluetooth calling, SpO2 & heart-rate tracking, and 5ATM water resistance.',
    specs: {
      Display: '1.43" AMOLED 60Hz',
      Battery: 'Up to 14 Days',
      'Water Resistance': '5ATM Waterproof',
      Compatibility: 'Android & iOS'
    },
    reviews: [
      {
        author: 'Nadine F. • Yaoundé',
        rating: 4.8,
        text: 'Battery really lasts nearly two weeks. Received same afternoon in Bastos.',
        date: '04 Dec 2026'
      }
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
    description:
      'Heavy-duty 1500W copper motor blender with 2L thermal-shock glass pitcher and stainless steel 6-blade ice crusher.',
    specs: {
      'Motor Power': '1500W Pure Copper',
      Capacity: '2.0L Glass Pitcher',
      Speeds: 'Variable + Pulse',
      Warranty: '12 Months'
    },
    reviews: [
      {
        author: 'Hélène B. • Douala',
        rating: 4.7,
        text: 'Crushes ginger and spices effortlessly for local dishes.',
        date: '29 Nov 2026'
      }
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
    description:
      'Lightweight knit mesh upper with responsive EVA cushioning sole built for all-day walking and sport.',
    specs: {
      Upper: 'Breathable Flyknit Mesh',
      Sole: 'Dual-Density EVA Grip',
      Sizes: 'EU 39 – 45',
      Condition: 'Brand New'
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
    description:
      'Cold-pressed Cameroonian botanicals enriched with 15% Vitamin C and shea moisture complex for radiant daily skincare.',
    specs: {
      Volume: '30ml Serum + 50ml Cream',
      'Key Actives': '15% Vitamin C, Shea, Aloe',
      Origin: 'Formulated in Limbe, CM',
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
    description:
      'Hybrid Active Noise Cancellation (-38dB), 45-hour USB-C battery, multipoint Bluetooth 5.3, and plush memory-foam earcups.',
    specs: {
      'Noise Cancellation': 'Hybrid ANC (-38dB)',
      'Battery Life': '45 Hours Playback',
      Connectivity: 'Bluetooth 5.3 + AUX',
      Charging: 'USB-C Fast Charge'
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
    description:
      '6.6" Super AMOLED 120Hz display, 50MP OIS triple camera, metal frame with IP67 water resistance, and official Cameroon network warranty.',
    specs: {
      'Storage / RAM': '256 GB • 8 GB RAM',
      Display: '6.6" Super AMOLED 120Hz',
      Camera: '50MP OIS + 12MP + 5MP',
      SIM: 'Dual Nano-SIM 5G'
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
    description:
      'Grade-A certified refurbished business ultrabook tested on 28 hardware checkpoints with 6-month LUNGOBAY seller warranty.',
    specs: {
      Processor: 'Intel Core i7-1165G7',
      'Memory / Storage': '16 GB RAM • 512 GB NVMe',
      Condition: 'Certified Refurbished (Grade A)',
      Warranty: '6 Months Seller Warranty'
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
    description:
      'Medium-dark roast washed Arabica harvested from 1,800m volcanic slopes in North-West Cameroon, vacuum-sealed for peak aroma.',
    specs: {
      Weight: '1,000g Whole Bean / Ground',
      Origin: 'North-West Highlands, CM',
      'Roast Profile': 'Medium-Dark Balanced',
      Packaging: 'One-Way Valve Bag'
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
    description:
      'Warm ambient lighting pair with brushed brass stems, woven linen shades, and energy-saving E27 warm LED bulbs included.',
    specs: {
      Set: '2 Lamps + 2 LED Bulbs',
      Height: '46 cm',
      Voltage: '220V–240V (Cameroon)',
      Material: 'Brushed Brass & Linen'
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
    description:
      'Full-grain leather laptop briefcase fits up to 15.6" laptops with padded divider, reinforced brass hardware, and matching cardholder.',
    specs: {
      Material: 'Full-Grain Pebble Leather',
      'Laptop Fit': 'Up to 15.6 inches',
      Color: 'Cognac / Deep Navy',
      Included: 'Briefcase + Cardholder'
    },
    reviews: [],
    qa: []
  }
];

export const DEFAULT_SELLERS = [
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
  {
    id: 'yaounde-elegance',
    initials: 'YE',
    name: 'Yaoundé Elegance',
    location: 'Bastos, Yaoundé',
    specialty: 'Fashion',
    rating: 4.8,
    reviewsCount: 860,
    verified: true,
    momoPhone: '+237 675 31 08 44'
  },
  {
    id: 'kribi-home-living',
    initials: 'KH',
    name: 'Kribi Home Living',
    location: 'Kribi',
    specialty: 'Home & Kitchen',
    rating: 4.8,
    reviewsCount: 530,
    verified: true,
    momoPhone: '+237 676 19 88 21'
  },
  {
    id: 'limbe-naturals',
    initials: 'LN',
    name: 'Limbe Naturals',
    location: 'Limbe',
    specialty: 'Beauty & Care',
    rating: 4.9,
    reviewsCount: 710,
    verified: true,
    momoPhone: '+237 678 55 12 09'
  },
  {
    id: 'akwa-mobile-store',
    initials: 'AM',
    name: 'Akwa Mobile Store',
    location: 'Akwa, Douala',
    specialty: 'Phones & Tablets',
    rating: 4.9,
    reviewsCount: 920,
    verified: true,
    momoPhone: '+237 671 20 94 30'
  },
  {
    id: 'bafoussam-electro',
    initials: 'BE',
    name: 'Bafoussam Electro',
    location: 'Bafoussam',
    specialty: 'TV & Appliances',
    rating: 4.9,
    reviewsCount: 410,
    verified: true,
    momoPhone: '+237 672 44 61 15'
  }
];

export const DEFAULT_SELLER_APPLICATIONS = [
  {
    id: 1,
    businessName: 'Bamenda Agro & Coffee Co.',
    ownerName: 'Fon Paul Ndi',
    cityRegion: 'Bamenda, North-West',
    docs: 'RCCM • NIU • CNI • Store Photos',
    cni: 'CM-204198221',
    rccm: 'RC/BDA/2025/A/0198',
    momo: '+237 674 11 22 33',
    om: '+237 695 44 55 66',
    status: 'Under Review'
  },
  {
    id: 2,
    businessName: 'Bonabéri Solar & Power SARL',
    ownerName: 'Alain Tchoupo',
    cityRegion: 'Douala, Littoral',
    docs: 'RCCM • NIU • CNI • Address GPS',
    cni: 'CM-118273904',
    rccm: 'RC/DLA/2024/B/2281',
    momo: '+237 670 88 99 11',
    om: '+237 691 22 33 44',
    status: 'Pending Verification'
  },
  {
    id: 3,
    businessName: 'Garoua Textile Traders',
    ownerName: 'Aminatou Bello',
    cityRegion: 'Garoua, North',
    docs: 'CNI • Store Photos • MoMo Payout',
    cni: 'CM-309812774',
    rccm: 'RC/GRA/2023/A/0089',
    momo: '+237 677 55 44 33',
    om: '+237 699 00 11 22',
    status: 'Verified'
  }
];

export const DEFAULT_ORDERS = [
  {
    id: '#LB-2026-85188',
    trackingId: 'LB-TRK-774210',
    productId: 'probook-14',
    productTitle: 'ProBook 14 Core i5 Laptop',
    image: '/assets/images/product_details.png',
    sellerId: 'douala-tech-hub',
    sellerName: 'Douala Tech Hub',
    customerName: "Samuel Eto'o Jr",
    customerLocation: 'Bastos, Yaoundé',
    placedDate: '07 Dec 2026',
    expectedDelivery: '09 Dec 2026',
    amount: 385000,
    qty: 1,
    paymentMethod: 'MTN Mobile Money',
    paymentRef: 'MOMO-CM-992710',
    courierCompany: 'CamPost Express',
    courierAgent: 'Rodrigue N. • +237 655 19 44 02',
    status: 'Awaiting Fulfilment',
    escrowState: 'Escrow Protected (MTN Mobile Money)',
    trackingStage: 2,
    belongsToCurrentUser: false
  },
  {
    id: '#LB-2026-84921',
    trackingId: 'LB-TRK-774088',
    productId: 'studio-anc-headphones',
    productTitle: 'Studio ANC Wireless Over-Ear Headphones',
    image: '/assets/images/prod-headphones.jpg',
    sellerId: 'douala-tech-hub',
    sellerName: 'Douala Tech Hub',
    customerName: 'Clarisse Ngono',
    customerLocation: 'Bonapriso, Douala',
    placedDate: '04 Dec 2026',
    deliveredDate: '07 Dec 2026',
    expectedDelivery: '07 Dec 2026',
    amount: 58000,
    qty: 1,
    paymentMethod: 'MTN Mobile Money',
    paymentRef: 'MOMO-CM-991402',
    courierCompany: 'CamPost Express',
    courierAgent: 'Rodrigue N. • +237 655 19 44 02',
    status: 'Delivered — Awaiting Confirmation',
    escrowState: 'Escrow Protected (MTN Mobile Money)',
    trackingStage: 7,
    belongsToCurrentUser: true
  },
  {
    id: '#LB-2026-85104',
    trackingId: 'LB-TRK-774129',
    productId: 'galaxy-a55',
    productTitle: 'Galaxy A55 5G 256GB Dual SIM — Navy',
    image: '/assets/images/prod-smartphone.jpg',
    sellerId: 'akwa-mobile-store',
    sellerName: 'Akwa Mobile Store',
    customerName: 'Clarisse Ngono',
    customerLocation: 'Bonapriso, Douala',
    placedDate: '06 Dec 2026',
    expectedDelivery: 'Today, 16:00–18:00',
    amount: 215000,
    qty: 1,
    paymentMethod: 'Orange Money',
    paymentRef: 'OM-CM-441920',
    courierCompany: 'CamPost Express',
    courierAgent: 'Rodrigue N. • +237 655 19 44 02',
    status: 'Out for Delivery',
    escrowState: 'Escrow Protected (Orange Money)',
    trackingStage: 6,
    belongsToCurrentUser: true
  },
  {
    id: '#LB-2026-84605',
    trackingId: 'LB-TRK-774102',
    productId: 'binatone-blender',
    productTitle: 'Binatone 1500W Stainless Steel Power Blender',
    image: '/assets/images/prod-blender.jpg',
    sellerId: 'kribi-home-living',
    sellerName: 'Kribi Home Living',
    customerName: 'Clarisse Ngono',
    customerLocation: 'Bonapriso, Douala',
    placedDate: '01 Dec 2026',
    deliveredDate: '07 Dec 2026',
    expectedDelivery: '07 Dec 2026',
    amount: 34500,
    qty: 1,
    paymentMethod: 'MTN Mobile Money',
    paymentRef: 'MOMO-CM-989112',
    courierCompany: 'CamPost Express',
    courierAgent: 'Rodrigue N. • +237 655 19 44 02',
    status: 'Disputed — Escrow Frozen',
    escrowState: 'Escrow Hold: 34 500 FCFA frozen until resolved',
    trackingStage: 7,
    belongsToCurrentUser: true
  },
  {
    id: '#LB-2026-84710',
    trackingId: 'LB-TRK-773990',
    productId: 'galaxy-a55',
    productTitle: 'Galaxy A55 5G 256GB — Navy',
    image: '/assets/images/prod-smartphone.jpg',
    sellerId: 'douala-tech-hub',
    sellerName: 'Douala Tech Hub',
    customerName: 'Brice Kamga',
    customerLocation: 'Bafoussam',
    placedDate: '28 Nov 2026',
    deliveredDate: '01 Dec 2026',
    expectedDelivery: '01 Dec 2026',
    amount: 215000,
    qty: 1,
    paymentMethod: 'Orange Money',
    paymentRef: 'OM-CM-440100',
    courierCompany: 'CamPost Express',
    courierAgent: 'Michel D. • +237 655 81 02 19',
    status: 'Completed',
    escrowState: 'Payment Released to Seller (Orange Money)',
    trackingStage: 8,
    belongsToCurrentUser: false
  },
  {
    id: '#LB-2026-83410',
    trackingId: 'LB-TRK-773412',
    productId: 'botanical-serum',
    productTitle: 'Botanical Vitamin C Glow Serum & Cream Set',
    image: '/assets/images/customer_account_dashboard.png',
    sellerId: 'limbe-naturals',
    sellerName: 'Limbe Naturals',
    customerName: 'Clarisse Ngono',
    customerLocation: 'Bonapriso, Douala',
    placedDate: '24 Nov 2026',
    deliveredDate: '27 Nov 2026',
    expectedDelivery: '27 Nov 2026',
    amount: 19000,
    qty: 1,
    paymentMethod: 'Visa Card',
    paymentRef: 'VISA-CM-338120',
    courierCompany: 'CamPost Express',
    courierAgent: 'Rodrigue N. • +237 655 19 44 02',
    status: 'Completed',
    escrowState: 'Payment Released to Seller (Visa)',
    trackingStage: 8,
    belongsToCurrentUser: true
  }
];

export const DEFAULT_DISPUTES = [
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
    history:
      '09:15 Buyer opened claim • 09:42 Courier confirmed outer box impact during transit • 10:02 Escrow freeze verified.',
    messages: [
      {
        sender: 'LUNGOBAY Protection Specialist',
        time: '10:02',
        text: 'We have received your photos for Order #LB-2026-84605. Your 34 500 FCFA payment is safely held in escrow.'
      }
    ]
  }
];

export const DEFAULT_LEDGER = [
  {
    ref: 'TXN-98412-LB',
    type: 'Escrow Hold (#LB-2026-85104)',
    channel: 'Orange Money',
    gross: 215000,
    commission: 17200,
    status: 'Out for Delivery',
    tone: 'warning'
  },
  {
    ref: 'PAY-44201-LB',
    type: 'Seller Payout (Douala Tech Hub)',
    channel: 'MTN Mobile Money',
    gross: 354200,
    commission: 30800,
    status: 'Completed',
    tone: 'success'
  },
  {
    ref: 'RFD-10932-LB',
    type: 'Buyer Refund (#LB-2026-84102)',
    channel: 'Visa Card',
    gross: 42000,
    commission: 0,
    status: 'Refunded',
    tone: 'neutral'
  },
  {
    ref: 'TXN-98389-LB',
    type: 'Failed Checkout Attempt',
    channel: 'MTN Mobile Money',
    gross: 75000,
    commission: 0,
    status: 'Failed',
    tone: 'error'
  }
];

export const DEFAULT_PARTNER_PARCELS = [
  {
    trackingId: 'LB-TRK-774129',
    orderId: '#LB-2026-85104',
    seller: 'Akwa Mobile Store',
    destination: 'Bonapriso, Douala',
    status: 'Out for Delivery',
    stage: 6
  },
  {
    trackingId: 'LB-TRK-774195',
    orderId: '#LB-2026-85188',
    seller: 'Douala Tech Hub',
    destination: 'Bastos, Yaoundé',
    status: 'In Transit',
    stage: 5
  }
];

export const SEED_COLLECTIONS = {
  products: DEFAULT_PRODUCTS,
  sellers: DEFAULT_SELLERS,
  applications: DEFAULT_SELLER_APPLICATIONS,
  orders: DEFAULT_ORDERS,
  disputes: DEFAULT_DISPUTES,
  ledger: DEFAULT_LEDGER,
  parcels: DEFAULT_PARTNER_PARCELS
};
