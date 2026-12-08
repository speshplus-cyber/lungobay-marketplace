import { metric } from '@vercel/functions';
import { getCollection, storageMode } from '../lib/db.js';
import { getFapshiConfig } from '../lib/fapshi.js';

export async function GET() {
  const startedAt = performance.now();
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
    console.error('Health check failed:', err);
    metric('marketplace.health.checked', 1, { outcome: 'error' });
    return Response.json({ ok: false, error: err?.message || 'Health check failed' }, { status: 500 });
  } finally {
    metric('marketplace.health.duration_ms', performance.now() - startedAt);
  }
}
