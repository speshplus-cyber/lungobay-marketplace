/**
 * Persistent Vercel Blob JSON storage with safe overwrite retries,
 * user/reset account persistence, and /tmp fallback when running locally.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { get, head, put, BlobPreconditionFailedError } from '@vercel/blob';
import { SEED_COLLECTIONS, DEFAULT_CUSTOMER_TEMPLATE, createInitialSessionState } from './seed.js';

const LOCAL_DB_DIR = path.join(os.tmpdir(), 'lungobay-db');

function hasBlobStorage() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readLocalJson(pathname) {
  const full = path.join(LOCAL_DB_DIR, pathname);
  try {
    const raw = await fs.readFile(full, 'utf8');
    return { data: JSON.parse(raw), etag: null };
  } catch (_) {
    return null;
  }
}

async function writeLocalJson(pathname, data) {
  const full = path.join(LOCAL_DB_DIR, pathname);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, JSON.stringify(data), 'utf8');
  return { pathname, etag: null };
}

export async function readDoc(pathname) {
  if (!hasBlobStorage()) {
    return readLocalJson(pathname);
  }
  try {
    const res = await get(pathname, { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    return {
      data: JSON.parse(text),
      etag: res.blob?.etag || null
    };
  } catch (err) {
    if (err?.name === 'BlobNotFoundError' || err?.status === 404 || String(err?.message || '').includes('not exist')) {
      return null;
    }
    console.warn(`Blob readDoc fallback (${pathname}):`, err?.message || err);
    return null;
  }
}

export async function writeDoc(pathname, data, { ifMatch } = {}) {
  if (!hasBlobStorage()) {
    return writeLocalJson(pathname, data);
  }
  const opts = {
    access: 'private',
    allowOverwrite: true,
    contentType: 'application/json'
  };
  // Only pass strong ETags; weak ETags (W/"...") from GET cause HTTP 412 mismatch
  if (ifMatch && !String(ifMatch).startsWith('W/')) {
    opts.ifMatch = ifMatch;
  }
  const blob = await put(pathname, JSON.stringify(data), opts);
  return { pathname: blob.pathname, etag: blob.etag };
}

async function safeStrongEtag(pathname) {
  if (!hasBlobStorage()) return null;
  try {
    const meta = await head(pathname, { access: 'private' });
    const etag = meta?.etag || null;
    return etag && !String(etag).startsWith('W/') ? etag : null;
  } catch (_) {
    return null;
  }
}

export async function getCollection(name) {
  const pathname = `db/${name}.json`;
  const existing = await readDoc(pathname);
  if (existing) return existing.data;

  const seedValue = SEED_COLLECTIONS[name];
  if (seedValue === undefined) {
    throw new Error(`Unknown collection: ${name}`);
  }
  const cloned = JSON.parse(JSON.stringify(seedValue));
  try {
    await writeDoc(pathname, cloned);
  } catch (err) {
    console.warn(`Seed write skipped for ${name}:`, err?.message || err);
  }
  return cloned;
}

/**
 * Resilient read-modify-write helper with strong ETag retry + unconditional final fallback.
 */
export async function mutateCollection(name, mutator) {
  const pathname = `db/${name}.json`;
  const maxRetries = 3;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    let existing = await readDoc(pathname);
    if (!existing) {
      const seedValue = JSON.parse(JSON.stringify(SEED_COLLECTIONS[name] || []));
      await writeDoc(pathname, seedValue);
      existing = await readDoc(pathname);
    }

    const currentData = existing ? existing.data : JSON.parse(JSON.stringify(SEED_COLLECTIONS[name] || []));
    const result = await mutator(currentData);
    const nextData = result && result.__replace !== undefined ? result.__replace : currentData;

    const strongEtag = attempt < maxRetries - 1 ? await safeStrongEtag(pathname) : null;
    try {
      await writeDoc(pathname, nextData, strongEtag ? { ifMatch: strongEtag } : {});
      return result && result.__return !== undefined ? result.__return : nextData;
    } catch (err) {
      const isConflict =
        err instanceof BlobPreconditionFailedError ||
        err?.name === 'BlobPreconditionFailedError' ||
        err?.status === 412 ||
        String(err?.message || '').includes('Precondition failed');
      if (isConflict && attempt < maxRetries - 1) {
        continue;
      }
      throw err;
    }
  }
  throw new Error(`Failed to update collection ${name} after retries`);
}

export function formatFCFA(amount) {
  const n = Math.round(Number(amount) || 0);
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
}

export function parseSessionId(request) {
  const headerSid = request.headers.get('x-lungobay-session') || '';
  if (/^[a-zA-Z0-9_-]{8,64}$/.test(headerSid)) {
    return { sid: headerSid, isNew: false };
  }
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(/(?:^|;\s*)lb_sid=([a-zA-Z0-9_-]{8,64})/);
  if (match) {
    return { sid: match[1], isNew: false };
  }
  const fresh = 'lb_' + crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  return { sid: fresh, isNew: true };
}

export function sessionCookieHeader(sid) {
  const secure = process.env.VERCEL_ENV === 'production' ? '; Secure' : '';
  return `lb_sid=${sid}; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
}

export async function getSession(sid) {
  const pathname = `sessions/${sid}.json`;
  const doc = await readDoc(pathname);
  if (doc) return doc.data;
  const fresh = createInitialSessionState();
  await writeDoc(pathname, fresh);
  return fresh;
}

export async function saveSession(sid, sessionData) {
  const pathname = `sessions/${sid}.json`;
  await writeDoc(pathname, sessionData);
  return sessionData;
}

function hashEmail(email) {
  return crypto.createHash('sha256').update(String(email || '').trim().toLowerCase()).digest('hex');
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const target = Buffer.from(expectedHash, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

export function buildPublicUser(user) {
  if (!user) return null;
  const { passwordHash, passwordSalt, ...safe } = user;
  return safe;
}

export async function getUserByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;
  const doc = await readDoc(`users/email_${hashEmail(normalized)}.json`);
  if (doc) return doc.data;

  // Provide seeded demo customer on explicit sign-in without auto-signing guests in
  if (normalized === 'clarisse.ngono@lungobay.cm') {
    const { salt, hash } = hashPassword('Lungobay2026!');
    const seeded = {
      id: 'usr_clarisse_cm',
      ...JSON.parse(JSON.stringify(DEFAULT_CUSTOMER_TEMPLATE)),
      email: 'clarisse.ngono@lungobay.cm',
      city: 'Douala',
      role: 'customer',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: '2026-12-01T00:00:00.000Z'
    };
    await saveUser(seeded);
    return seeded;
  }
  return null;
}

export async function getUserById(id) {
  if (!id) return null;
  const doc = await readDoc(`users/id_${id}.json`);
  return doc ? doc.data : null;
}

export async function saveUser(user) {
  const normalizedEmail = String(user.email || '').trim().toLowerCase();
  const payload = { ...user, email: normalizedEmail };
  await Promise.all([
    writeDoc(`users/email_${hashEmail(normalizedEmail)}.json`, payload),
    writeDoc(`users/id_${payload.id}.json`, payload)
  ]);
  return payload;
}

export async function getResetRecord(email) {
  const doc = await readDoc(`resets/email_${hashEmail(email)}.json`);
  return doc ? doc.data : null;
}

export async function saveResetRecord(email, record) {
  await writeDoc(`resets/email_${hashEmail(email)}.json`, record);
}

export async function recordPaymentTx(tx) {
  if (!tx || !tx.transId) return;
  const txDoc = { ...tx, updatedAt: new Date().toISOString() };
  await writeDoc(`payments/tx_${tx.transId}.json`, txDoc);
  if (tx.externalId) {
    await writeDoc(`payments/ext_${tx.externalId}.json`, txDoc);
  }
}

export async function getPaymentTx({ transId, externalId } = {}) {
  if (transId) {
    const doc = await readDoc(`payments/tx_${transId}.json`);
    if (doc) return doc.data;
  }
  if (externalId) {
    const doc = await readDoc(`payments/ext_${externalId}.json`);
    if (doc) return doc.data;
  }
  return null;
}

export function storageMode() {
  return hasBlobStorage() ? 'vercel-blob-private' : 'local-tmp-fallback';
}
