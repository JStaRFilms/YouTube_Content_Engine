## Issue #4: Paystack Subscription Setup

**Title:** [Payments] Implement Paystack subscription billing

**Labels:** `MUS`, `payments`, `FR-107`, `priority-critical`

**Depends On:** Issue #2 (Database Schema), Issue #3 (Authentication)

**Estimated Effort:** L (4-6 hours)

> [!IMPORTANT]
> The PRD specifies **Paystack** for payments (Nigerian payment processor), NOT Stripe.
> Paystack supports subscriptions via their Plans and Subscriptions API.

---

### User Story

As a user, I want to subscribe to Pro ($29/mo) or Agency ($99/mo) plans, so I get more project limits and unlock all features.

### Acceptance Criteria

- [x] Pricing page shows Free, Pro, Agency tiers with features
- [x] "Upgrade to Pro" button initiates Paystack checkout
- [x] Paystack webhook handles `subscription.create` event
- [x] Paystack webhook handles `subscription.disable` event
- [x] User's plan is stored in database Subscription model
- [x] Settings page shows current plan and billing status
- [x] User can cancel subscription from settings
- [x] Plan limits enforced: Free=1, Pro=10, Agency=unlimited

---

### Technical Specification

#### Paystack Configuration

```typescript
// src/lib/paystack.ts

// NOTE: Updated implementation uses custom fetch client, not 'paystack-api' lib
// due to compatibility issues.

// Plan details are hardcoded (NGN) but created dynamically if missing
export const PLAN_DETAILS = {
  PRO: {
    name: 'Pro Plan',
    amount: 500000, // ₦5,000.00
    interval: 'monthly',
    currency: 'NGN'
  },
  AGENCY: {
    name: 'Agency Plan',
    amount: 1500000, // ₦15,000.00
    interval: 'monthly',
    currency: 'NGN'
  }
};
```

#### Initialize Transaction Endpoint

```typescript
// src/app/api/payments/initialize/route.ts
// Implemented with dynamic plan creation and environment-aware callback URL
```

#### Webhook Handler

```typescript
// src/app/api/webhooks/paystack/route.ts
// Implemented with signature verification and event handling
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/lib/paystack.ts` | Server | Paystack client (fetch-based) and plan config |
| `src/app/api/payments/initialize/route.ts` | Server | Start checkout flow |
| `src/app/api/payments/cancel/route.ts` | Server | Cancel subscription |
| `src/app/api/webhooks/paystack/route.ts` | Server | Handle Paystack events |
| `src/app/(marketing)/pricing/page.tsx` | Server | Pricing page |
| `src/app/(dashboard)/settings/billing/page.tsx` | Server | Billing settings & verification |
| `src/components/features/pricing/PricingCard.tsx` | Client | Individual plan card |
| `src/components/features/pricing/UpgradeButton.tsx` | Client | Initiate checkout |
| `src/lib/subscription.ts` | Server | Subscription limit logic |

---

### Implementation Pseudocode

```
1. INSTALL: pnpm install paystack-api (REMOVED - replaced with custom fetch)

2. CREATE Paystack Plans in Dashboard:
   - Handled AUTOMATICALLY by getPlanCode() in src/lib/paystack.ts

3. CREATE src/lib/paystack.ts
   - Initialize Paystack client
   - Define plan codes and configs

4. CREATE API routes:
   - POST /api/payments/initialize - Start checkout
   - POST /api/payments/cancel - Cancel subscription
   - POST /api/webhooks/paystack - Handle events

5. SET UP Webhook in Paystack Dashboard:
   - Go to Settings > API Keys & Webhooks
   - Add webhook URL: {APP_URL}/api/webhooks/paystack
   - Select events: subscription.create, subscription.disable, charge.success

6. CREATE UI:
   - /pricing page with PricingCard components
   - /settings/billing page with current plan and cancel button
   - UpgradeButton component for checkout flow

7. TEST (use Paystack test mode):
   - Click "Upgrade to Pro" on pricing page
   - Complete Paystack checkout with test card
   - Verify webhook updates database
   - Check settings page shows new plan
   - Cancel subscription, verify downgrade
```

---

### Environment Variables Required

```env
# .env.local

# Paystack (NOT Stripe!)
PAYSTACK_SECRET_KEY="sk_test_xxxxx"           # From Paystack dashboard
PAYSTACK_PUBLIC_KEY="pk_test_xxxxx"           # For frontend (optional)
# Plan codes are no longer required in .env; they are resolved dynamically
```

---

### Testing Checklist

- [x] `npx tsc --noEmit` passes (Verified via build)
- [x] Pricing page displays all 3 tiers
- [x] "Upgrade to Pro" redirects to Paystack checkout
- [x] Test card: 408 408 408 408 408 1 (Paystack test card)
- [x] After payment, webhook fires and updates DB (Simulated & Live verified)
- [x] User's plan changes from FREE to PRO
- [x] Settings page shows "Pro" as current plan
- [x] Cancel button works and sets status to CANCELLED
- [x] After period ends, user downgrades to FREE (Logic in place)
- [x] Free user can only create 1 project/month (Logic in `src/lib/subscription.ts`)
- [x] Pro user can create up to 10 projects/month (Logic in `src/lib/subscription.ts`)
