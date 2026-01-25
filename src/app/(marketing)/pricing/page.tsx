import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { PricingCard } from '@/components/features/pricing/PricingCard';

export default async function PricingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  // @ts-ignore - session.user might not have plan typed if types aren't updated globally yet, but we know it's there from auth config
  const currentPlan = session?.user?.plan || 'FREE';

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h1>
        <p className="text-lg text-muted-foreground">Choose the plan that fits your content creation needs.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <PricingCard
          title="Free"
          price="$0/mo"
          description="For hobbyists just starting out."
          features={[
            "1 Project per month",
            "Basic strategy tools",
            "Scripting templates",
            "Standard support"
          ]}
          planCode="FREE"
          currentPlan={currentPlan}
        />
        
        <PricingCard
          title="Pro"
          price="₦5,000/mo"
          description="For serious creators growing their channel."
          features={[
            "10 Projects per month",
            "Advanced strategy analysis",
            "AI-powered packaging",
            "Priority support",
            "Distribution planning"
          ]}
          planCode="PRO"
          currentPlan={currentPlan}
        />
        
        <PricingCard
          title="Agency"
          price="₦15,000/mo"
          description="For teams and high-volume production."
          features={[
            "Unlimited Projects",
            "Team collaboration",
            "White-label reports",
            "Dedicated account manager",
            "API access"
          ]}
          planCode="AGENCY"
          currentPlan={currentPlan}
        />
      </div>
    </div>
  );
}
