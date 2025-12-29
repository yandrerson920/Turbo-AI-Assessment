'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function SignUpPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError, isAuthenticated } = useAuthStore();
  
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

    // Basic validation
    if (!email || !password) {
      setFormError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return;
    }

    try {
      await register(email, password);
      // Redirect to login page after successful registration
      router.push('/login');
    } catch {
      setFormError('Registration failed. Please try again.');
    }
  };

  return (
    <AuthLayout title="Yay, New Friend!" mascotType="sleeping">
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
          autoComplete="new-password"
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
          Sign Up
        </Button>

        <p className="text-center text-sm text-[#8B7355] pt-2">
          <Link 
            href="/login" 
            className="text-[#6B5344] hover:text-[#4A3728] font-medium underline underline-offset-2 transition-colors"
          >
            We&apos;re already friends!
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
