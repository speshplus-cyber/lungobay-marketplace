/**
 * Persistent Vercel Blob JSON storage with optimistic ETag concurrency
 * and automatic local /tmp fallback when BLOB_READ_WRITE_TOKEN is absent.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { SEED_COLLECTIONS, createInitialSessionState } from './seed.js';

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
    // Handle not-found cleanly while logging unexpected failures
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
  if (ifMatch) {
    opts.ifMatch = ifMatch;
  }
  const blob = await put(pathname, JSON.stringify(data), opts);
  return { pathname: blob.pathname, etag: blob.etag };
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
 * Optimistic read-modify-write helper with ETag retry loop.
 */
export async function mutateCollection(name, mutator) {
  const pathname = `db/${name}.json`;
  const maxRetries = 4;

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

    try {
      await writeDoc(pathname, nextData, existing?.etag ? { ifMatch: existing.etag } : {});
      return result && result.__return !== undefined ? result.__return : nextData;
    } catch (err) {
      const isConflict =
        err instanceof BlobPreconditionFailedError ||
        err?.name === 'BlobPreconditionFailedError' ||
        err?.status === 412;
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
