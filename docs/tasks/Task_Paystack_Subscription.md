# 🎯 Task: Paystack Subscription Setup

**Objective:** Implement Paystack subscription billing to allow users to upgrade to Pro ($29/mo) or Agency ($99/mo) plans.
**Priority:** High
**Scope:** Paystack configuration, API routes for checkout/webhooks, Database updates, Pricing UI, Billing settings. Excludes team features.

---

## 📋 Requirements

### Functional Requirements
- **[REQ-001]** Pricing page must display Free, Pro, and Agency tiers with features.
- **[REQ-002]** Users can upgrade by clicking a button that redirects to Paystack checkout.
- **[REQ-003]** Subscriptions must be tracked in the database (plan, status, period end).
- **[REQ-004]** Webhooks must automatically update the database on payment success, cancellation, or failure.
- **[REQ-005]** Users can cancel their subscription from a settings page.
- **[REQ-006]** Plan limits (1 project vs 10 projects) must be enforced in the application logic.

### Technical Requirements
- **[TECH-001]** Use `paystack-api` library.
- **[TECH-002]** Webhook security: Verify Paystack signatures.
- **[TECH-003]** Database: Use `Subscription` model defined in Prisma schema.
- **[TECH-004]** Environment variables: Securely manage Paystack keys and plan codes.

---

## 🏗️ Implementation Plan

### Phase 1: Setup & Configuration
- [ ] Install `paystack-api`.
- [ ] Configure `src/lib/paystack.ts` with client initialization and plan constants.
- [ ] Add Paystack keys to `.env` (User action required to provide keys).

### Phase 2: Core Implementation (API)
- [ ] Create `src/app/api/payments/initialize/route.ts` to start transactions.
- [ ] Create `src/app/api/payments/cancel/route.ts` to stop auto-renew.
- [ ] Create `src/app/api/webhooks/paystack/route.ts` to handle events (`subscription.create`, `subscription.disable`, `charge.success`).

### Phase 3: UI Implementation
- [ ] Create `src/components/features/pricing/PricingCard.tsx`.
- [ ] Create `src/components/features/pricing/UpgradeButton.tsx`.
- [ ] Build `/pricing` page at `src/app/(marketing)/pricing/page.tsx`.
- [ ] Build `/settings/billing` page at `src/app/(dashboard)/settings/billing/page.tsx`.

### Phase 4: Integration & Testing
- [ ] Test the checkout flow with Paystack test cards.
- [ ] Verify webhook updates local database using `ngrok` or similar if testing locally (or mock the webhook).
- [ ] Verify UI updates after upgrade.

---

## 📁 Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/lib/paystack.ts` | Create | Paystack client setup |
| `src/app/api/payments/initialize/route.ts` | Create | Checkout API |
| `src/app/api/payments/cancel/route.ts` | Create | Cancel API |
| `src/app/api/webhooks/paystack/route.ts` | Create | Webhook handler |
| `src/app/(marketing)/pricing/page.tsx` | Create | Pricing page |
| `src/components/features/pricing/PricingCard.tsx` | Create | UI component |
| `src/components/features/pricing/UpgradeButton.tsx` | Create | UI component |

---

## ✅ Success Criteria

### Code Quality
- [ ] TypeScript compliant (no `any`).
- [ ] Webhook signature verification implemented.

### Functionality
- [ ] "Upgrade" button redirects to Paystack.
- [ ] Webhook correctly updates `Subscription` table.
- [ ] User dashboard reflects "Pro" status after payment.

---

## 🔗 Dependencies

**Depends on:**
- Issue #2 (Database Schema - Subscription model)
- Issue #3 (Authentication - User session)

**Related files:**
- `docs/issues/Issue_4_Stripe_Subscription_Setup.md` (Contains detailed spec - note: filename says Stripe but content is Paystack)

---

## 🚀 Getting Started

1.  **Read** `docs/issues/Issue_4_Stripe_Subscription_Setup.md` for the full technical spec and code snippets.
2.  **Ask** the user for their Paystack Public/Secret Keys and Plan Codes.
3.  **Implement** `src/lib/paystack.ts` first.
4.  **Implement** the Webhook logic to ensure data consistency.
5.  **Build** the UI to trigger the flows.
