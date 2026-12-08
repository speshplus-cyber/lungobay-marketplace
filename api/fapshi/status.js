import { metric } from '@vercel/functions';
import { calculateFeeBreakdown, fapshiRequest, getFapshiConfig } from '../../lib/fapshi.js';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const transId = (url.searchParams.get('transId') || '').trim();
    if (!transId) {
      return Response.json({ error: 'transId query parameter is required' }, { status: 400 });
    }

    const cfg = getFapshiConfig();
    if (!cfg.configured || transId.startsWith('FAP-SIM-') || transId.startsWith('FAP-MOMO-')) {
      metric('fapshi.status.checked', 1, { outcome: 'simulated' });
      return Response.json(
        {
          mode: 'simulation',
          configured: cfg.configured,
          transId,
          status: 'SUCCESSFUL',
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
        { error: result.data?.message || 'Unable to fetch Fapshi payment status' },
        { status: result.status || 502 }
      );
    }

    const feeBreakdown = result.data?.amount ? calculateFeeBreakdown(result.data.amount, cfg.feePercent) : null;
    metric('fapshi.status.checked', 1, { outcome: 'success' });
    return Response.json({ ...result.data, feeBreakdown, configured: true }, { status: 200 });
  } catch (err) {
    console.error('Fapshi status exception:', err);
    return Response.json({ error: 'Failed to check Fapshi transaction status' }, { status: 500 });
  }
}
