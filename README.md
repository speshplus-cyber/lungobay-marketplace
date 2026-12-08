# LUNGOBAY — Multi-Vendor Marketplace Platform

Cameroon-first bilingual (**English & French**, auto-detected from the visitor's browser language) multi-vendor e-commerce marketplace featuring **Fapshi** payment & fee processing, buyer escrow protection, CamPost Express delivery tracking, dispute mediation, seller onboarding, Seller Central, and an Administration Control Panel.

## Pages

- `index.html` — Customer Marketplace Homepage
- `catalog.html` — Product Listing & Multi-Facet Search
- `product.html` — Product Details, Reviews & Q&A
- `checkout.html` — Fapshi Escrow Checkout & Confirmation
- `account.html` — Customer Account Dashboard
- `tracking.html` — Delivery & Order Tracking + CamPost Express Partner Portal
- `disputes.html` — Buyer Protection Dispute & Admin Resolution Centre
- `seller-register.html` — Seller Registration & Business Verification
- `seller.html` — Seller Central Dashboard & Escrow Wallet
- `admin.html` — Marketplace Administration & Escrow Reconciliation Dashboard

## Fapshi Backend API Routes (Vercel Functions)

- `GET /api/fapshi/config` — Public payment & platform fee configuration
- `POST /api/fapshi/direct-pay` — Triggers direct MTN Mobile Money / Orange Money payment prompt via Fapshi
- `POST /api/fapshi/initiate-pay` — Creates a Fapshi hosted checkout link (Visa/Mastercard & Mobile Money)
- `GET /api/fapshi/status?transId=...` — Queries Fapshi transaction status + 8% fee breakdown
- `POST /api/fapshi/payout` — Disburses seller escrow net payouts via Fapshi Payout API
- `POST /api/fapshi/webhook` — Receives Fapshi transaction status webhook events

## Vercel Environment Variables

Pre-configured non-secret variables:
- `APP_NAME=LUNGOBAY`, `APP_CURRENCY=FCFA`, `APP_COUNTRY=CM`, `ESCROW_FEE_PERCENT=8.0`
- `APP_ENV` (`production` / `preview` / `development`)
- `FAPSHI_BASE_URL` (`https://live.fapshi.com` for Production, `https://sandbox.fapshi.com` for Preview/Development)
- `FAPSHI_WEBHOOK_URL=https://lungobay-marketplace.vercel.app/api/fapshi/webhook`

Add your secret Fapshi credentials in **Vercel Project Settings → Environment Variables** (as **Secret** / **Sensitive**):
- `FAPSHI_API_USER` — Fapshi collection service `apiuser`
- `FAPSHI_API_KEY` — Fapshi collection service `apikey`
- `FAPSHI_PAYOUT_API_USER` — Optional separate Fapshi payout service `apiuser`
- `FAPSHI_PAYOUT_API_KEY` — Optional separate Fapshi payout service `apikey`
