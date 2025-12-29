'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError, isAuthenticated } = useAuthStore();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    clearError();

    if (!email || !password) {
      setFormError('Please fill in all fields');
      return;
    }

    try {
      await login(email, password);
      router.replace('/dashboard');
    } catch {
      setFormError('Invalid email or password');
    }
  };

  return (
    <AuthLayout title="Yay, You're Back!" mascotType="happy">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          showPasswordToggle
          autoComplete="current-password"
          required
        />

        {(formError || error) && (
          <p className="text-sm text-red-500 text-center">
            {formError || error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isLoading}
        >
          Log In
        </Button>

        <p className="text-center text-sm text-[#8B7355] pt-2">
          <Link 
            href="/signup" 
            className="text-[#6B5344] hover:text-[#4A3728] font-medium underline underline-offset-2 transition-colors"
          >
            Let&apos;s be friends!
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
