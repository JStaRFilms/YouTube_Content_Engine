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

- [ ] Pricing page shows Free, Pro, Agency tiers with features
- [ ] "Upgrade to Pro" button initiates Paystack checkout
- [ ] Paystack webhook handles `subscription.create` event
- [ ] Paystack webhook handles `subscription.disable` event
- [ ] User's plan is stored in database Subscription model
- [ ] Settings page shows current plan and billing status
- [ ] User can cancel subscription from settings
- [ ] Plan limits enforced: Free=1, Pro=10, Agency=unlimited

---

### Technical Specification

#### Paystack Configuration

```typescript
// src/lib/paystack.ts

import Paystack from 'paystack-api';

// Initialize Paystack with secret key
export const paystack = Paystack(process.env.PAYSTACK_SECRET_KEY!);

// Plan codes from Paystack dashboard
export const PAYSTACK_PLANS = {
  PRO: process.env.PAYSTACK_PRO_PLAN_CODE!,      // e.g., "PLN_xxxxx"
  AGENCY: process.env.PAYSTACK_AGENCY_PLAN_CODE!, // e.g., "PLN_yyyyy"
} as const;

// Plan configurations
export const PLAN_CONFIG = {
  FREE: {
    name: 'Free',
    price: 0,
    projectsPerMonth: 1,
    features: [
      '1 project per month',
      'All 6 phases',
      'Basic export (Markdown)',
    ],
  },
  PRO: {
    name: 'Pro',
    price: 29, // USD (Paystack will convert)
    projectsPerMonth: 10,
    features: [
      '10 projects per month',
      'All 6 phases',
      'Priority AI generation',
      'PDF export',
      'Email support',
    ],
  },
  AGENCY: {
    name: 'Agency',
    price: 99,
    projectsPerMonth: Infinity,
    features: [
      'Unlimited projects',
      'All 6 phases',
      'Priority AI generation',
      'All export formats',
      'Team collaboration (coming soon)',
      'Priority support',
    ],
  },
} as const;
```

#### Initialize Transaction Endpoint

```typescript
// src/app/api/payments/initialize/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { paystack, PAYSTACK_PLANS } from '@/lib/paystack';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const InitializeSchema = z.object({
  plan: z.enum(['PRO', 'AGENCY']),
});

export async function POST(req: Request) {
  try {
    // 1. Verify authentication
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Validate request
    const body = await req.json();
    const { plan } = InitializeSchema.parse(body);

    // 3. Get or create Paystack customer
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { subscription: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // 4. Initialize transaction for subscription
    const response = await paystack.transaction.initialize({
      email: user.email,
      amount: plan === 'PRO' ? 2900 * 100 : 9900 * 100, // Amount in kobo (NGN) or cents
      plan: PAYSTACK_PLANS[plan],
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing?success=true`,
      metadata: {
        userId: user.id,
        plan: plan,
        custom_fields: [
          {
            display_name: 'User ID',
            variable_name: 'user_id',
            value: user.id,
          },
        ],
      },
    });

    if (!response.status) {
      throw new Error(response.message);
    }

    // 5. Return authorization URL
    return NextResponse.json({
      authorization_url: response.data.authorization_url,
      access_code: response.data.access_code,
      reference: response.data.reference,
    });

  } catch (error) {
    console.error('Payment initialization failed:', error);
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    );
  }
}
```

#### Webhook Handler

```typescript
// src/app/api/webhooks/paystack/route.ts

import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { Plan } from '@prisma/client';

// Verify Paystack webhook signature
function verifySignature(body: string, signature: string): boolean {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest('hex');
  return hash === signature;
}

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const headersList = headers();
    const signature = headersList.get('x-paystack-signature');

    // 1. Verify webhook signature
    if (!signature || !verifySignature(body, signature)) {
      console.error('Invalid Paystack signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    // 2. Parse event
    const event = JSON.parse(body);
    console.log('Paystack webhook event:', event.event);

    // 3. Handle different event types
    switch (event.event) {
      case 'subscription.create': {
        await handleSubscriptionCreate(event.data);
        break;
      }

      case 'subscription.not_renew': {
        // User cancelled, but subscription still active until period end
        await handleSubscriptionCancelled(event.data);
        break;
      }

      case 'subscription.disable': {
        // Subscription fully ended
        await handleSubscriptionDisabled(event.data);
        break;
      }

      case 'charge.success': {
        // Successful payment - could be initial or renewal
        await handleChargeSuccess(event.data);
        break;
      }

      case 'invoice.payment_failed': {
        // Payment failed - mark as past due
        await handlePaymentFailed(event.data);
        break;
      }

      default:
        console.log('Unhandled event type:', event.event);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook failed' }, { status: 500 });
  }
}

// ============================================
// EVENT HANDLERS
// ============================================

async function handleSubscriptionCreate(data: any) {
  const { customer, subscription_code, plan, next_payment_date } = data;
  
  // Find user by email (Paystack uses email as customer identifier)
  const user = await prisma.user.findUnique({
    where: { email: customer.email },
    include: { subscription: true },
  });

  if (!user) {
    console.error('User not found for subscription:', customer.email);
    return;
  }

  // Determine plan from Paystack plan code
  const planType: Plan = plan.plan_code === process.env.PAYSTACK_PRO_PLAN_CODE 
    ? 'PRO' 
    : 'AGENCY';

  // Upsert subscription
  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {
      plan: planType,
      paystackCustomerId: customer.customer_code,
      paystackSubCode: subscription_code,
      status: 'ACTIVE',
      currentPeriodEnd: new Date(next_payment_date),
    },
    create: {
      userId: user.id,
      plan: planType,
      paystackCustomerId: customer.customer_code,
      paystackSubCode: subscription_code,
      status: 'ACTIVE',
      currentPeriodEnd: new Date(next_payment_date),
    },
  });

  console.log(`Subscription created: ${user.email} -> ${planType}`);
}

async function handleSubscriptionCancelled(data: any) {
  const { subscription_code } = data;

  await prisma.subscription.updateMany({
    where: { paystackSubCode: subscription_code },
    data: { status: 'CANCELLED' },
  });

  console.log(`Subscription cancelled: ${subscription_code}`);
}

async function handleSubscriptionDisabled(data: any) {
  const { subscription_code } = data;

  // Downgrade to free
  await prisma.subscription.updateMany({
    where: { paystackSubCode: subscription_code },
    data: {
      plan: 'FREE',
      status: 'ACTIVE',
      paystackSubCode: null,
      currentPeriodEnd: null,
    },
  });

  console.log(`Subscription disabled, downgraded to FREE: ${subscription_code}`);
}

async function handleChargeSuccess(data: any) {
  // Log successful charge for records
  console.log(`Charge successful: ${data.reference} - ${data.amount / 100}`);
}

async function handlePaymentFailed(data: any) {
  const { subscription } = data;
  
  if (subscription?.subscription_code) {
    await prisma.subscription.updateMany({
      where: { paystackSubCode: subscription.subscription_code },
      data: { status: 'PAST_DUE' },
    });
  }

  console.log(`Payment failed for subscription: ${subscription?.subscription_code}`);
}
```

#### Cancel Subscription Endpoint

```typescript
// src/app/api/payments/cancel/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { paystack } from '@/lib/paystack';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    if (!subscription?.paystackSubCode) {
      return NextResponse.json({ error: 'No active subscription' }, { status: 400 });
    }

    // Disable subscription via Paystack API
    const response = await paystack.subscription.disable({
      code: subscription.paystackSubCode,
      token: subscription.paystackEmailToken!, // Email token from subscription
    });

    if (!response.status) {
      throw new Error(response.message);
    }

    // Update local status
    await prisma.subscription.update({
      where: { userId: session.user.id },
      data: { status: 'CANCELLED' },
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Cancel subscription failed:', error);
    return NextResponse.json(
      { error: 'Failed to cancel subscription' },
      { status: 500 }
    );
  }
}
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/lib/paystack.ts` | Server | Paystack client and plan config |
| `src/app/api/payments/initialize/route.ts` | Server | Start checkout flow |
| `src/app/api/payments/cancel/route.ts` | Server | Cancel subscription |
| `src/app/api/webhooks/paystack/route.ts` | Server | Handle Paystack events |
| `src/app/(marketing)/pricing/page.tsx` | Server | Pricing page |
| `src/app/(dashboard)/settings/billing/page.tsx` | Server | Billing settings |
| `src/components/features/pricing/PricingCard.tsx` | Client | Individual plan card |
| `src/components/features/pricing/UpgradeButton.tsx` | Client | Initiate checkout |
| `src/services/subscription.service.ts` | Server | Subscription business logic |

#### Pricing Page

```tsx
// src/app/(marketing)/pricing/page.tsx

import { PLAN_CONFIG } from '@/lib/paystack';
import { PricingCard } from '@/components/features/pricing/PricingCard';
import { auth } from '@/lib/auth';

export default async function PricingPage() {
  const session = await auth.api.getSession({ headers: {} });
  const currentPlan = session?.user?.plan ?? 'FREE';

  return (
    <div className="container py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-muted-foreground">
          Choose the plan that fits your content creation needs
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {Object.entries(PLAN_CONFIG).map(([key, plan]) => (
          <PricingCard
            key={key}
            plan={key as 'FREE' | 'PRO' | 'AGENCY'}
            name={plan.name}
            price={plan.price}
            features={plan.features}
            isCurrentPlan={currentPlan === key}
            isPopular={key === 'PRO'}
          />
        ))}
      </div>
    </div>
  );
}
```

#### Upgrade Button Component

```tsx
// src/components/features/pricing/UpgradeButton.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/lib/auth-client';

interface UpgradeButtonProps {
  plan: 'PRO' | 'AGENCY';
}

export function UpgradeButton({ plan }: UpgradeButtonProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  async function handleUpgrade() {
    if (!session) {
      // Redirect to login first
      window.location.href = '/login?callbackUrl=/pricing';
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();

      if (data.authorization_url) {
        // Redirect to Paystack checkout
        window.location.href = data.authorization_url;
      } else {
        throw new Error(data.error || 'Failed to initialize payment');
      }
    } catch (error) {
      console.error('Upgrade failed:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={handleUpgrade}
      disabled={loading}
      className="w-full"
      size="lg"
    >
      {loading ? 'Redirecting...' : `Upgrade to ${plan}`}
    </Button>
  );
}
```

---

### Implementation Pseudocode

```
1. INSTALL: npm install paystack-api

2. CREATE Paystack Plans in Dashboard:
   - Login to Paystack Dashboard
   - Go to Products > Plans
   - Create "Pro" plan: $29/month (or NGN equivalent)
   - Create "Agency" plan: $99/month
   - Copy plan codes to .env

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
PAYSTACK_PRO_PLAN_CODE="PLN_xxxxx"            # Pro plan code
PAYSTACK_AGENCY_PLAN_CODE="PLN_yyyyy"         # Agency plan code

# For webhook signature verification
PAYSTACK_WEBHOOK_SECRET="whsec_xxxxx"         # Optional, Paystack uses secret key
```

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Pricing page displays all 3 tiers
- [ ] "Upgrade to Pro" redirects to Paystack checkout
- [ ] Test card: 408 408 408 408 408 1 (Paystack test card)
- [ ] After payment, webhook fires and updates DB
- [ ] User's plan changes from FREE to PRO
- [ ] Settings page shows "Pro" as current plan
- [ ] Cancel button works and sets status to CANCELLED
- [ ] After period ends, user downgrades to FREE
- [ ] Free user can only create 1 project/month
- [ ] Pro user can create up to 10 projects/month