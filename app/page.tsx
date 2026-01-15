'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Not logged in - go to login
        router.replace('/login');
      } else if (!userData?.hasConsented) {
        // Logged in but hasn't completed onboarding
        router.replace('/onboarding');
      } else {
        // Logged in and consented - go to chat
        router.replace('/chat');
      }
    }
  }, [user, userData, loading, router]);

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-lg animate-pulse">
        <h1 className="logo">AURA</h1>
        <div className="spinner" />
      </div>
    </main>
  );
}
