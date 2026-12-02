'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, ShoppingBag } from 'lucide-react';
import { loginCustomer, registerCustomer } from '@/services/customer-auth.service';
import { useCustomerStore } from '@/store/customerStore';
import { toast } from 'sonner';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect') || '/account';
  const safeRedirect = redirectParam.startsWith('/') ? redirectParam : '/account';

  const isAuthenticated = useCustomerStore((state) => state.isAuthenticated);
  const initialized = useCustomerStore((state) => state.initialized);
  const setCustomerSession = useCustomerStore((state) => state.setCustomerSession);
  const hydrateSession = useCustomerStore((state) => state.hydrateSession);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Login Form
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  useEffect(() => {
    if (initialized && isAuthenticated) {
      router.replace(safeRedirect);
    }
  }, [initialized, isAuthenticated, safeRedirect, router]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !loginPassword) {
      toast.error('Please enter your mobile number/email and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await loginCustomer({
        identifier: identifier.trim(),
        password: loginPassword,
      });
      setCustomerSession(res.customer);
      hydrateSession();
      toast.success(`Welcome back, ${res.customer?.name || 'Patron'}!`);
      router.push(safeRedirect);
    } catch (err) {
      const msg = err.message || 'Invalid credentials. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (registerPassword.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const res = await registerCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password: registerPassword,
      });
      setCustomerSession(res.customer);
      hydrateSession();
      toast.success('Account created! Continuing...');
      router.push(safeRedirect);
    } catch (err) {
      const msg = err.message || 'Could not create account. Please try again.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[var(--bg2)] min-h-[82vh] py-12 sm:py-16 px-4 sm:px-8 flex items-center justify-center transition-colors duration-300">
      <div className="max-w-md w-full">
        {safeRedirect === '/checkout' && (
          <div className="mb-5 p-4 border border-[var(--ink)]/45 bg-[var(--surface)] flex items-start gap-3">
            <ShoppingBag className="w-4 h-4 text-[var(--ink)] shrink-0 mt-0.5 stroke-[1.4]" />
            <div className="text-xs text-[var(--ink)]">
              <p className="font-normal">Sign in required to book your order</p>
              <p className="text-[var(--mute)] font-light mt-0.5">
                Sign in or create an account to confirm delivery. Your shopping bag remains saved.
              </p>
            </div>
          </div>
        )}

        {/* Crisp Bordered Auth Box Matching Reference */}
        <div className="bg-[var(--surface)] border border-[var(--ink)]/70 p-7 sm:p-9">
          <div className="mb-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[var(--ink)] leading-tight">
              {mode === 'login' ? 'Log in' : 'Create account'}
            </h1>
            <p className="text-xs text-[var(--mute)] font-light mt-1.5">
              {mode === 'login'
                ? 'Use your registered mobile number or email.'
                : 'Register with your Indian mobile number to book and track orders.'}
            </p>
          </div>

          {/* Sharp Tab Switch */}
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`px-4 py-2 border text-xs transition-colors ${
                mode === 'login'
                  ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                  : 'bg-transparent text-[var(--mute)] border-[var(--ink)]/55 hover:text-[var(--ink)]'
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`px-4 py-2 border text-xs transition-colors ${
                mode === 'register'
                  ? 'bg-[var(--btn)] text-[var(--btnink)] border-[var(--btn)]'
                  : 'bg-transparent text-[var(--mute)] border-[var(--ink)]/55 hover:text-[var(--ink)]'
              }`}
            >
              Create account
            </button>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3 border border-red-400 bg-red-50 text-red-800 text-xs">
              {errorMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="+91 Mobile number or email"
                  aria-label="Mobile number or email"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mute)] hover:text-[var(--ink)]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[var(--btn)] text-[var(--btnink)] border border-[var(--btn)] hover:bg-transparent hover:text-[var(--ink)] disabled:opacity-45 cap text-[11px] tracking-[0.22em] transition-colors flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Log in</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-[var(--mute)] mb-1.5">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--mute)] mb-1.5">
                  10-digit mobile number
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="+91 9890146340"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--mute)] mb-1.5">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--mute)] mb-1.5">
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[var(--ink)]/55 bg-transparent text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mute)] hover:text-[var(--ink)]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[var(--btn)] text-[var(--btnink)] border border-[var(--btn)] hover:bg-transparent hover:text-[var(--ink)] disabled:opacity-45 cap text-[11px] tracking-[0.22em] transition-colors flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Create account</span>
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/collections"
            className="cap text-[10px] text-[var(--mute)] hover:text-[var(--ink)] underline underline-offset-4"
          >
            Return to Collections
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerAuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] bg-[var(--bg2)] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--ink)]" />
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
