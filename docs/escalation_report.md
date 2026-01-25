# Escalation Handoff Report

**Generated:** Sun Jan 25 2026
**Original Issue:** Paystack Subscription Setup

---

## PART 1: THE DAMAGE REPORT

### 1.1 Original Goal
Implement Paystack subscription billing to allow users to upgrade to Pro or Agency plans. This included:
- Dynamic plan creation (to avoid manual dashboard setup).
- API routes for initialization and webhooks.
- UI for upgrading.
- Removal of the `paystack-api` library due to compatibility issues ("mitt is not a function").

### 1.2 Observed Failure / Error
The system fails when attempting to initialize a payment (specifically, when creating the plan dynamically). The Paystack API rejects the plan creation request because the hardcoded currency (USD) is not supported by the user's Paystack account.

```
Error fetching/creating Paystack plan: Error: USD not a supported currency
    at paystackRequest (src\lib\paystack.ts:25:11)
    at async getPlanCode (src\lib\paystack.ts:89:28)
    at async POST (src\app\api\payments\initialize\route.ts:24:22)
```

### 1.3 Failed Approach
1.  **Refactor**: Replaced the broken `paystack-api` library with a lightweight custom `fetch` implementation in `src/lib/paystack.ts`.
2.  **Dynamic Plans**: Implemented logic to automatically create plans ("Pro Plan", "Agency Plan") if they don't exist.
3.  **Hardcoded Currency**: The implementation hardcoded `currency: 'USD'` in `PLAN_DETAILS`.
4.  **Result**: The code works logically, but fails at the API level because the user's Paystack account likely only supports NGN (Nigerian Naira) or another local currency, not USD.

### 1.4 Key Files Involved
- `src/lib/paystack.ts` (Contains the hardcoded currency logic and the `fetch` client)
- `src/app/api/payments/initialize/route.ts` (The endpoint triggering the plan creation)
- `src/app/api/webhooks/paystack/route.ts` (Handles the callback/webhook events)

### 1.5 Best-Guess Diagnosis
The user's Paystack account is not enabled for USD plan creation. The application must either:
1.  Use `NGN` (or the account's native currency) by default.
2.  Or, more robustly, allow the currency to be configured via an environment variable (e.g., `PAYSTACK_CURRENCY`).

---

## PART 2: FULL FILE CONTENTS (Self-Contained)

Below is the FULL content of each relevant file.

### File: `src/lib/paystack.ts`
```typescript
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

if (!PAYSTACK_SECRET_KEY) {
  console.warn('PAYSTACK_SECRET_KEY is not defined');
}

// Helper to make Paystack API calls
async function paystackRequest(endpoint: string, method: string = 'GET', body?: any) {
  const url = `https://api.paystack.co${endpoint}`;
  const headers = {
    Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  };

  const options: RequestInit = {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  };

  const res = await fetch(url, options);
  const data = await res.json();

  if (!res.ok || !data.status) {
    throw new Error(data.message || `Paystack API error: ${res.statusText}`);
  }

  return data;
}

// Lightweight Paystack Client Replacement
const paystackClient = {
  transaction: {
    initialize: (payload: { email: string; amount: number; plan?: string; callback_url?: string; metadata?: any }) => 
      paystackRequest('/transaction/initialize', 'POST', payload),
  },
  subscription: {
    disable: (payload: { code: string; token: string }) => 
      paystackRequest('/subscription/disable', 'POST', payload),
  },
  plan: {
    list: (params: any) => paystackRequest('/plan', 'GET'),
    create: (payload: { name: string; amount: number; interval: string; currency: string }) => 
      paystackRequest('/plan', 'POST', payload),
  }
};

export const PLAN_DETAILS = {
  PRO: {
    name: 'Pro Plan',
    amount: 2900, // $29.00 in cents
    interval: 'monthly',
    currency: 'USD'
  },
  AGENCY: {
    name: 'Agency Plan',
    amount: 9900, // $99.00 in cents
    interval: 'monthly',
    currency: 'USD'
  }
};

// Cache for plan codes to avoid API calls on every request
const planCache: Record<string, string> = {};

export async function getPlanCode(planType: 'PRO' | 'AGENCY'): Promise<string> {
  const details = PLAN_DETAILS[planType];
  
  // Return cached code if available
  if (planCache[planType]) {
    return planCache[planType];
  }

  try {
    // 1. List existing plans
    const listResponse = await paystackClient.plan.list({});
    const plans = listResponse.data;
    
    // 2. Find matching plan
    const existingPlan = plans.find((p: any) => p.name === details.name && p.amount === details.amount);
    
    if (existingPlan) {
      planCache[planType] = existingPlan.plan_code;
      return existingPlan.plan_code;
    }

    // 3. Create if not found
    console.log(`Creating new Paystack plan: ${details.name}`);
    const createResponse = await paystackClient.plan.create({
      name: details.name,
      amount: details.amount,
      interval: details.interval,
      currency: details.currency
    });

    planCache[planType] = createResponse.data.plan_code;
    return createResponse.data.plan_code;

  } catch (error) {
    console.error('Error fetching/creating Paystack plan:', error);
    throw new Error('Failed to resolve subscription plan');
  }
}

export default paystackClient;
```

### File: `src/app/api/payments/initialize/route.ts`
```typescript
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import paystack, { getPlanCode } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { plan } = body;

    if (plan !== 'PRO' && plan !== 'AGENCY') {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Dynamically get or create the plan code
    const planCode = await getPlanCode(plan);

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Initialize transaction
    const response = await paystack.transaction.initialize({
      email: session.user.email,
      amount: 0, // Paystack uses plan amount
      plan: planCode,
      callback_url: `${baseUrl}/settings/billing`,
      metadata: {
        userId: session.user.id,
        planType: plan,
      },
    });

    return NextResponse.json({ authorizationUrl: response.data.authorization_url });
  } catch (error) {
    console.error('Paystack initialize error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### File: `src/app/api/webhooks/paystack/route.ts`
```typescript
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import crypto from 'crypto';
import { prisma } from '@/lib/db';
import { PLAN_DETAILS } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const headersList = await headers();
    const signature = headersList.get('x-paystack-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    const hash = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY as string)
      .update(rawBody)
      .digest('hex');

    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const data = event.data;

    switch (event.event) {
      case 'subscription.create':
        await handleSubscriptionCreate(data);
        break;
      case 'subscription.disable':
        await handleSubscriptionDisable(data);
        break;
      // We can add charge.success if needed for renewals
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 500 });
  }
}

async function handleSubscriptionCreate(data: any) {
  const user = await prisma.user.findUnique({
    where: { email: data.customer.email },
  });

  if (!user) return;

  // Identify plan by name from the webhook payload
  // data.plan.name comes from Paystack
  let plan = 'FREE';
  const planName = data.plan?.name;

  if (planName === PLAN_DETAILS.PRO.name) plan = 'PRO';
  else if (planName === PLAN_DETAILS.AGENCY.name) plan = 'AGENCY';

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      plan: plan as any,
      paystackCustomerId: data.customer.customer_code,
      paystackSubCode: data.subscription_code,
      paystackEmailToken: data.email_token,
      status: 'ACTIVE',
      currentPeriodStart: new Date(data.createdAt),
      currentPeriodEnd: new Date(data.next_payment_date),
    },
    update: {
      plan: plan as any,
      paystackCustomerId: data.customer.customer_code,
      paystackSubCode: data.subscription_code,
      paystackEmailToken: data.email_token,
      status: 'ACTIVE',
      currentPeriodStart: new Date(data.createdAt),
      currentPeriodEnd: new Date(data.next_payment_date),
    },
  });
}

async function handleSubscriptionDisable(data: any) {
  const sub = await prisma.subscription.findFirst({
    where: { paystackSubCode: data.subscription_code },
  });

  if (sub) {
    await prisma.subscription.update({
      where: { id: sub.id },
      data: { status: 'CANCELLED' },
    });
  }
}
```

---

## PART 3: DIRECTIVE FOR ORCHESTRATOR

**Attention: Senior AI Orchestrator**

You have received this Escalation Handoff Report. A local agent has failed to solve this problem.

**Your Directive:**
1.  **Analyze the Failure:** The `paystack-api` library was removed (good move), but the custom replacement hardcoded `USD` as the currency. The user's account does not support USD plan creation.
2.  **Formulate a New Plan:**
    *   Modify `src/lib/paystack.ts` to fetch the currency from an environment variable (e.g., `PAYSTACK_CURRENCY`) or default to `NGN`.
    *   Update `PLAN_DETAILS` to use this dynamic currency and potentially update the amounts (since 2900 NGN is very different from 2900 USD cents).
    *   If the user intends to use USD, instruct them on how to enable it in Paystack or use the correct NGN equivalent.
3.  **Execute:** Implement the changes to `src/lib/paystack.ts` to make the currency configurable and robust.

**Begin your analysis now.**
