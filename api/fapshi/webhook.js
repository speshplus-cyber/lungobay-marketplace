import { metric } from '@vercel/functions';
import { calculateFeeBreakdown, getFapshiConfig, syncFapshiStatusToDb } from '../../lib/fapshi.js';

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const event = await request.json();
    const cfg = getFapshiConfig();
    const transId = event?.transId || null;
    const externalId = event?.externalId || null;
    const status = String(event?.status || 'UNKNOWN').toUpperCase();
    const amount = Number(event?.amount || 0);
    const feeBreakdown = amount > 0 ? calculateFeeBreakdown(amount, cfg.feePercent) : null;

    const syncedOrder = await syncFapshiStatusToDb({
      transId,
      externalId,
      status,
      amount,
      medium: event?.medium || null
    });

    metric('fapshi.webhook.received', 1, { status: status.toLowerCase(), matched: syncedOrder ? 'yes' : 'no' });
    console.info('Fapshi webhook event:', {
      transId: transId || 'unknown',
      externalId,
      status,
      medium: event?.medium || null,
      orderId: syncedOrder?.id || null,
      feeBreakdown
    });

    return Response.json(
      {
        received: true,
        transId,
        externalId,
        status,
        orderId: syncedOrder?.id || null,
        feeBreakdown
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi webhook parse error:', err);
    return Response.json({ received: false, error: 'Invalid webhook payload' }, { status: 400 });
  } finally {
    metric('fapshi.webhook.duration_ms', performance.now() - startedAt);
  }
}
