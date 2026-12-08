import { metric } from '@vercel/functions';
import { recordPaymentTx } from '../../lib/db.js';
import {
  calculateFeeBreakdown,
  detectCameroonMobileOperator,
  fapshiRequest,
  getFapshiConfig,
  isValidCameroonMobilePhone,
  mapPaymentMethodToFapshiMedium,
  normalizeCameroonPhone
} from '../../lib/fapshi.js';

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const amount = Math.round(Number(body.amount) || 0);
    const phone = normalizeCameroonPhone(body.phone);
    const detected = detectCameroonMobileOperator(phone);
    const medium = mapPaymentMethodToFapshiMedium(body.medium || body.paymentMethod || '') || detected || 'mobile money';

    if (amount < 100) {
      return Response.json({ error: 'Minimum Fapshi payment is 100 FCFA.' }, { status: 400 });
    }
    if (!isValidCameroonMobilePhone(phone)) {
      return Response.json({ error: 'Enter a valid 9-digit Cameroon mobile number (e.g. 677421890).' }, { status: 400 });
    }

    const cfg = getFapshiConfig();
    const feeBreakdown = calculateFeeBreakdown(amount, cfg.feePercent);
    const externalId = String(body.externalId || `LB-${Date.now()}`).replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 100);

    if (!cfg.configured) {
      const transId = `FAP-MOMO-${Math.floor(100000 + Math.random() * 899999)}`;
      await recordPaymentTx({ transId, externalId, amount, medium, phone, status: 'PENDING', mode: 'simulation' });
      metric('fapshi.payment.initiated', 1, { flow: 'direct-pay', outcome: 'simulated' });
      return Response.json(
        {
          mode: 'simulation',
          configured: false,
          transId,
          externalId,
          medium,
          detectedOperator: detected,
          phone,
          status: 'PENDING',
          message: 'Fapshi API credentials not configured yet; simulated mobile money prompt triggered.',
          feeBreakdown
        },
        { status: 200 }
      );
    }

    const payload = {
      amount,
      phone,
      medium,
      name: body.name || 'LUNGOBAY Customer',
      email: body.email || undefined,
      userId: body.userId || 'lungobay-customer',
      externalId,
      message: body.message || `LUNGOBAY Escrow Order ${externalId}`
    };

    const result = await fapshiRequest('/direct-pay', { method: 'POST', body: payload });
    if (!result.ok) {
      console.error('Fapshi direct-pay failed:', result.status, result.data);
      metric('fapshi.payment.initiated', 1, { flow: 'direct-pay', outcome: 'error' });
      return Response.json(
        { error: result.data?.message || 'Fapshi direct-pay failed', details: result.data },
        { status: result.status || 502 }
      );
    }

    await recordPaymentTx({
      transId: result.data.transId,
      externalId,
      amount,
      medium,
      phone,
      status: 'PENDING',
      mode: cfg.envName,
      dateInitiated: result.data.dateInitiated
    });

    metric('fapshi.payment.initiated', 1, { flow: 'direct-pay', outcome: 'success' });
    return Response.json(
      {
        mode: cfg.envName,
        configured: true,
        transId: result.data.transId,
        dateInitiated: result.data.dateInitiated,
        externalId,
        medium,
        detectedOperator: detected,
        phone,
        status: 'PENDING',
        message: result.data.message || 'MoMo USSD prompt sent to customer phone. Approve with your PIN.',
        feeBreakdown
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi direct-pay exception:', err);
    metric('fapshi.payment.initiated', 1, { flow: 'direct-pay', outcome: 'error' });
    return Response.json({ error: 'Failed to trigger Fapshi mobile money prompt' }, { status: 500 });
  } finally {
    metric('fapshi.payment.duration_ms', performance.now() - startedAt, { flow: 'direct-pay' });
  }
}
