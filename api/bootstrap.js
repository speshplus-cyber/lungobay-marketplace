import { metric } from '@vercel/functions';
import {
  getCollection,
  getSession,
  parseSessionId,
  saveSession,
  sessionCookieHeader,
  storageMode
} from '../lib/db.js';
import { createInitialSessionState } from '../lib/seed.js';

export async function GET(request) {
  const startedAt = performance.now();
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
        storage: storageMode(),
        selectedCity: session.selectedCity || 'Douala',
        customer: session.customer,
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
