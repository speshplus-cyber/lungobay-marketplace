/**
 * Shared Fapshi API client, fee calculator, and Cameroon phone normalizer.
 */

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
