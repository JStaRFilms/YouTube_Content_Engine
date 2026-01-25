import crypto from 'crypto';
import { prisma } from '../src/lib/db';

async function simulateWebhook() {
  // 1. Get the first user to test with
  const user = await prisma.user.findFirst();
  
  if (!user) {
    console.error('❌ No users found in database. Sign up in the app first!');
    process.exit(1);
  }

  console.log(`🚀 Simulating Paystack webhook for user: ${user.email}`);

  // 2. Create the mock payload
  const payload = {
    event: 'subscription.create',
    data: {
      domain: 'test',
      status: 'active',
      subscription_code: 'SUB_mock123456',
      amount: 2900,
      cron_expression: '0 0 28 * *',
      next_payment_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      email_token: 'tk_mock123',
      plan: {
        name: 'Pro Plan', // Matches our code
        plan_code: 'PLN_mock_pro',
        amount: 2900
      },
      customer: {
        email: user.email,
        customer_code: 'CUS_mock123'
      }
    }
  };

  const body = JSON.stringify(payload);

  // 3. Generate the signature (simulating Paystack security)
  // We need to fetch the secret key from .env manually since this script runs outside Next.js context sometimes
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    console.error('❌ PAYSTACK_SECRET_KEY not found in environment');
    process.exit(1);
  }

  const hash = crypto
    .createHmac('sha512', secret)
    .update(body)
    .digest('hex');

  // 4. Send the request to your running local server
  try {
    const response = await fetch('http://localhost:3000/api/webhooks/paystack', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-paystack-signature': hash
      },
      body: body
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Webhook sent successfully!');
      console.log('Response:', data);
      console.log('\n👉 Go to http://localhost:3000/settings/billing to see the change.');
    } else {
      console.error('❌ Server returned error:', data);
    }
  } catch (error) {
    console.error('❌ Failed to connect to localhost:3000. Is your server running?');
  }
}

simulateWebhook();
