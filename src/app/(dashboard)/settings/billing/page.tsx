import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { PricingCard } from '@/components/features/pricing/PricingCard';
import { Button } from '@/components/ui/button';
import { redirect } from 'next/navigation';
import CancelSubscriptionButton from './CancelSubscriptionButton';
import paystack, { PLAN_DETAILS } from '@/lib/paystack';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function BillingPage({ searchParams }: PageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  if (!session?.user) {
    redirect('/sign-in');
  }

  const params = await searchParams;
  const trxref = params.trxref as string;

  // Handle Paystack callback verification
  if (trxref) {
    try {
      const verifyResponse = await paystack.transaction.verify(trxref);
      const data = verifyResponse.data;

      if (data.status === 'success') {
        // Determine plan from verification data
        let plan = 'FREE';
        // Paystack usually returns plan info in data.plan or data.plan_object
        // But the safest bet is matching the amount if plan name isn't clear
        // However, we stored planType in metadata during initialize
        if (data.metadata?.planType) {
          plan = data.metadata.planType;
        } else if (data.plan) {
             // Fallback if metadata is missing
             const pCode = data.plan.plan_code;
             // We can't easily reverse lookup code -> type without fetching all plans
             // But we can check amount
             if (data.amount === PLAN_DETAILS.PRO.amount) plan = 'PRO';
             if (data.amount === PLAN_DETAILS.AGENCY.amount) plan = 'AGENCY';
        }

        // Upsert subscription
        if (plan !== 'FREE') {
            await prisma.subscription.upsert({
                where: { userId: session.user.id },
                create: {
                  userId: session.user.id,
                  plan: plan as any,
                  paystackCustomerId: data.customer.customer_code,
                  paystackSubCode: data.subscription_code || 'sub_' + trxref, // Fallback if one-time payment (though we use plans)
                  paystackEmailToken: data.email_token || 'tok_' + trxref,
                  status: 'ACTIVE',
                  currentPeriodStart: new Date(data.created_at),
                  // Estimate end date if not provided (monthly)
                  currentPeriodEnd: data.next_payment_date ? new Date(data.next_payment_date) : new Date(Date.now() + 30*24*60*60*1000),
                },
                update: {
                  plan: plan as any,
                  paystackCustomerId: data.customer.customer_code,
                  paystackSubCode: data.subscription_code || 'sub_' + trxref,
                  status: 'ACTIVE',
                  currentPeriodStart: new Date(data.created_at),
                  currentPeriodEnd: data.next_payment_date ? new Date(data.next_payment_date) : new Date(Date.now() + 30*24*60*60*1000),
                },
              });
        }
      }
    } catch (error) {
      console.error('Error verifying transaction:', error);
    }
    
    // Redirect to clear query params and refresh page state
    redirect('/settings/billing');
  }
  
  const subscription = await prisma.subscription.findUnique({
    where: { userId: session.user.id }
  });

  // PREFER SUBSCRIPTION PLAN FROM DB, fallback to session, then FREE
  const currentPlan = subscription?.status === 'ACTIVE' ? subscription.plan : (session.user.plan || 'FREE');

  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Billing & Subscription</h2>
        <p className="text-muted-foreground">Manage your subscription and billing details.</p>
      </div>
      
      <div className="bg-card border rounded-lg p-6">
        <h3 className="text-lg font-medium mb-4">Current Subscription</h3>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="font-bold text-xl">{currentPlan} Plan</div>
            <div className="text-sm text-muted-foreground">
              {subscription?.status === 'ACTIVE' 
                ? `Active until ${subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString() : 'N/A'}`
                : subscription?.status === 'CANCELLED'
                ? `Cancelled (Expires on ${subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd).toLocaleDateString() : 'N/A'})`
                : 'Free tier'
              }
            </div>
          </div>
          
          {subscription?.status === 'ACTIVE' && (
             <CancelSubscriptionButton />
          )}
        </div>
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-4">Available Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <PricingCard
             title="Free"
             price="$0/mo"
             description="For hobbyists"
             features={["1 Project/mo"]}
             planCode="FREE"
             currentPlan={currentPlan}
           />
           <PricingCard
             title="Pro"
             price="₦5,000/mo"
             description="For creators"
             features={["10 Projects/mo", "AI tools"]}
             planCode="PRO"
             currentPlan={currentPlan}
           />
           <PricingCard
             title="Agency"
             price="₦15,000/mo"
             description="For teams"
             features={["Unlimited Projects"]}
             planCode="AGENCY"
             currentPlan={currentPlan}
           />
        </div>
      </div>
    </div>
  );
}
