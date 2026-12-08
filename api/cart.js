import { metric } from '@vercel/functions';
import {
  buildPublicUser,
  getSession,
  getUserById,
  parseSessionId,
  saveSession,
  saveUser,
  sessionCookieHeader
} from '../lib/db.js';

function jsonWithSession(sid, payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': sessionCookieHeader(sid)
    }
  });
}

export async function GET(request) {
  const { sid } = parseSessionId(request);
  const session = await getSession(sid);
  return jsonWithSession(sid, {
    sessionId: sid,
    cart: session.cart || [],
    wishlist: session.wishlist || [],
    selectedCity: session.selectedCity || 'Douala',
    customer: session.customer
  });
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    const body = await request.json();
    const action = body?.action || 'add';
    const session = await getSession(sid);

    if (action === 'add') {
      const productId = String(body.productId || '').trim();
      const qty = Math.max(1, Math.min(99, Math.round(Number(body.qty) || 1)));
      if (!productId) {
        return Response.json({ error: 'productId is required' }, { status: 400 });
      }
      session.cart = Array.isArray(session.cart) ? session.cart : [];
      const existing = session.cart.find((c) => c.productId === productId);
      if (existing) existing.qty += qty;
      else session.cart.push({ productId, qty });
    } else if (action === 'update_qty') {
      const productId = String(body.productId || '').trim();
      const qty = Math.round(Number(body.qty) || 0);
      session.cart = Array.isArray(session.cart) ? session.cart : [];
      if (qty <= 0) {
        session.cart = session.cart.filter((c) => c.productId !== productId);
      } else {
        const existing = session.cart.find((c) => c.productId === productId);
        if (existing) existing.qty = Math.min(99, qty);
        else session.cart.push({ productId, qty: Math.min(99, qty) });
      }
    } else if (action === 'remove') {
      const productId = String(body.productId || '').trim();
      session.cart = (session.cart || []).filter((c) => c.productId !== productId);
    } else if (action === 'clear') {
      session.cart = [];
    } else if (action === 'toggle_wishlist') {
      const productId = String(body.productId || '').trim();
      session.wishlist = Array.isArray(session.wishlist) ? session.wishlist : [];
      const idx = session.wishlist.indexOf(productId);
      if (idx === -1) session.wishlist.push(productId);
      else session.wishlist.splice(idx, 1);
    } else if (action === 'set_city') {
      if (body.city) session.selectedCity = String(body.city).trim();
    } else if (action === 'add_address') {
      if (!session.authenticated || !session.customer) {
        return Response.json({ error: 'Sign in required to save delivery addresses.', code: 'AUTH_REQUIRED' }, { status: 401 });
      }
      const addr = body.address || {};
      if (!addr.line) {
        return Response.json({ error: 'Address line is required' }, { status: 400 });
      }
      const newAddr = {
        id: addr.id || 'addr-' + Date.now(),
        label: addr.label || `${addr.city || session.selectedCity} Delivery`,
        recipient: addr.recipient || session.customer.name,
        phone: addr.phone || session.customer.phone,
        line: addr.line,
        city: addr.city || session.selectedCity,
        isDefault: true
      };
      session.customer.savedAddresses = Array.isArray(session.customer.savedAddresses) ? session.customer.savedAddresses : [];
      session.customer.savedAddresses.forEach((a) => (a.isDefault = false));
      session.customer.savedAddresses.unshift(newAddr);
      session.customer.address = newAddr.line;
      session.customer.phone = newAddr.phone;
      session.selectedCity = newAddr.city;
    } else if (action === 'set_default_address') {
      if (!session.authenticated || !session.customer) {
        return Response.json({ error: 'Sign in required.', code: 'AUTH_REQUIRED' }, { status: 401 });
      }
      const target = (session.customer.savedAddresses || []).find((a) => a.id === body.addrId);
      if (target) {
        session.customer.savedAddresses.forEach((a) => (a.isDefault = a.id === body.addrId));
        session.customer.address = target.line;
        session.customer.phone = target.phone;
        session.selectedCity = target.city;
      }
    } else if (action === 'update_profile') {
      if (!session.authenticated || !session.customer) {
        return Response.json({ error: 'Sign in required.', code: 'AUTH_REQUIRED' }, { status: 401 });
      }
      if (body.name) {
        session.customer.name = String(body.name).trim();
        const parts = session.customer.name.split(/\s+/);
        session.customer.shortName =
          parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : session.customer.name;
        session.customer.initials = parts
          .slice(0, 2)
          .map((p) => p[0] || '')
          .join('')
          .toUpperCase();
      }
      if (body.phone) session.customer.phone = String(body.phone).trim();
      if (body.email) session.customer.email = String(body.email).trim();
    } else if (action === 'mark_notifications_read') {
      if (session.customer?.notifications) {
        session.customer.notifications.forEach((n) => (n.unread = false));
      }
    } else {
      return Response.json({ error: `Unknown cart/session action: ${action}` }, { status: 400 });
    }

    if (session.authenticated && session.userId && ['add_address', 'set_default_address', 'update_profile', 'mark_notifications_read'].includes(action)) {
      const existingUser = await getUserById(session.userId);
      if (existingUser && session.customer) {
        const merged = { ...existingUser, ...session.customer, city: session.selectedCity };
        await saveUser(merged);
        session.customer = buildPublicUser(merged);
      }
    }

    await saveSession(sid, session);
    metric('marketplace.cart.updated', 1, { action });
    return jsonWithSession(sid, {
      ok: true,
      sessionId: sid,
      cart: session.cart,
      wishlist: session.wishlist,
      selectedCity: session.selectedCity,
      customer: session.customer
    });
  } catch (err) {
    console.error('Cart/session mutation error:', err);
    return Response.json({ error: 'Unable to update cart or session' }, { status: 500 });
  } finally {
    metric('marketplace.cart.duration_ms', performance.now() - startedAt);
  }
}

export async function DELETE(request) {
  const { sid } = parseSessionId(request);
  const session = await getSession(sid);
  session.cart = [];
  await saveSession(sid, session);
  return jsonWithSession(sid, { ok: true, sessionId: sid, cart: [] });
}
