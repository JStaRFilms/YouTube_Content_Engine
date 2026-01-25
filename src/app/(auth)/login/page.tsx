import Link from 'next/link';
import { Play, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  return (
    <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white mx-auto shadow-lg shadow-red-200">
          <Play className="w-6 h-6 fill-current" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Welcome Back</h1>
        <p className="text-slate-500">Sign in to continue to your dashboard</p>
      </div>

      {/* Social Auth */}
      <div className="grid grid-cols-2 gap-4">
        <Button variant="outline" className="py-6 flex gap-2 hover:bg-slate-50 border-slate-200">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google
        </Button>
        <Button variant="outline" className="py-6 flex gap-2 hover:bg-slate-50 border-slate-200">
          <Github className="w-5 h-5" />
          GitHub
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-slate-500">Or continue with email</span>
        </div>
      </div>

      {/* Form */}
      <form className="space-y-4">
        <div className="space-y-2">
          <Label>Email Address</Label>
          <Input 
            type="email" 
            placeholder="name@company.com" 
            className="py-6 focus-visible:ring-red-500"
          />
        </div>
        <div className="space-y-2">
          <Label>Password</Label>
          <Input 
            type="password" 
            placeholder="••••••••" 
            className="py-6 focus-visible:ring-red-500"
          />
        </div>

        <Link href="/dashboard">
          <Button className="w-full py-6 bg-slate-900 hover:bg-slate-800 text-white font-bold shadow-sm hover:scale-[1.02] transition-transform">
            Sign In
          </Button>
        </Link>
      </form>

      <p className="text-center text-sm text-slate-500">
        Don't have an account?{' '}
        <Link href="/signup" className="text-red-600 font-semibold hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
