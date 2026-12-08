import { metric } from '@vercel/functions';
import { calculateFeeBreakdown, getFapshiConfig } from '../../lib/fapshi.js';

export async function POST(request) {
  try {
    const event = await request.json();
    const cfg = getFapshiConfig();
    const transId = event?.transId || 'unknown';
    const status = String(event?.status || 'UNKNOWN').toUpperCase();
    const amount = Number(event?.amount || 0);
    const feeBreakdown = amount > 0 ? calculateFeeBreakdown(amount, cfg.feePercent) : null;

    metric('fapshi.webhook.received', 1, { status: status.toLowerCase() });
    console.info('Fapshi webhook event:', {
      transId,
      externalId: event?.externalId || null,
      status,
      medium: event?.medium || null,
      feeBreakdown
    });

    return Response.json(
      {
        received: true,
        transId,
        status,
        feeBreakdown
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi webhook parse error:', err);
    return Response.json({ received: false, error: 'Invalid webhook payload' }, { status: 400 });
  }
}
