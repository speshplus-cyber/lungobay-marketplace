# LUNGOBAY — Multi-Vendor Marketplace Platform

Cameroon-first multi-vendor e-commerce marketplace featuring buyer escrow protection, MTN Mobile Money & Orange Money checkout, CamPost Express delivery tracking, dispute mediation, seller onboarding, Seller Central, and an Administration Control Panel.

## Pages

- `index.html` — Customer Marketplace Homepage
- `catalog.html` — Product Listing & Multi-Facet Search
- `product.html` — Product Details, Reviews & Q&A
- `checkout.html` — Escrow Checkout & Confirmation
- `account.html` — Customer Account Dashboard
- `tracking.html` — Delivery & Order Tracking + CamPost Express Partner Portal
- `disputes.html` — Buyer Protection Dispute & Admin Resolution Centre
- `seller-register.html` — Seller Registration & Business Verification
- `seller.html` — Seller Central Dashboard & Escrow Wallet
- `admin.html` — Marketplace Administration & Escrow Reconciliation Dashboard

## Hosting on Vercel

This repository is pre-configured for zero-build static hosting on Vercel via `vercel.json`:

1. Import this GitHub repository in the Vercel Dashboard (or run `vercel --prod`).
2. Leave **Framework Preset** as `Other` and **Build Command** empty.
3. Set **Output Directory** to `.` (default).
