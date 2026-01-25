'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function CancelSubscriptionButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return;
    
    try {
      setLoading(true);
      const res = await fetch('/api/payments/cancel', {
        method: 'POST',
      });
      
      if (res.ok) {
        router.refresh();
      } else {
        alert('Failed to cancel subscription');
      }
    } catch (error) {
      console.error(error);
      alert('Error cancelling subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="destructive" onClick={handleCancel} disabled={loading}>
      {loading ? 'Cancelling...' : 'Cancel Subscription'}
    </Button>
  );
}
