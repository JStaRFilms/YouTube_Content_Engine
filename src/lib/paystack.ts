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
    verify: (reference: string) => paystackRequest(`/transaction/verify/${reference}`, 'GET'),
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
    amount: 500000, // N5,000.00 in kobo
    interval: 'monthly',
    currency: 'NGN' // USD not supported by account
  },
  AGENCY: {
    name: 'Agency Plan',
    amount: 1500000, // N15,000.00 in kobo
    interval: 'monthly',
    currency: 'NGN'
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
