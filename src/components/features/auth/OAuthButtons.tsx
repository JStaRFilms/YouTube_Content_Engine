'use client';

import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

export function OAuthButtons() {
  async function handleGoogleSignIn() {
    await signIn.social({
      provider: 'google',
      callbackURL: '/dashboard',
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      onClick={handleGoogleSignIn}
    >
      <Icons.google className="mr-2 h-4 w-4" />
      Continue with Google
    </Button>
  );
}
