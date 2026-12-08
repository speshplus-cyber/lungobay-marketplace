import { metric } from '@vercel/functions';
import { formatFCFA, getCollection, getSession, mutateCollection, parseSessionId } from '../lib/db.js';

export async function GET() {
  try {
    const disputes = await getCollection('disputes');
    return Response.json({ disputes }, { status: 200 });
  } catch (err) {
    console.error('Disputes GET error:', err);
    return Response.json({ error: 'Unable to load disputes' }, { status: 500 });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    const body = await request.json();
    const orderId = String(body.orderId || '').trim();
    const reason = String(body.reason || 'Damaged Product Received').trim();
    const notes = String(body.notes || '').trim();
    const files = Array.isArray(body.files) && body.files.length ? body.files : ['evidence_photo_01.jpg'];

    if (!orderId) {
      return Response.json({ error: 'orderId is required' }, { status: 400 });
    }

    const session = await getSession(sid);
    const orders = await getCollection('orders');
    const order = orders.find((o) => o.id === orderId) || orders[0];
    const amount = order ? order.amount : 34500;
    const caseId = '#DSP-2026-' + String(Math.floor(920 + Math.random() * 800));

    await mutateCollection('orders', (list) => {
      const target = list.find((o) => o.id === order?.id);
      if (target) {
        target.status = 'Disputed — Escrow Frozen';
        target.escrowState = `Escrow Hold: ${formatFCFA(amount)} frozen until resolved`;
      }
    });

    const newCase = {
      id: caseId,
      orderId: order ? order.id : orderId,
      reason,
      notes,
      amount,
      paymentMethod: order ? order.paymentMethod : 'MTN MoMo',
      customerName: session.customer.name,
      customerMeta: `${session.selectedCity || 'Douala'} • ${orders.filter((o) => o.belongsToCurrentUser).length} orders`,
      sellerName: order ? order.sellerName : 'Verified Seller',
      sellerMeta: 'Verified Seller • 4.8 ★',
      courierMeta: 'Courier: CamPost Express (#CP-77412)',
      deliveryNote: 'Dispute logged • Parcel inspection requested',
      evidenceImage: order ? order.image : '/assets/images/dispute_and_refund_centre.png',
      evidenceFiles: files,
      status: 'Under Investigation',
      adminStatus: 'Awaiting Admin Decision',
      adminNotes: 'New buyer protection claim opened; awaiting courier & seller statement.',
      history: 'Just now: Buyer opened claim • Escrow freeze verified.',
      messages: [
        {
          sender: 'LUNGOBAY Protection Specialist',
          time: 'Just now',
          text: `We have received your dispute for Order ${order ? order.id : orderId}. ${formatFCFA(amount)} remains safely locked in escrow.`
        }
      ]
    };

    await mutateCollection('disputes', (disputes) => {
      disputes.unshift(newCase);
    });

    metric('marketplace.disputes.submitted', 1, { outcome: 'success' });
    return Response.json({ ok: true, dispute: newCase }, { status: 201 });
  } catch (err) {
    console.error('Disputes POST error:', err);
    metric('marketplace.disputes.submitted', 1, { outcome: 'error' });
    return Response.json({ error: 'Unable to submit dispute' }, { status: 500 });
  } finally {
    metric('marketplace.disputes.duration_ms', performance.now() - startedAt);
  }
}

export async function PATCH(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const action = body?.action;
    const caseId = String(body.caseId || '').trim();

    if (action === 'message') {
      const text = String(body.text || '').trim();
      if (!caseId || !text) {
        return Response.json({ error: 'caseId and text are required' }, { status: 400 });
      }
      const updated = await mutateCollection('disputes', (disputes) => {
        const d = disputes.find((x) => x.id === caseId) || disputes[0];
        if (!d) return { __return: null };
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        d.messages.push({ sender: body.sender || 'Buyer', time: `${hh}:${mm}`, text });
        return { __return: d };
      });
      if (!updated) return Response.json({ error: 'Dispute not found' }, { status: 404 });
      metric('marketplace.disputes.action', 1, { action: 'message' });
      return Response.json({ ok: true, dispute: updated }, { status: 200 });
    }

    if (action === 'resolve') {
      const outcome = String(body.outcome || '').trim();
      const notes = String(body.notes || '').trim();
      if (!caseId || !outcome) {
        return Response.json({ error: 'caseId and outcome are required' }, { status: 400 });
      }

      const resolved = await mutateCollection('disputes', (disputes) => {
        const d = disputes.find((x) => x.id === caseId) || disputes[0];
        if (!d) return { __return: null };
        d.adminStatus = outcome;
        d.status = outcome;
        if (notes) d.adminNotes = notes;
        return { __return: d };
      });
      if (!resolved) return Response.json({ error: 'Dispute not found' }, { status: 404 });

      if (outcome.includes('Refund')) {
        await mutateCollection('orders', (orders) => {
          const order = orders.find((o) => o.id === resolved.orderId);
          if (order) {
            order.status = 'Refunded';
            order.escrowState = `${outcome} (${formatFCFA(resolved.amount)})`;
          }
        });
        await mutateCollection('ledger', (ledger) => {
          ledger.unshift({
            ref: 'RFD-' + Math.floor(11000 + Math.random() * 800) + '-LB',
            type: `Buyer Refund (${resolved.orderId})`,
            channel: resolved.paymentMethod,
            gross: outcome.includes('Partial') ? Math.round(resolved.amount * 0.5) : resolved.amount,
            commission: 0,
            status: 'Refunded',
            tone: 'neutral'
          });
        });
      } else if (outcome.includes('Payout')) {
        await mutateCollection('orders', (orders) => {
          const order = orders.find((o) => o.id === resolved.orderId);
          if (order) {
            order.status = 'Completed';
            order.escrowState = 'Seller Payout Released via Dispute Resolution';
          }
        });
        const commission = Math.round(resolved.amount * 0.08);
        await mutateCollection('ledger', (ledger) => {
          ledger.unshift({
            ref: 'PAY-' + Math.floor(44500 + Math.random() * 400) + '-LB',
            type: `Dispute Payout (${resolved.sellerName})`,
            channel: resolved.paymentMethod,
            gross: resolved.amount - commission,
            commission,
            status: 'Completed',
            tone: 'success'
          });
        });
      }

      metric('marketplace.disputes.action', 1, { action: 'resolve' });
      return Response.json({ ok: true, dispute: resolved }, { status: 200 });
    }

    return Response.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err) {
    console.error('Disputes PATCH error:', err);
    return Response.json({ error: 'Unable to update dispute' }, { status: 500 });
  } finally {
    metric('marketplace.disputes.patch_duration_ms', performance.now() - startedAt);
  }
}
