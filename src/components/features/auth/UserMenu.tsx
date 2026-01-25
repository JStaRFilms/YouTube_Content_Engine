'use client';

import { signOut } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function UserMenu() {
  const router = useRouter();

  async function handleSignOut() {
    await signOut({
      callbackURL: '/',
    });
    router.refresh();
  }

  return (
    <Button variant="ghost" onClick={handleSignOut}>
      Sign Out
    </Button>
  );
}
