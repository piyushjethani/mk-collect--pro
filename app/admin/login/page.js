'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { login } from '@/services/auth.service';
import { toast } from 'sonner';

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/admin/dashboard';

  const [email, setEmail] = useState('admin@muskancollection.com');
  const [password, setPassword] = useState('ChangeThisNow!123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      await login(email.trim(), password);
      toast.success('Welcome back, Admin!');
      router.push(redirectUrl);
    } catch (err) {
      console.error('[Admin Login Failed]', err);
      const msg = err.message || 'Invalid email or password. Please verify credentials.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-offwhite flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Subtle Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blush/40 rounded-full blur-3xl -z-0 pointer-events-none" />

      {/* Return to Store Link */}
      <div className="absolute top-6 left-6 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-rose-light shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Boutique
        </Link>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Card */}
        <div className="bg-white rounded-3xl border border-rose-light/80 shadow-xl p-8 sm:p-10">
          {/* Logo & Monogram */}
          <div className="text-center mb-8">
            <div className="relative w-20 h-20 rounded-full bg-[#070707] border border-[#B69A69]/80 overflow-hidden mx-auto mb-3 shadow-md">
              <Image
                src="/logo/brand-emblem.jpg"
                alt="Muskan Collection"
                fill
                className="object-contain"
                priority
              />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
              Boutique Admin Portal
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Sign in with your management credentials to access the catalog & orders.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center font-medium">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@muskancollection.com"
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none transition-colors"
                />
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none transition-colors"
                />
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-full bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/60 text-white font-semibold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Enter Admin Dashboard
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Reminder */}
          <div className="mt-8 pt-6 border-t border-rose-light/50 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] bg-blush/30 px-3 py-1.5 rounded-full border border-rose-light">
              <ShieldCheck className="w-3.5 h-3.5 text-burgundy" />
              Default credentials prefilled for evaluation
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-[var(--text-muted)] mt-6">
          Muskan Collection Boutique Admin Suite · Founder Piyush Jethani
        </p>
      </div>
    </div>
  );
}