import { metric } from '@vercel/functions';
import {
  getCollection,
  getPaymentTx,
  getSession,
  mutateCollection,
  parseSessionId,
  recordPaymentTx,
  storageMode
} from '../../lib/db.js';
import {
  calculateFeeBreakdown,
  detectCameroonMobileOperator,
  fapshiRequest,
  getFapshiConfig,
  isValidCameroonMobilePhone,
  mapPaymentMethodToFapshiMedium,
  normalizeCameroonPhone,
  syncFapshiStatusToDb
} from '../../lib/fapshi.js';

function resolveAction(request) {
  const url = new URL(request.url);
  const qAction = url.searchParams.get('action');
  if (qAction) return qAction.toLowerCase();
  const parts = url.pathname.split('/').filter(Boolean);
  return (parts[parts.length - 1] || '').toLowerCase();
}

async function handleConfig() {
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
}

async function handleStatus(request) {
  const startedAt = performance.now();
  try {
    const url = new URL(request.url);
    let transId = (url.searchParams.get('transId') || '').trim();
    const externalId = (url.searchParams.get('externalId') || '').trim();

    let savedTx = null;
    if (!transId && externalId) {
      savedTx = await getPaymentTx({ externalId });
      transId = savedTx?.transId || '';
    } else if (transId) {
      savedTx = await getPaymentTx({ transId });
    }

    if (!transId) {
      return Response.json({ error: 'transId or known externalId query parameter is required' }, { status: 400 });
    }

    const cfg = getFapshiConfig();
    if (!cfg.configured || transId.startsWith('FAP-SIM-') || transId.startsWith('FAP-MOMO-')) {
      metric('fapshi.status.checked', 1, { outcome: 'simulated' });
      const order = await syncFapshiStatusToDb({ transId, externalId, status: 'SUCCESSFUL' });
      return Response.json(
        {
          mode: 'simulation',
          configured: cfg.configured,
          transId,
          externalId: externalId || savedTx?.externalId || null,
          status: 'SUCCESSFUL',
          order,
          dateConfirmed: new Date().toISOString()
        },
        { status: 200 }
      );
    }

    const result = await fapshiRequest(`/payment-status/${encodeURIComponent(transId)}`, { method: 'GET' });
    if (!result.ok) {
      console.error('Fapshi payment-status error:', result.status, result.data);
      metric('fapshi.status.checked', 1, { outcome: 'error' });
      return Response.json(
        { error: result.data?.message || 'Unable to fetch Fapshi payment status', details: result.data },
        { status: result.status || 502 }
      );
    }

    const feeBreakdown = result.data?.amount ? calculateFeeBreakdown(result.data.amount, cfg.feePercent) : null;
    const syncedOrder = await syncFapshiStatusToDb({
      transId,
      externalId: result.data?.externalId || externalId || savedTx?.externalId,
      status: result.data?.status,
      amount: result.data?.amount,
      medium: result.data?.medium
    });

    metric('fapshi.status.checked', 1, { outcome: 'success' });
    return Response.json(
      {
        ...result.data,
        mode: cfg.envName,
        feeBreakdown,
        configured: true,
        order: syncedOrder || null
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Fapshi status exception:', err);
    return Response.json({ error: 'Failed to check Fapshi transaction status' }, { status: 500 });
  } finally {
    metric('fapshi.status.duration_ms', performance.now() - startedAt);
  }
}

async function handleDirectPay(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    const session = await getSession(sid);
    if (!session.authenticated || !session.userId) {
      metric('fapshi.payment.initiated', 1, { flow: 'direct-pay', outcome: 'unauthorized' });
      return Response.json(
        { error: 'Account required: please create an account or sign in before making a payment.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }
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

async function handleInitiatePay(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    const session = await getSession(sid);
    if (!session.authenticated || !session.userId) {
      metric('fapshi.payment.initiated', 1, { flow: 'initiate-pay', outcome: 'unauthorized' });
      return Response.json(
        { error: 'Account required: please create an account or sign in before making a payment.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }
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

async function handlePayout(request) {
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

async function handleWebhook(request) {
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

export async function GET(request) {
  const action = resolveAction(request);
  if (action === 'config') return handleConfig();
  if (action === 'status') return handleStatus(request);
  return Response.json({ error: `Unsupported GET fapshi action: ${action}` }, { status: 404 });
}

export async function POST(request) {
  const action = resolveAction(request);
  if (action === 'direct-pay') return handleDirectPay(request);
  if (action === 'initiate-pay') return handleInitiatePay(request);
  if (action === 'payout') return handlePayout(request);
  if (action === 'webhook') return handleWebhook(request);
  return Response.json({ error: `Unsupported POST fapshi action: ${action}` }, { status: 404 });
}
