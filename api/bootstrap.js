import { metric } from '@vercel/functions';
import {
  getCollection,
  getSession,
  parseSessionId,
  saveSession,
  sessionCookieHeader,
  storageMode
} from '../lib/db.js';
import { getFapshiConfig } from '../lib/fapshi.js';
import { createInitialSessionState } from '../lib/seed.js';

export async function GET(request) {
  const startedAt = performance.now();
  const url = new URL(request.url);
  if (url.searchParams.get('health') === '1') {
    try {
      const products = await getCollection('products');
      const fapshi = getFapshiConfig();
      metric('marketplace.health.checked', 1, { outcome: 'ok' });
      return Response.json(
        {
          ok: true,
          service: 'lungobay-api',
          storage: storageMode(),
          productCount: Array.isArray(products) ? products.length : 0,
          fapshiConfigured: fapshi.configured,
          fapshiEnvironment: fapshi.envName,
          feePercent: fapshi.feePercent,
          timestamp: new Date().toISOString()
        },
        { status: 200 }
      );
    } catch (err) {
      metric('marketplace.health.checked', 1, { outcome: 'error' });
      return Response.json({ ok: false, error: err?.message || 'Health check failed' }, { status: 500 });
    } finally {
      metric('marketplace.health.duration_ms', performance.now() - startedAt);
    }
  }

  try {
    const { sid, isNew } = parseSessionId(request);
    const [products, sellers, applications, orders, disputes, ledger, parcels, session] = await Promise.all([
      getCollection('products'),
      getCollection('sellers'),
      getCollection('applications'),
      getCollection('orders'),
      getCollection('disputes'),
      getCollection('ledger'),
      getCollection('parcels'),
      getSession(sid)
    ]);

    metric('marketplace.bootstrap.fetched', 1, { outcome: 'success', sessionType: isNew ? 'new' : 'returning' });
    const headers = new Headers({ 'Cache-Control': 'no-store' });
    if (isNew || !request.headers.get('cookie')?.includes(`lb_sid=${sid}`)) {
      headers.append('Set-Cookie', sessionCookieHeader(sid));
    }

    return Response.json(
      {
        sessionId: sid,
        authenticated: Boolean(session.authenticated && session.userId),
        userId: session.authenticated ? session.userId : null,
        storage: storageMode(),
        selectedCity: session.selectedCity || 'Douala',
        customer: session.authenticated ? session.customer : null,
        cart: Array.isArray(session.cart) ? session.cart : [],
        wishlist: Array.isArray(session.wishlist) ? session.wishlist : [],
        products,
        sellers,
        sellerApplications: applications,
        orders,
        disputes,
        ledger,
        partnerParcels: parcels
      },
      { status: 200, headers }
    );
  } catch (err) {
    console.error('Bootstrap error:', err);
    metric('marketplace.bootstrap.fetched', 1, { outcome: 'error' });
    return Response.json({ error: 'Unable to load marketplace state' }, { status: 500 });
  } finally {
    metric('marketplace.bootstrap.duration_ms', performance.now() - startedAt);
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (body?.action !== 'reset_session') {
      return Response.json({ error: 'Unsupported action' }, { status: 400 });
    }
    const { sid } = parseSessionId(request);
    const fresh = createInitialSessionState();
    await saveSession(sid, fresh);
    return Response.json({ ok: true, sessionId: sid, ...fresh }, { status: 200 });
  } catch (err) {
    console.error('Session reset error:', err);
    return Response.json({ error: 'Unable to reset session state' }, { status: 500 });
  }
}
