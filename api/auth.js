import crypto from 'node:crypto';
import { metric } from '@vercel/functions';
import {
  buildPublicUser,
  getResetRecord,
  getSession,
  getUserByEmail,
  getUserById,
  hashPassword,
  parseSessionId,
  saveResetRecord,
  saveSession,
  saveUser,
  sessionCookieHeader,
  verifyPassword
} from '../lib/db.js';
import { isValidCameroonMobilePhone, normalizeCameroonPhone } from '../lib/fapshi.js';

function jsonWithSession(sid, payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': sessionCookieHeader(sid)
    }
  });
}

function makeShortAndInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  const shortName = parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0] || 'Customer';
  const initials = parts.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'LB';
  return { shortName, initials };
}

export async function GET(request) {
  const { sid } = parseSessionId(request);
  const session = await getSession(sid);
  const user = session.authenticated && session.userId ? await getUserById(session.userId) : null;
  const authenticated = Boolean(session.authenticated && user);

  return jsonWithSession(sid, {
    authenticated,
    sessionId: sid,
    user: authenticated ? buildPublicUser(user) : null
  });
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const action = String(body?.action || '').trim().toLowerCase();
    const session = await getSession(sid);

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const rawPhone = String(body.phone || '').trim();
      const city = String(body.city || session.selectedCity || 'Douala').trim();
      const addressLine = String(body.address || `${city}, Cameroon`).trim();
      const password = String(body.password || '');

      if (name.length < 2) {
        return Response.json({ error: 'Please enter your full name.' }, { status: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return Response.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      const normPhone = normalizeCameroonPhone(rawPhone);
      if (!isValidCameroonMobilePhone(normPhone)) {
        return Response.json({ error: 'Enter a valid 9-digit Cameroon mobile number (e.g. +237 677 42 18 90).' }, { status: 400 });
      }
      if (password.length < 6) {
        return Response.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
      }

      const existing = await getUserByEmail(email);
      if (existing) {
        metric('marketplace.auth.action', 1, { action: 'register', outcome: 'conflict' });
        return Response.json(
          { error: 'An account with this email already exists. Please sign in or reset your password.' },
          { status: 409 }
        );
      }

      const { shortName, initials } = makeShortAndInitials(name);
      const formattedPhone = `+237 ${normPhone.slice(0, 3)} ${normPhone.slice(3, 5)} ${normPhone.slice(5, 7)} ${normPhone.slice(7, 9)}`;
      const { salt, hash } = hashPassword(password);
      const userId = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 12);

      const newUser = {
        id: userId,
        name,
        shortName,
        initials,
        email,
        phone: formattedPhone,
        city,
        address: addressLine.includes(city) ? addressLine : `${addressLine}, ${city}, Cameroon`,
        savedAddresses: [
          {
            id: 'addr-' + Date.now(),
            label: `${city} Primary Address`,
            recipient: name,
            phone: formattedPhone,
            line: addressLine.includes(city) ? addressLine : `${addressLine}, ${city}, Cameroon`,
            city,
            isDefault: true
          }
        ],
        notifications: [
          {
            id: 'n-welcome',
            title: 'Welcome to LUNGOBAY Cameroon',
            text: 'Your buyer-protected escrow account is active. You can now shop securely with MTN MoMo & Orange Money.',
            time: 'Just now',
            unread: true
          }
        ],
        role: 'customer',
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: new Date().toISOString()
      };

      await saveUser(newUser);
      const safeUser = buildPublicUser(newUser);
      session.authenticated = true;
      session.userId = newUser.id;
      session.selectedCity = city;
      session.customer = safeUser;
      await saveSession(sid, session);

      metric('marketplace.auth.action', 1, { action: 'register', outcome: 'success' });
      return jsonWithSession(sid, { ok: true, authenticated: true, sessionId: sid, user: safeUser, cart: session.cart || [] }, 201);
    }

    if (action === 'login') {
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email || !password) {
        return Response.json({ error: 'Email and password are required.' }, { status: 400 });
      }

      const user = await getUserByEmail(email);
      if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
        metric('marketplace.auth.action', 1, { action: 'login', outcome: 'invalid' });
        return Response.json({ error: 'Invalid email or password.' }, { status: 401 });
      }

      const safeUser = buildPublicUser(user);
      session.authenticated = true;
      session.userId = user.id;
      session.selectedCity = user.city || session.selectedCity || 'Douala';
      session.customer = safeUser;
      await saveSession(sid, session);

      metric('marketplace.auth.action', 1, { action: 'login', outcome: 'success' });
      return jsonWithSession(sid, { ok: true, authenticated: true, sessionId: sid, user: safeUser, cart: session.cart || [] });
    }

    if (action === 'forgot_password') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return Response.json({ error: 'Please enter a valid account email.' }, { status: 400 });
      }
      const user = await getUserByEmail(email);
      if (!user) {
        return Response.json({ error: 'No LUNGOBAY account found for this email address.' }, { status: 404 });
      }

      const code = String(crypto.randomInt(100000, 999999));
      const { salt, hash } = hashPassword(code);
      await saveResetRecord(email, {
        email,
        userId: user.id,
        codeSalt: salt,
        codeHash: hash,
        expiresAt: Date.now() + 15 * 60 * 1000
      });

      metric('marketplace.auth.action', 1, { action: 'forgot_password', outcome: 'success' });
      return jsonWithSession(sid, {
        ok: true,
        email,
        deliveryMode: 'in-app',
        resetCode: code,
        expiresInMinutes: 15,
        message: '6-digit password reset code generated. Enter it below with your new password.'
      });
    }

    if (action === 'reset_password') {
      const email = String(body.email || '').trim().toLowerCase();
      const code = String(body.code || '').trim();
      const newPassword = String(body.newPassword || '');

      if (!email || !code || newPassword.length < 6) {
        return Response.json({ error: 'Valid email, 6-digit code, and new password (6+ chars) are required.' }, { status: 400 });
      }

      const record = await getResetRecord(email);
      if (!record || record.expiresAt < Date.now() || !verifyPassword(code, record.codeSalt, record.codeHash)) {
        metric('marketplace.auth.action', 1, { action: 'reset_password', outcome: 'invalid' });
        return Response.json({ error: 'Invalid or expired password reset code.' }, { status: 400 });
      }

      const user = await getUserByEmail(email);
      if (!user) {
        return Response.json({ error: 'Account no longer exists.' }, { status: 404 });
      }

      const { salt, hash } = hashPassword(newPassword);
      user.passwordSalt = salt;
      user.passwordHash = hash;
      await saveUser(user);
      await saveResetRecord(email, { used: true, expiresAt: 0 });

      const safeUser = buildPublicUser(user);
      session.authenticated = true;
      session.userId = user.id;
      session.customer = safeUser;
      await saveSession(sid, session);

      metric('marketplace.auth.action', 1, { action: 'reset_password', outcome: 'success' });
      return jsonWithSession(sid, {
        ok: true,
        authenticated: true,
        sessionId: sid,
        user: safeUser,
        message: 'Password updated successfully. You are now signed in.'
      });
    }

    if (action === 'logout') {
      session.authenticated = false;
      session.userId = null;
      session.customer = null;
      await saveSession(sid, session);
      metric('marketplace.auth.action', 1, { action: 'logout', outcome: 'success' });
      return jsonWithSession(sid, { ok: true, authenticated: false, sessionId: sid });
    }

    return Response.json({ error: `Unsupported auth action: ${action}` }, { status: 400 });
  } catch (err) {
    console.error('Auth error:', err);
    return Response.json({ error: 'Authentication service error' }, { status: 500 });
  } finally {
    metric('marketplace.auth.duration_ms', performance.now() - startedAt);
  }
}
