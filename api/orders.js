import { metric } from '@vercel/functions';
import {
  formatFCFA,
  getCollection,
  getSession,
  mutateCollection,
  parseSessionId,
  recordPaymentTx,
  saveSession,
  sessionCookieHeader
} from '../lib/db.js';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const orderId = url.searchParams.get('orderId');
    const orders = await getCollection('orders');
    if (orderId) {
      const order = orders.find((o) => o.id === orderId || o.trackingId === orderId);
      if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });
      return Response.json({ order }, { status: 200 });
    }
    return Response.json({ orders }, { status: 200 });
  } catch (err) {
    console.error('Orders GET error:', err);
    return Response.json({ error: 'Unable to fetch orders' }, { status: 500 });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const { sid } = parseSessionId(request);
    let body = {};
    try {
      body = await request.json();
    } catch (_) {
      return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
    }

    const session = await getSession(sid);
    if (!session.authenticated || !session.userId || !session.customer) {
      metric('marketplace.orders.created', 1, { outcome: 'unauthorized' });
      return Response.json(
        { error: 'Account required: please create an account or sign in before making a purchase.', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) {
      return Response.json({ error: 'Cannot create order with empty basket' }, { status: 400 });
    }

    const products = await getCollection('products');
    const resolvedItems = items
      .map((it) => {
        const pid = it.productId || it.product?.id;
        const prod = products.find((p) => p.id === pid) || it.product;
        const qty = Math.max(1, Math.round(Number(it.qty) || 1));
        return prod ? { product: prod, qty } : null;
      })
      .filter(Boolean);

    if (!resolvedItems.length) {
      return Response.json({ error: 'Valid products required to place order' }, { status: 400 });
    }

    const city = body.city || session.selectedCity || 'Douala';
    const shippingMethod = body.shippingMethod || 'LUNGOBAY Express Courier';
    const shippingFee = Math.max(0, Math.round(Number(body.shippingFee) || 0));
    const paymentMethod = body.paymentMethod || 'MTN Mobile Money';
    const subtotal = resolvedItems.reduce((s, it) => s + Number(it.product.price) * it.qty, 0);
    const total = subtotal + shippingFee;
    const primary = resolvedItems[0].product;
    const totalQty = resolvedItems.reduce((s, it) => s + it.qty, 0);
    const titleSummary =
      resolvedItems.length > 1 ? `${primary.shortTitle} (+${resolvedItems.length - 1} more)` : primary.title;

    const orderNum = body.orderId || '#LB-2026-' + String(Math.floor(85209 + Math.random() * 700));
    const trackingId = 'LB-TRK-' + String(Math.floor(774300 + Math.random() * 600));
    const transId =
      body.transId ||
      (paymentMethod.includes('MTN')
        ? 'MOMO-CM-'
        : paymentMethod.includes('Orange')
          ? 'OM-CM-'
          : 'CARD-CM-') + String(Math.floor(992841 + Math.random() * 5000));

    const fapshiStatus = String(body.fapshiStatus || 'PENDING').toUpperCase();
    const feeRate = Number(process.env.ESCROW_FEE_PERCENT || '8.0');
    const commission = Math.round((total * feeRate) / 100);
    const ledgerRef = 'TXN-' + String(Math.floor(98500 + Math.random() * 400)) + '-LB';

    const newOrder = {
      id: orderNum,
      trackingId,
      externalId: body.externalId || null,
      productId: primary.id,
      productTitle: titleSummary,
      image: primary.image,
      sellerId: primary.sellerId,
      sellerName: primary.sellerName,
      customerName: body.customerName || session.customer.name,
      customerLocation: `${city}, Cameroon`,
      placedDate: '08 Dec 2026',
      expectedDelivery:
        '10 Dec 2026 (' + (shippingMethod.includes('Pickup') ? 'Akwa Hub Pickup' : city + ' Express') + ')',
      amount: total,
      qty: totalQty,
      paymentMethod,
      paymentAccount: body.paymentAccount || session.customer.phone,
      paymentRef: transId,
      fapshiStatus,
      fapshiMode: body.fapshiMode || 'production',
      ledgerRef,
      courierCompany: 'CamPost Express',
      courierAgent: 'Rodrigue N. • +237 655 19 44 02',
      status: fapshiStatus === 'SUCCESSFUL' ? 'Payment Secured — Awaiting Fulfilment' : `Awaiting MoMo Prompt (${fapshiStatus})`,
      escrowState: `Escrow Protected (${paymentMethod} • ${fapshiStatus})`,
      trackingStage: fapshiStatus === 'SUCCESSFUL' ? 2 : 1,
      belongsToCurrentUser: true,
      userId: session.userId,
      customerEmail: session.customer.email,
      sessionId: sid,
      shippingAddress: body.addressLine || session.customer.address
    };

    await mutateCollection('orders', (orders) => {
      orders.unshift(newOrder);
    });

    await mutateCollection('parcels', (parcels) => {
      parcels.unshift({
        trackingId,
        orderId: orderNum,
        seller: primary.sellerName,
        destination: `${city}, Cameroon`,
        status: 'Awaiting Pickup',
        stage: newOrder.trackingStage
      });
    });

    await mutateCollection('ledger', (ledger) => {
      ledger.unshift({
        ref: ledgerRef,
        transId,
        type: `Escrow Hold (${orderNum})`,
        channel: paymentMethod,
        gross: total,
        commission,
        status: fapshiStatus === 'SUCCESSFUL' ? 'Escrow Locked' : fapshiStatus,
        tone: fapshiStatus === 'SUCCESSFUL' ? 'warning' : 'neutral'
      });
    });

    await mutateCollection('sellers', (sellers) => {
      const seller = sellers.find((s) => s.id === primary.sellerId);
      if (seller && typeof seller.awaitingEscrow === 'number') {
        seller.awaitingEscrow += total;
        seller.totalOrders = (seller.totalOrders || 0) + 1;
        seller.pendingOrders = (seller.pendingOrders || 0) + 1;
      }
    });

    await recordPaymentTx({
      transId,
      externalId: body.externalId || orderNum,
      orderId: orderNum,
      ledgerRef,
      amount: total,
      medium: paymentMethod,
      status: fapshiStatus,
      mode: newOrder.fapshiMode
    });

    if (body.clearCart !== false) {
      session.cart = [];
    }
    session.customer.notifications = Array.isArray(session.customer.notifications)
      ? session.customer.notifications
      : [];
    session.customer.notifications.unshift({
      id: 'n-' + Date.now(),
      title: `Order ${orderNum} Initiated (${transId})`,
      text: `${formatFCFA(total)} protected via ${paymentMethod}. Tracking ID: ${trackingId}.`,
      time: 'Just now',
      unread: true
    });
    await saveSession(sid, session);

    metric('marketplace.orders.created', 1, { outcome: 'success', method: paymentMethod });
    return Response.json(
      { ok: true, order: newOrder, cart: session.cart },
      { status: 201, headers: { 'Set-Cookie': sessionCookieHeader(sid) } }
    );
  } catch (err) {
    console.error('Order creation error:', err);
    metric('marketplace.orders.created', 1, { outcome: 'error' });
    return Response.json({ error: 'Failed to create order' }, { status: 500 });
  } finally {
    metric('marketplace.orders.duration_ms', performance.now() - startedAt);
  }
}

export async function PATCH(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const action = body?.action;

    if (action === 'confirm_delivery') {
      const orderId = String(body.orderId || '').trim();
      const updatedOrder = await mutateCollection('orders', (orders) => {
        const order = orders.find((o) => o.id === orderId);
        if (!order || order.status === 'Completed') return { __return: null };
        order.status = 'Completed';
        order.deliveredDate = order.deliveredDate || '08 Dec 2026';
        order.escrowState = `Payment Released to Seller (${order.paymentMethod})`;
        order.trackingStage = 8;
        return { __return: order };
      });
      if (!updatedOrder) {
        return Response.json({ error: 'Order not found or already completed' }, { status: 404 });
      }

      const commission = Math.round(updatedOrder.amount * (Number(process.env.ESCROW_FEE_PERCENT || '8.0') / 100));
      const netPayout = updatedOrder.amount - commission;

      await mutateCollection('sellers', (sellers) => {
        const seller = sellers.find((s) => s.id === updatedOrder.sellerId) || sellers[0];
        if (seller && typeof seller.availableEscrow === 'number') {
          seller.availableEscrow += netPayout;
          seller.awaitingEscrow = Math.max(0, (seller.awaitingEscrow || 0) - updatedOrder.amount);
          seller.commissions = (seller.commissions || 0) + commission;
          seller.totalRevenue = (seller.totalRevenue || 0) + updatedOrder.amount;
          seller.completedOrders = (seller.completedOrders || 0) + 1;
          seller.pendingOrders = Math.max(0, (seller.pendingOrders || 0) - 1);
        }
      });

      await mutateCollection('ledger', (ledger) => {
        ledger.unshift({
          ref: 'PAY-' + Math.floor(44300 + Math.random() * 500) + '-LB',
          type: `Escrow Release (${updatedOrder.sellerName})`,
          channel: updatedOrder.paymentMethod,
          gross: netPayout,
          commission,
          status: 'Completed',
          tone: 'success'
        });
      });

      metric('marketplace.orders.confirmed', 1, { outcome: 'success' });
      return Response.json({ ok: true, order: updatedOrder }, { status: 200 });
    }

    if (action === 'advance_tracking') {
      const targetId = String(body.trackingIdOrOrderId || '').trim();
      const targetStage = Number(body.targetStage || 6);
      const statusText = String(body.statusText || 'Out for Delivery');

      const updatedOrder = await mutateCollection('orders', (orders) => {
        const order = orders.find((o) => o.id === targetId || o.trackingId === targetId);
        if (!order) return { __return: null };
        order.trackingStage = targetStage;
        order.status = statusText;
        if (targetStage >= 7 && !order.deliveredDate) {
          order.deliveredDate = '08 Dec 2026';
        }
        return { __return: order };
      });

      await mutateCollection('parcels', (parcels) => {
        const parcel = parcels.find((p) => p.trackingId === targetId || p.orderId === targetId);
        if (parcel) {
          parcel.stage = targetStage;
          parcel.status = statusText === 'Delivered — Awaiting Confirmation' ? 'Delivered' : statusText;
        }
      });

      metric('marketplace.tracking.updated', 1, { outcome: 'success' });
      return Response.json({ ok: true, order: updatedOrder }, { status: 200 });
    }

    return Response.json({ error: `Unsupported action: ${action}` }, { status: 400 });
  } catch (err) {
    console.error('Orders PATCH error:', err);
    return Response.json({ error: 'Unable to update order' }, { status: 500 });
  } finally {
    metric('marketplace.orders.patch_duration_ms', performance.now() - startedAt);
  }
}
