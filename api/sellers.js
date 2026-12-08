import { metric } from '@vercel/functions';
import { getCollection, mutateCollection } from '../lib/db.js';

export async function GET() {
  try {
    const [sellers, applications] = await Promise.all([
      getCollection('sellers'),
      getCollection('applications')
    ]);
    return Response.json({ sellers, applications }, { status: 200 });
  } catch (err) {
    console.error('Sellers GET error:', err);
    return Response.json({ error: 'Unable to load sellers' }, { status: 500 });
  }
}

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const businessName = String(body.businessName || '').trim();
    if (!businessName) {
      return Response.json({ error: 'businessName is required' }, { status: 400 });
    }

    const newApp = {
      id: Date.now(),
      businessName,
      ownerName: String(body.ownerName || 'Store Owner').trim(),
      cityRegion: String(body.cityRegion || 'Cameroon').trim(),
      docs: 'RCCM • NIU • CNI • Payout Verified',
      cni: String(body.cni || '').trim(),
      rccm: String(body.rccm || '').trim(),
      momo: String(body.momo || '').trim(),
      om: String(body.om || '').trim(),
      status: 'Under Review'
    };

    await mutateCollection('applications', (apps) => {
      apps.unshift(newApp);
    });

    metric('marketplace.sellers.applied', 1, { outcome: 'success' });
    return Response.json({ ok: true, application: newApp }, { status: 201 });
  } catch (err) {
    console.error('Seller application error:', err);
    metric('marketplace.sellers.applied', 1, { outcome: 'error' });
    return Response.json({ error: 'Unable to submit seller application' }, { status: 500 });
  } finally {
    metric('marketplace.sellers.duration_ms', performance.now() - startedAt);
  }
}

export async function PATCH(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();
    const appId = body.appId;
    const status = String(body.status || '').trim();
    if (!appId || !status) {
      return Response.json({ error: 'appId and status are required' }, { status: 400 });
    }

    const updatedApp = await mutateCollection('applications', (apps) => {
      const app = apps.find((a) => String(a.id) === String(appId));
      if (!app) return { __return: null };
      app.status = status;
      return { __return: app };
    });

    if (!updatedApp) {
      return Response.json({ error: 'Seller application not found' }, { status: 404 });
    }

    if (status === 'Verified') {
      await mutateCollection('sellers', (sellers) => {
        const exists = sellers.some(
          (s) => s.name.toLowerCase() === updatedApp.businessName.toLowerCase()
        );
        if (!exists) {
          const initials = updatedApp.businessName
            .split(/\s+/)
            .slice(0, 2)
            .map((w) => w[0] || '')
            .join('')
            .toUpperCase();
          sellers.push({
            id: 'seller-' + updatedApp.id,
            initials: initials || 'LB',
            name: updatedApp.businessName,
            location: updatedApp.cityRegion,
            specialty: 'Verified Merchant',
            rating: 5.0,
            reviewsCount: 1,
            verified: true,
            momoPhone: updatedApp.momo || '+237 677 00 00 00',
            orangePhone: updatedApp.om || ''
          });
        }
      });
    }

    metric('marketplace.sellers.reviewed', 1, { status });
    return Response.json({ ok: true, application: updatedApp }, { status: 200 });
  } catch (err) {
    console.error('Seller review error:', err);
    return Response.json({ error: 'Unable to update seller status' }, { status: 500 });
  } finally {
    metric('marketplace.sellers.patch_duration_ms', performance.now() - startedAt);
  }
}
