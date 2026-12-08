import { metric } from '@vercel/functions';
import { getCollection, mutateCollection, recordPaymentTx } from '../../lib/db.js';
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
    const sellerId = String(body.sellerId || 'douala-tech-hub').trim();
    const sellers = await getCollection('sellers');
    const seller = sellers.find((s) => s.id === sellerId) || sellers[0];

    const requestedAmount = Math.round(Number(body.amount) || 0);
    const grossAmount = requestedAmount > 0 ? requestedAmount : Math.round(Number(seller?.availableEscrow) || 0);
    const phone = normalizeCameroonPhone(body.phone || seller?.momoPhone);
    const detected = detectCameroonMobileOperator(phone);
    const medium = mapPaymentMethodToFapshiMedium(body.medium || '') || detected || 'mobile money';
    const deductFee = body.deductPlatformFee === true;

    if (grossAmount < 100) {
      return Response.json({ error: 'No available escrow balance (>= 100 FCFA) ready for payout.' }, { status: 400 });
    }
    if (!isValidCameroonMobilePhone(phone)) {
      return Response.json({ error: 'Valid 9-digit Cameroon mobile number required for payout.' }, { status: 400 });
    }

    const cfg = getFapshiConfig({ usePayoutCreds: true });
    const feeBreakdown = calculateFeeBreakdown(grossAmount, cfg.feePercent);
    const payoutAmount = deductFee ? feeBreakdown.sellerNet : grossAmount;
    const externalId = String(body.externalId || `PAY-${Date.now()}`).replace(/[^a-zA-Z0-9\-_]/g, '').slice(0, 100);
    const channelLabel = medium === 'orange money' ? 'Orange Money (Fapshi)' : 'MTN Mobile Money (Fapshi)';

    let transId = '';
    let txStatus = 'SUCCESSFUL';
    let mode = cfg.envName;

    if (!cfg.configured) {
      transId = `FAP-PAY-${Math.floor(100000 + Math.random() * 899999)}`;
      mode = 'simulation';
      metric('fapshi.payout.processed', 1, { outcome: 'simulated' });
    } else {
      const payload = {
        amount: payoutAmount,
        phone,
        medium,
        name: body.name || seller?.name || 'LUNGOBAY Verified Seller',
        email: body.email || undefined,
        userId: seller?.id || 'lungobay-seller',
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

      transId = result.data.transId;
      txStatus = result.data.status || 'SUCCESSFUL';
      metric('fapshi.payout.processed', 1, { outcome: 'success' });
    }

    await mutateCollection('sellers', (list) => {
      const target = list.find((s) => s.id === seller?.id);
      if (target) {
        target.availableEscrow = Math.max(0, (target.availableEscrow || 0) - grossAmount);
        target.totalPayouts = (target.totalPayouts || 0) + payoutAmount;
      }
    });

    const ledgerRef = 'PAY-' + Math.floor(44600 + Math.random() * 400) + '-LB';
    await mutateCollection('ledger', (ledger) => {
      ledger.unshift({
        ref: ledgerRef,
        transId,
        type: `Seller Payout (${seller?.name || 'Verified Seller'})`,
        channel: channelLabel,
        gross: payoutAmount,
        commission: deductFee ? feeBreakdown.platformFee : 0,
        status: 'Completed',
        tone: 'success'
      });
    });

    await recordPaymentTx({
      transId,
      externalId,
      ledgerRef,
      amount: payoutAmount,
      medium,
      phone,
      status: txStatus,
      mode
    });

    return Response.json(
      {
        ok: true,
        mode,
        configured: cfg.configured,
        transId,
        externalId,
        payoutAmount,
        medium,
        phone,
        status: txStatus,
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
