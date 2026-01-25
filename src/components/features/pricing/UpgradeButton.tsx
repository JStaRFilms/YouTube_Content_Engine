'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

interface UpgradeButtonProps {
  plan: 'PRO' | 'AGENCY';
  currentPlan?: string;
  className?: string;
}

export function UpgradeButton({ plan, currentPlan, className }: UpgradeButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      const data = await res.json();
      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        console.error('Failed to start payment', data.error);
        alert('Failed to start payment: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const isCurrent = currentPlan === plan;

  return (
    <Button 
      onClick={handleUpgrade} 
      disabled={loading || isCurrent} 
      className={className}
      variant={isCurrent ? "outline" : "default"}
    >
      {loading ? 'Processing...' : isCurrent ? 'Current Plan' : `Upgrade to ${plan}`}
    </Button>
  );
}
