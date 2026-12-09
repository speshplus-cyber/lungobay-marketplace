import { metric } from '@vercel/functions';
import { getCollection, getSession, mutateCollection, parseSessionId } from '../lib/db.js';
import { isValidCameroonMobilePhone, normalizeCameroonPhone } from '../lib/fapshi.js';

function maskDoc(val) {
  const s = String(val || '').trim();
  if (s.length <= 4) return s ? '****' : '';
  return `${s.slice(0, 3)}••••${s.slice(-3)}`;
}

function slugifyShop(name) {
  const base = String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return base || 'shop-' + Date.now().toString(36);
}

function sanitizeImageRef(val, fallback = '') {
  const s = String(val || '').trim();
  if (!s) return fallback;
  if (s.startsWith('/assets/images/')) return s;
  if (s.startsWith('data:image/') && s.length <= 650000) return s;
  return fallback;
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const mineOnly = url.searchParams.get('mine') === '1';
    const slug = (url.searchParams.get('slug') || '').trim().toLowerCase();

    const [sellers, applications] = await Promise.all([
      getCollection('sellers'),
      getCollection('applications')
    ]);

    if (slug) {
      const shop = sellers.find((s) => s.id.toLowerCase() === slug || (s.slug && s.slug.toLowerCase() === slug));
      if (!shop) {
        return Response.json({ error: 'Shop not found' }, { status: 404 });
      }
      const products = await getCollection('products');
      const shopProducts = products.filter(
        (p) => p.sellerId === shop.id || p.sellerName.toLowerCase() === shop.name.toLowerCase()
      );
      return Response.json({ shop, products: shopProducts }, { status: 200 });
    }

    if (mineOnly) {
      const { sid } = parseSessionId(request);
      const session = await getSession(sid);
      if (!session.authenticated || !session.userId) {
        return Response.json({ authenticated: false, myApplications: [], myShop: null }, { status: 200 });
      }
      const myApplications = applications.filter(
        (a) =>
          a.ownerUserId === session.userId ||
          (session.customer?.email && a.ownerEmail === session.customer.email)
      );
      const myShop =
        sellers.find(
          (s) =>
            s.ownerUserId === session.userId ||
            (session.customer?.email && s.ownerEmail === session.customer.email)
        ) || null;
      return Response.json({ authenticated: true, myApplications, myShop }, { status: 200 });
    }

    // Never expose raw CNI/RCCM/NIU numbers on general collection reads
    const sanitizedApps = applications.map(({ cni, rccm, niu, ...rest }) => ({
      ...rest,
      cniMasked: maskDoc(cni),
      rccmMasked: maskDoc(rccm)
    }));
    return Response.json({ sellers, applications: sanitizedApps }, { status: 200 });
  } catch (err) {
    console.error('Sellers GET error:', err);
    return Response.json({ error: 'Unable to load sellers' }, { status: 500 });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    const session = await getSession(sid);
    if (!session.authenticated || !session.userId || !session.customer) {
      metric('marketplace.sellers.applied', 1, { outcome: 'unauthorized' });
      return Response.json(
        {
          error: 'Account required: please sign in or create a LUNGOBAY account first.',
          code: 'AUTH_REQUIRED'
        },
        { status: 401 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    // Instant Merchant Shop Builder & Cover Personalization (Doubayi-style studio)
    if (body.action === 'save_shop') {
      const shopName = String(body.name || '').trim();
      const tagline = String(body.tagline || '').trim();
      const location = String(body.location || session.selectedCity || 'Douala').trim();
      const specialty = String(body.specialty || 'Electronics & Lifestyle').trim();
      const rawPhone = String(body.whatsappPhone || body.momoPhone || session.customer.phone || '').trim();
      const accentColor = /^#[0-9a-fA-F]{6}$/.test(String(body.accentColor || '')) ? body.accentColor : '#101D36';
      const coverImage = sanitizeImageRef(body.coverImage, '/assets/images/seller-banner.jpg');
      const logoImage = sanitizeImageRef(body.logoImage, '');
      const isOnline = body.isOnline !== false;

      if (shopName.length < 2) {
        return Response.json({ error: 'Please enter a shop name (at least 2 characters).' }, { status: 400 });
      }
      const normPhone = normalizeCameroonPhone(rawPhone);
      if (rawPhone && !isValidCameroonMobilePhone(normPhone)) {
        return Response.json({ error: 'Enter a valid 9-digit Cameroon WhatsApp / MoMo number (e.g. +237 677 42 18 90).' }, { status: 400 });
      }

      const formattedPhone = normPhone
        ? `+237 ${normPhone.slice(0, 3)} ${normPhone.slice(3, 5)} ${normPhone.slice(5, 7)} ${normPhone.slice(7, 9)}`
        : session.customer.phone || '+237 677 00 00 00';

      const savedShop = await mutateCollection('sellers', (sellers) => {
        const existing = sellers.find(
          (s) =>
            s.ownerUserId === session.userId ||
            (session.customer.email && s.ownerEmail === session.customer.email)
        );
        const initials = shopName
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0] || '')
          .join('')
          .toUpperCase() || 'LB';

        if (existing) {
          existing.name = shopName;
          existing.initials = initials;
          existing.tagline = tagline || existing.tagline || 'Verified Cameroon merchant with Fapshi Escrow Protection';
          existing.location = location;
          existing.specialty = specialty;
          existing.momoPhone = formattedPhone;
          existing.whatsappPhone = formattedPhone;
          existing.accentColor = accentColor;
          existing.coverImage = coverImage;
          existing.logoImage = logoImage;
          existing.isOnline = isOnline;
          existing.updatedAt = new Date().toISOString();
          return { __return: existing };
        }

        let slug = slugifyShop(shopName);
        if (sellers.some((s) => s.id === slug || s.slug === slug)) {
          slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
        }

        const created = {
          id: slug,
          slug,
          ownerUserId: session.userId,
          ownerEmail: session.customer.email,
          initials,
          name: shopName,
          tagline: tagline || 'Trusted Cameroon merchant with Fapshi Mobile Money Escrow',
          location,
          specialty,
          rating: 5.0,
          reviewsCount: 1,
          verified: false,
          isOnline,
          momoPhone: formattedPhone,
          whatsappPhone: formattedPhone,
          accentColor,
          coverImage,
          logoImage,
          totalRevenue: 0,
          availableEscrow: 0,
          awaitingEscrow: 0,
          totalPayouts: 0,
          commissions: 0,
          totalOrders: 0,
          pendingOrders: 0,
          completedOrders: 0,
          activeSkus: 0,
          createdAt: new Date().toISOString()
        };
        sellers.unshift(created);
        return { __return: created };
      });

      metric('marketplace.sellers.shop_saved', 1, { outcome: 'success' });
      return Response.json({ ok: true, shop: savedShop }, { status: 200 });
    }

    // KYB Business Verification Application
    const businessName = String(body.businessName || '').trim();
    const ownerName = String(body.ownerName || session.customer.name || '').trim();
    const businessType = String(body.businessType || 'SARL').trim();
    const cityRegion = String(body.cityRegion || '').trim();
    const businessAddress = String(body.businessAddress || '').trim();
    const businessEmail = String(body.businessEmail || session.customer.email || '').trim().toLowerCase();
    const cni = String(body.cni || '').trim();
    const rccm = String(body.rccm || '').trim();
    const niu = String(body.niu || '').trim();
    const rawMomo = String(body.momo || '').trim();
    const rawOm = String(body.om || '').trim();
    const acceptedCompliance = body.acceptedCompliance !== false;
    const uploadedDocs = Array.isArray(body.uploadedDocs) ? body.uploadedDocs.map(String).filter(Boolean) : [];

    if (businessName.length < 2) {
      return Response.json({ error: 'Registered business name is required.' }, { status: 400 });
    }
    if (ownerName.length < 2) {
      return Response.json({ error: 'Business owner / legal representative full name is required.' }, { status: 400 });
    }
    if (!cityRegion) {
      return Response.json({ error: 'City & region in Cameroon is required.' }, { status: 400 });
    }
    if (cni.length < 5 || rccm.length < 4) {
      return Response.json({ error: 'Valid National ID (CNI) and RCCM registration numbers are required.' }, { status: 400 });
    }
    const normMomo = normalizeCameroonPhone(rawMomo);
    if (!isValidCameroonMobilePhone(normMomo)) {
      return Response.json({ error: 'Valid 9-digit Cameroon MTN MoMo payout number is required (e.g. 677421890).' }, { status: 400 });
    }
    if (rawOm) {
      const normOm = normalizeCameroonPhone(rawOm);
      if (!isValidCameroonMobilePhone(normOm)) {
        return Response.json({ error: 'Enter a valid 9-digit Orange Money number or leave it blank.' }, { status: 400 });
      }
    }
    if (!acceptedCompliance) {
      return Response.json({ error: 'You must agree to LUNGOBAY KYB & Escrow Seller Compliance terms.' }, { status: 400 });
    }

    const docParts = ['RCCM', ...(niu ? ['NIU'] : []), 'CNI', ...(uploadedDocs.length ? uploadedDocs : ['KYB Files'])];

    const newApp = {
      id: Date.now(),
      reference: 'KYB-' + String(Math.floor(100000 + Math.random() * 899999)),
      ownerUserId: session.userId,
      ownerEmail: session.customer.email,
      businessName,
      businessType,
      ownerName,
      cityRegion,
      businessAddress,
      businessEmail,
      docs: docParts.slice(0, 4).join(' • '),
      uploadedDocs,
      cni,
      rccm,
      niu,
      momo: rawMomo,
      om: rawOm,
      kybVerifiedVault: true,
      submittedAt: new Date().toISOString(),
      status: 'Under Review'
    };

    await mutateCollection('applications', (apps) => {
      apps.unshift(newApp);
    });

    metric('marketplace.sellers.applied', 1, { outcome: 'success' });
    return Response.json(
      {
        ok: true,
        application: {
          ...newApp,
          cniMasked: maskDoc(cni),
          rccmMasked: maskDoc(rccm)
        }
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Seller application error:', err);
    metric('marketplace.sellers.applied', 1, { outcome: 'error' });
    return Response.json({ error: 'Unable to submit seller application' }, { status: 500 });
  } finally {
    metric('marketplace.sellers.duration_ms', performance.now() - startedAt);
  }
}

export async function PATCH(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const appId = body.appId;
    const status = String(body.status || '').trim();
    if (!appId || !status) {
      return Response.json({ error: 'appId and status are required' }, { status: 400 });
    }

    const updatedApp = await mutateCollection('applications', (apps) => {
      const app = apps.find((a) => String(a.id) === String(appId));
      if (!app) return { __return: null };
      app.status = status;
      app.reviewedAt = new Date().toISOString();
      return { __return: app };
    });

    if (!updatedApp) {
      return Response.json({ error: 'Seller application not found' }, { status: 404 });
    }

    if (status === 'Verified') {
      await mutateCollection('sellers', (sellers) => {
        const existing = sellers.find(
          (s) =>
            (updatedApp.ownerUserId && s.ownerUserId === updatedApp.ownerUserId) ||
            s.name.toLowerCase() === updatedApp.businessName.toLowerCase()
        );
        if (existing) {
          existing.verified = true;
        } else {
          const initials = updatedApp.businessName
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0] || '')
            .join('')
            .toUpperCase();
          sellers.push({
            id: 'seller-' + updatedApp.id,
            slug: slugifyShop(updatedApp.businessName),
            ownerUserId: updatedApp.ownerUserId,
            ownerEmail: updatedApp.ownerEmail,
            initials: initials || 'LB',
            name: updatedApp.businessName,
            location: updatedApp.cityRegion,
            specialty: 'Verified Merchant',
            rating: 5.0,
            reviewsCount: 1,
            verified: true,
            isOnline: true,
            momoPhone: updatedApp.momo || '+237 677 00 00 00',
            orangePhone: updatedApp.om || ''
          });
        }
      });
    }

    metric('marketplace.sellers.reviewed', 1, { status });
    return Response.json({ ok: true, application: updatedApp }, { status: 200 });
  } catch (err) {
    console.error('Seller review error:', err);
    return Response.json({ error: 'Unable to update seller status' }, { status: 500 });
  } finally {
    metric('marketplace.sellers.patch_duration_ms', performance.now() - startedAt);
  }
}
