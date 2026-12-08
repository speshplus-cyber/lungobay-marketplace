import { metric } from '@vercel/functions';
import {
  calculateFeeBreakdown,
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
    const grossAmount = Math.round(Number(body.amount) || 0);
    const phone = normalizeCameroonPhone(body.phone);
    const medium = mapPaymentMethodToFapshiMedium(body.medium || 'mobile money') || 'mobile money';
    const deductFee = body.deductPlatformFee !== false;

    if (grossAmount < 100) {
      return Response.json({ error: 'Minimum payout amount is 100 FCFA.' }, { status: 400 });
    }
    if (!isValidCameroonMobilePhone(phone)) {
      return Response.json({ error: 'Valid 9-digit Cameroon mobile number required for payout.' }, { status: 400 });
    }

    const cfg = getFapshiConfig({ usePayoutCreds: true });
    const feeBreakdown = calculateFeeBreakdown(grossAmount, cfg.feePercent);
    const payoutAmount = deductFee ? feeBreakdown.sellerNet : grossAmount;
    const externalId = String(body.externalId || `PAY-${Date.now()}`).replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 100);

    if (!cfg.configured) {
      metric('fapshi.payout.processed', 1, { outcome: 'simulated' });
      return Response.json(
        {
          mode: 'simulation',
          configured: false,
          transId: `FAP-PAY-${Math.floor(100000 + Math.random() * 899999)}`,
          externalId,
          payoutAmount,
          medium,
          phone,
          status: 'SUCCESSFUL',
          message: 'Fapshi payout credentials not configured yet; simulated seller payout recorded.',
          feeBreakdown
        },
        { status: 200 }
      );
    }

    const payload = {
      amount: payoutAmount,
      phone,
      medium,
      name: body.name || 'LUNGOBAY Verified Seller',
      email: body.email || undefined,
      userId: body.userId || 'lungobay-seller',
      externalId,
      message: body.message || `LUNGOBAY Escrow Seller Payout ${externalId}`
    };

    const result = await fapshiRequest('/payout', { method: 'POST', body: payload, usePayoutCreds: true });
    if (!result.ok) {
      console.error('Fapshi payout error:', result.status, result.data);
      metric('fapshi.payout.processed', 1, { outcome: 'error' });
      return Response.json(
        { error: result.data?.message || 'Fapshi payout failed', details: result.data },
        { status: result.status || 502 }
      );
    }

    metric('fapshi.payout.processed', 1, { outcome: 'success' });
    return Response.json(
      {
        mode: cfg.envName,
        configured: true,
        transId: result.data.transId,
        externalId,
        payoutAmount,
        medium,
        phone,
        status: result.data.status || 'SUCCESSFUL',
        feeBreakdown
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi payout exception:', err);
    metric('fapshi.payout.processed', 1, { outcome: 'error' });
    return Response.json({ error: 'Failed to process Fapshi seller payout' }, { status: 500 });
  } finally {
    metric('fapshi.payout.duration_ms', performance.now() - startedAt);
  }
}
