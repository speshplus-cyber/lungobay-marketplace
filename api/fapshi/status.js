import { metric } from '@vercel/functions';
import { getPaymentTx } from '../../lib/db.js';
import {
  calculateFeeBreakdown,
  fapshiRequest,
  getFapshiConfig,
  syncFapshiStatusToDb
} from '../../lib/fapshi.js';

export async function GET(request) {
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
