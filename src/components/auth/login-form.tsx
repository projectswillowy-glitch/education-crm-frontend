'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { loginSchema } from '@/schema/user-schema';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import { APP_CONFIG } from '@/config/app';
import { ErrorMessage } from '@/components/ui/error-message';

import type { LoginData } from '@/types/auth';

type LoginFormData = LoginData;

export function LoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setErrorMessage(undefined);
    try {
      const { error } = await authClient.signIn.email(data);
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setErrorMessage('Sign-in is unavailable. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="w-full max-w-sm" aria-labelledby="login-heading">
      <div className="mb-14 flex items-center justify-center gap-3">
        <Image src="/favicon.svg" width={36} height={36} alt="" />
        <span className="text-lg font-semibold tracking-tight">{APP_CONFIG.name}</span>
      </div>
      <h1 id="login-heading" className="text-center text-3xl font-semibold tracking-tight text-foreground">
        Welcome back
      </h1>
      <p className="mt-3 mb-9 text-center text-sm leading-6 text-muted-foreground">
        Sign in to continue managing your students, courses, and admissions.
      </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      className="h-12 rounded-xl bg-background/40 px-4"
                      autoComplete="email"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      className="h-12 rounded-xl bg-background/40 px-4"
                      autoComplete="current-password"
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ErrorMessage message={errorMessage} />

            <Button type="submit" className="mt-2 h-12 w-full rounded-xl text-sm font-semibold" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
        </Form>
    </section>
  );
}
