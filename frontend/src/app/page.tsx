'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      if (isAuthenticated) {
        router.push('/dashboard');
      } else {
        router.push('/signup');
      }
    };
    init();
  }, [checkAuth, isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-cream-100 flex items-center justify-center">
      <div className="animate-pulse">
        <div className="w-16 h-16 rounded-full bg-brown-600/20" />
      </div>
    </div>
  );
}


