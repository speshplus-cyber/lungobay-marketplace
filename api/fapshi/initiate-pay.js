import { metric } from '@vercel/functions';
import { recordPaymentTx } from '../../lib/db.js';
import { calculateFeeBreakdown, fapshiRequest, getFapshiConfig } from '../../lib/fapshi.js';

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const amount = Math.round(Number(body.amount) || 0);
    if (amount < 100) {
      return Response.json({ error: 'Minimum Fapshi amount is 100 FCFA.' }, { status: 400 });
    }

    const cfg = getFapshiConfig();
    const feeBreakdown = calculateFeeBreakdown(amount, cfg.feePercent);
    const externalId = String(body.externalId || `LB-${Date.now()}`).replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 100);

    if (!cfg.configured) {
      const transId = `FAP-SIM-${Math.floor(100000 + Math.random() * 899999)}`;
      await recordPaymentTx({ transId, externalId, amount, status: 'CREATED', mode: 'simulation' });
      metric('fapshi.payment.initiated', 1, { flow: 'initiate-pay', outcome: 'simulated' });
      return Response.json(
        {
          mode: 'simulation',
          configured: false,
          transId,
          externalId,
          status: 'CREATED',
          link: null,
          message: 'Fapshi sandbox/live API keys not set yet; simulated hosted checkout created.',
          feeBreakdown
        },
        { status: 200 }
      );
    }

    const origin = new URL(request.url).origin;
    const payload = {
      amount,
      email: body.email || undefined,
      userId: body.userId || 'lungobay-customer',
      externalId,
      redirectUrl: body.redirectUrl || `${origin}/checkout?fapshi=return&externalId=${encodeURIComponent(externalId)}`,
      message: body.message || `LUNGOBAY Escrow Order ${externalId}`,
      cardOnly: Boolean(body.cardOnly)
    };

    const result = await fapshiRequest('/initiate-pay', { method: 'POST', body: payload });
    if (!result.ok) {
      console.error('Fapshi initiate-pay failed:', result.status, result.data);
      metric('fapshi.payment.initiated', 1, { flow: 'initiate-pay', outcome: 'error' });
      return Response.json(
        { error: result.data?.message || 'Fapshi initiate-pay request failed', details: result.data },
        { status: result.status || 502 }
      );
    }

    await recordPaymentTx({
      transId: result.data.transId,
      externalId,
      amount,
      link: result.data.link,
      status: 'CREATED',
      mode: cfg.envName,
      dateInitiated: result.data.dateInitiated
    });

    metric('fapshi.payment.initiated', 1, { flow: 'initiate-pay', outcome: 'success' });
    return Response.json(
      {
        mode: cfg.envName,
        configured: true,
        transId: result.data.transId,
        link: result.data.link,
        dateInitiated: result.data.dateInitiated,
        externalId,
        status: 'CREATED',
        feeBreakdown
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi initiate-pay exception:', err);
    metric('fapshi.payment.initiated', 1, { flow: 'initiate-pay', outcome: 'error' });
    return Response.json({ error: 'Failed to initialize Fapshi payment' }, { status: 500 });
  } finally {
    metric('fapshi.payment.duration_ms', performance.now() - startedAt, { flow: 'initiate-pay' });
  }
}
