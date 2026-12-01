'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Phone,
  Mail,
  User,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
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
      toast.success('Account created! Continuing to checkout...');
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
    <div className="bg-[#fbf9f6] min-h-[82vh] py-12 sm:py-16 px-4 sm:px-8 flex items-center justify-center">
      <div className="max-w-md w-full">
        {/* Notice Banner when redirected from Cart / Checkout */}
        {safeRedirect === '/checkout' && (
          <div className="mb-6 p-4 bg-[#f1ece4] border-l-2 border-[#b08d4f] flex items-start gap-3">
            <ShoppingBag className="w-4 h-4 text-[#1a1816] shrink-0 mt-0.5 stroke-[1.4]" />
            <div className="text-xs text-[#1a1816]">
              <p className="font-normal">Sign in required to book your order</p>
              <p className="text-[#6f6a63] font-light mt-0.5">
                Please sign in or create an account to confirm delivery &amp; track your order. Your shopping bag stays saved.
              </p>
            </div>
          </div>
        )}

        {/* Auth Card */}
        <div className="bg-white border border-[#ddd5c9] p-7 sm:p-10">
          {/* Header */}
          <div className="text-center mb-7">
            <span className="cap text-[#b08d4f] block mb-2">Muskan Collection Atelier</span>
            <h1 className="font-serif text-3xl font-normal text-[#1a1816]">
              {mode === 'login' ? 'Sign In to Account' : 'Create Your Account'}
            </h1>
            <p className="text-xs text-[#6f6a63] font-light mt-1.5">
              {mode === 'login'
                ? 'Access your saved delivery address, bookings, and live shipment tracking.'
                : 'Register with your Indian mobile number for instant bookings and tracking.'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 border-b border-[#ddd5c9] mb-6 cap">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`py-3 text-center border-b transition-colors ${
                mode === 'login'
                  ? 'border-[#1a1816] text-[#1a1816]'
                  : 'border-transparent text-[#6f6a63] hover:text-[#1a1816]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`py-3 text-center border-b transition-colors ${
                mode === 'register'
                  ? 'border-[#1a1816] text-[#1a1816]'
                  : 'border-transparent text-[#6f6a63] hover:text-[#1a1816]'
              }`}
            >
              Create Account
            </button>
          </div>

          {errorMsg && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-800 text-xs text-center">
              {errorMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 9890146340 or email"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f6a63] hover:text-[#1a1816]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="atelier-btn w-full py-3.5 mt-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Sign In &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  Full Name <span className="text-[#b08d4f]">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  10-Digit Mobile Number <span className="text-[#b08d4f]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 9890146340"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  Email Address <span className="font-light normal-case tracking-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@example.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block cap text-[10px] text-[#6f6a63] mb-1.5">
                  Create Password <span className="text-[#b08d4f]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6f6a63] absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[1.4]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#ddd5c9] bg-[#fbf9f6] focus:bg-white focus:border-[#1a1816] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f6a63] hover:text-[#1a1816]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="atelier-btn w-full py-3.5 mt-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Create Account &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Security Footnote */}
          <div className="mt-6 pt-5 border-t border-[#ddd5c9] flex items-center justify-center gap-2 text-xs text-[#6f6a63] font-light">
            <ShieldCheck className="w-4 h-4 text-[#b08d4f] stroke-[1.4]" />
            <span>Encrypted authentication · Muskan Collection</span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/collections" className="cap text-[10px] text-[#6f6a63] hover:text-[#1a1816] atelier-link">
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
        <div className="min-h-[70vh] bg-[#fbf9f6] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#1a1816]" />
        </div>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
