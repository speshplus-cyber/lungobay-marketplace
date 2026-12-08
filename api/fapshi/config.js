import { storageMode } from '../../lib/db.js';
import { getFapshiConfig } from '../../lib/fapshi.js';

export async function GET() {
  try {
    const cfg = getFapshiConfig();
    return Response.json(
      {
        provider: 'fapshi',
        configured: cfg.configured,
        environment: cfg.envName,
        baseUrl: cfg.baseUrl,
        feePercent: cfg.feePercent,
        currency: process.env.APP_CURRENCY || 'FCFA',
        country: process.env.APP_COUNTRY || 'CM',
        storage: storageMode(),
        channels: ['mobile money', 'orange money', 'card'],
        webhookEndpoints: ['/api/fapshi/webhook', '/api/webhooks/fapshi']
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi config error:', err);
    return Response.json({ error: 'Unable to load payment configuration' }, { status: 500 });
  }
}
