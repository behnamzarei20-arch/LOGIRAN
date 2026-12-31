import { useState } from 'react';
import { AuthPage } from '@/pages/auth/AuthPage';
import { useAuth } from '@/contexts/AuthContext';
import ShipperOnboardingApp from '@/pages/owner/ShipperOnboardingApp';

export default function OwnerRoute() {
  const { session, profile, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (loading) {
    return <main dir="rtl" className="flex min-h-[100dvh] items-center justify-center bg-slate-50 text-slate-700">در حال بررسی حساب صاحب کالا...</main>;
  }
  if (!session || !profile) {
    return <AuthPage mode={authMode} onModeChange={setAuthMode} />;
  }

  // All authenticated users enter the same server-gated onboarding flow.
  // No browser-side role flag grants shipper access; the server activates membership
  // only after the KYC v2 review and authorized role decision.
  return <ShipperOnboardingApp />;
}
