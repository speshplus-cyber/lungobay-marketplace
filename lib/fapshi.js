/**
 * Shared Fapshi API client, fee calculator, Cameroon MoMo validator, and DB sync.
 */

import { getPaymentTx, mutateCollection, recordPaymentTx } from './db.js';

export function getFapshiConfig({ usePayoutCreds = false } = {}) {
  const envName = process.env.APP_ENV || process.env.VERCEL_ENV || 'development';
  const defaultBase = envName === 'production' ? 'https://live.fapshi.com' : 'https://sandbox.fapshi.com';
  const baseUrl = (process.env.FAPSHI_BASE_URL || defaultBase).replace(/\/+$/, '');

  const apiUser = usePayoutCreds
    ? process.env.FAPSHI_PAYOUT_API_USER || process.env.FAPSHI_API_USER || ''
    : process.env.FAPSHI_API_USER || '';
  const apiKey = usePayoutCreds
    ? process.env.FAPSHI_PAYOUT_API_KEY || process.env.FAPSHI_API_KEY || ''
    : process.env.FAPSHI_API_KEY || '';

  const feePercent = Number(process.env.ESCROW_FEE_PERCENT || '8.0');
  const webhookUrl = process.env.FAPSHI_WEBHOOK_URL || '';

  return {
    envName,
    baseUrl,
    apiUser,
    apiKey,
    configured: Boolean(apiUser && apiKey),
    feePercent: Number.isFinite(feePercent) ? feePercent : 8.0,
    webhookUrl
  };
}

/**
 * Normalize Cameroon phone number to Fapshi 9-digit local format (6XXXXXXXX).
 */
export function normalizeCameroonPhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.startsWith('237') && digits.length === 12) {
    return digits.slice(3);
  }
  return digits;
}

export function isValidCameroonMobilePhone(normalized) {
  return /^6\d{8}$/.test(normalized);
}

/**
 * Detect likely Cameroon Mobile Money carrier from normalized 9-digit number.
 */
export function detectCameroonMobileOperator(normalized) {
  if (!isValidCameroonMobilePhone(normalized)) return null;
  if (/^6(7|50|51|52|53|54|80|81|82|83|84)/.test(normalized)) return 'mobile money';
  if (/^6(9|55|56|57|58|59|85|86|87|88|89)/.test(normalized)) return 'orange money';
  return 'mobile money';
}

/**
 * Compute platform escrow commission & seller net payout in FCFA.
 */
export function calculateFeeBreakdown(grossAmount, feePercent = 8.0) {
  const gross = Math.round(Number(grossAmount) || 0);
  const rate = Number.isFinite(Number(feePercent)) ? Number(feePercent) : 8.0;
  const platformFee = Math.round((gross * rate) / 100);
  const sellerNet = Math.max(0, gross - platformFee);
  return {
    currency: 'XAF',
    grossAmount: gross,
    feePercent: rate,
    platformFee,
    sellerNet
  };
}

export function mapPaymentMethodToFapshiMedium(methodLabel = '') {
  const m = methodLabel.toLowerCase();
  if (m.includes('orange')) return 'orange money';
  if (m.includes('mtn') || m.includes('momo') || m.includes('mobile')) return 'mobile money';
  return null;
}

export async function fapshiRequest(path, { method = 'GET', body, usePayoutCreds = false } = {}) {
  const cfg = getFapshiConfig({ usePayoutCreds });
  if (!cfg.configured) {
    return { ok: false, status: 503, configured: false, data: { message: 'Fapshi credentials not configured' } };
  }

  const headers = {
    apiuser: cfg.apiUser,
    apikey: cfg.apiKey,
    'Content-Type': 'application/json'
  };

  const res = await fetch(`${cfg.baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  let data = {};
  try {
    data = await res.json();
  } catch (_) {
    data = { message: res.statusText };
  }

  return {
    ok: res.ok,
    status: res.status,
    configured: true,
    data
  };
}

/**
 * Persist updated Fapshi status into payment record, order, and ledger.
 */
export async function syncFapshiStatusToDb({ transId, externalId, status, amount, medium }) {
  const upperStatus = String(status || '').toUpperCase();
  if (!transId && !externalId) return null;

  const existingTx = await getPaymentTx({ transId, externalId });
  const resolvedTransId = transId || existingTx?.transId;
  const resolvedExternalId = externalId || existingTx?.externalId;

  if (resolvedTransId) {
    await recordPaymentTx({
      ...(existingTx || {}),
      transId: resolvedTransId,
      externalId: resolvedExternalId,
      amount: amount || existingTx?.amount,
      medium: medium || existingTx?.medium,
      status: upperStatus
    });
  }

  let matchedOrder = null;
  if (upperStatus === 'SUCCESSFUL' || upperStatus === 'FAILED' || upperStatus === 'EXPIRED') {
    matchedOrder = await mutateCollection('orders', (orders) => {
      const order = orders.find(
        (o) =>
          (resolvedTransId && o.paymentRef === resolvedTransId) ||
          (resolvedExternalId && (o.externalId === resolvedExternalId || o.id === resolvedExternalId))
      );
      if (!order) return { __return: null };
      order.fapshiStatus = upperStatus;
      if (upperStatus === 'SUCCESSFUL') {
        if (order.status !== 'Completed') {
          order.status = 'Payment Secured — Awaiting Fulfilment';
          order.trackingStage = Math.max(order.trackingStage || 1, 2);
        }
        order.escrowState = `Escrow Confirmed (${order.paymentMethod})`;
      } else {
        order.status = `Payment ${upperStatus} — Cancelled`;
        order.escrowState = `MoMo Payment ${upperStatus}`;
      }
      return { __return: order };
    });

    await mutateCollection('ledger', (ledger) => {
      const row = ledger.find(
        (l) =>
          (resolvedTransId && l.transId === resolvedTransId) ||
          (matchedOrder?.ledgerRef && l.ref === matchedOrder.ledgerRef)
      );
      if (row) {
        if (upperStatus === 'SUCCESSFUL') {
          row.status = 'Escrow Locked';
          row.tone = 'warning';
        } else {
          row.status = upperStatus === 'EXPIRED' ? 'Expired' : 'Failed';
          row.tone = 'error';
        }
      }
    });
  }

  return matchedOrder;
}
