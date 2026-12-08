import { metric } from '@vercel/functions';
import { getCollection, mutateCollection } from '../lib/db.js';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const category = (url.searchParams.get('category') || '').trim();
    const seller = (url.searchParams.get('seller') || '').trim().toLowerCase();
    const deals = url.searchParams.get('deals') === '1';

    let products = await getCollection('products');
    if (category) products = products.filter((p) => p.category === category);
    if (seller) products = products.filter((p) => p.sellerName.toLowerCase().includes(seller));
    if (deals) products = products.filter((p) => p.isFlashDeal || p.discountPct > 0);
    if (q) {
      products = products.filter((p) =>
        `${p.title} ${p.brand} ${p.sellerName} ${p.category} ${p.filterGroup}`.toLowerCase().includes(q)
      );
    }

    return Response.json({ products }, { status: 200 });
  } catch (err) {
    console.error('Products GET error:', err);
    return Response.json({ error: 'Failed to load products' }, { status: 500 });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const action = body?.action || 'publish';

    if (action === 'publish') {
      const title = String(body.title || '').trim();
      const price = Number(String(body.price || '').replace(/[^\d]/g, ''));
      if (!title || !price || price < 100) {
        return Response.json({ error: 'Product title and price (>= 100 FCFA) are required' }, { status: 400 });
      }

      const sellers = await getCollection('sellers');
      const sellerId = body.sellerId || 'douala-tech-hub';
      const seller = sellers.find((s) => s.id === sellerId) || sellers[0];

      const catMap = {
        'Computers & Laptops': {
          category: 'Computers',
          filterGroup: 'Computers & Laptops',
          image: '/assets/images/product_details.png'
        },
        'Phones & Tablets': {
          category: 'Phones & Tablets',
          filterGroup: 'Phones & Wearables',
          image: '/assets/images/prod-smartphone.jpg'
        },
        'Electronics & Audio': {
          category: 'Electronics',
          filterGroup: 'TV & Home Audio',
          image: '/assets/images/prod-headphones.jpg'
        },
        'Home & Lifestyle': {
          category: 'Home & Furniture',
          filterGroup: 'Home & Lifestyle',
          image: '/assets/images/prod-home-lamp.jpg'
        }
      };
      const mapped = catMap[body.category] || catMap['Computers & Laptops'];
      const newProd = {
        id: 'sku-' + Date.now(),
        title,
        shortTitle: title,
        category: mapped.category,
        filterGroup: mapped.filterGroup,
        brand: seller.name,
        price,
        originalPrice: Math.round(price * 1.15),
        discountPct: 13,
        rating: 5.0,
        reviewsCount: 1,
        sellerId: seller.id,
        sellerName: seller.name,
        sellerLocation: 'Douala (Littoral)',
        sellerAddress: seller.location + ' • Verified Seller',
        condition: body.condition || 'Brand New',
        inStock: true,
        stockCount: Math.max(1, Number(body.stockCount) || 12),
        freeDelivery: true,
        deliveryFee: 0,
        sameDayEligible: true,
        isFlashDeal: false,
        isBestSeller: true,
        popularity: 90,
        createdAt: new Date().toISOString().slice(0, 10),
        image: mapped.image,
        gallery: [mapped.image],
        description:
          'Published directly from LUNGOBAY Seller Central with nationwide escrow protection and CamPost Express fulfilment.',
        specs: {
          Seller: seller.name,
          Condition: body.condition || 'Brand New',
          'Stock Available': `${Number(body.stockCount) || 12} units`,
          Fulfilment: 'LUNGOBAY Express'
        },
        reviews: [],
        qa: []
      };

      await mutateCollection('products', (products) => {
        products.unshift(newProd);
        return { __return: newProd };
      });
      await mutateCollection('sellers', (list) => {
        const s = list.find((x) => x.id === seller.id);
        if (s && typeof s.activeSkus === 'number') s.activeSkus += 1;
      });

      metric('marketplace.products.action', 1, { action: 'publish', outcome: 'success' });
      return Response.json({ ok: true, product: newProd }, { status: 201 });
    }

    if (action === 'review') {
      const productId = String(body.productId || '').trim();
      const text = String(body.text || '').trim();
      if (!productId || !text) {
        return Response.json({ error: 'productId and review text are required' }, { status: 400 });
      }
      const updated = await mutateCollection('products', (products) => {
        const p = products.find((x) => x.id === productId);
        if (!p) return { __return: null };
        p.reviews = Array.isArray(p.reviews) ? p.reviews : [];
        p.reviews.unshift({
          author: String(body.author || 'Verified Buyer • Cameroon'),
          rating: Number(body.rating) || 5.0,
          text,
          date: '08 Dec 2026'
        });
        p.reviewsCount = (p.reviewsCount || 0) + 1;
        return { __return: p };
      });
      if (!updated) return Response.json({ error: 'Product not found' }, { status: 404 });
      metric('marketplace.products.action', 1, { action: 'review', outcome: 'success' });
      return Response.json({ ok: true, product: updated }, { status: 200 });
    }

    if (action === 'question') {
      const productId = String(body.productId || '').trim();
      const question = String(body.question || '').trim();
      if (!productId || !question) {
        return Response.json({ error: 'productId and question are required' }, { status: 400 });
      }
      const updated = await mutateCollection('products', (products) => {
        const p = products.find((x) => x.id === productId);
        if (!p) return { __return: null };
        p.qa = Array.isArray(p.qa) ? p.qa : [];
        p.qa.unshift({
          q: question,
          a: `Pending response from ${p.sellerName} (usually replies within 2 hours).`
        });
        return { __return: p };
      });
      if (!updated) return Response.json({ error: 'Product not found' }, { status: 404 });
      metric('marketplace.products.action', 1, { action: 'question', outcome: 'success' });
      return Response.json({ ok: true, product: updated }, { status: 200 });
    }

    return Response.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err) {
    console.error('Products POST error:', err);
    metric('marketplace.products.action', 1, { action: 'unknown', outcome: 'error' });
    return Response.json({ error: 'Product operation failed' }, { status: 500 });
  } finally {
    metric('marketplace.products.duration_ms', performance.now() - startedAt);
  }
}
