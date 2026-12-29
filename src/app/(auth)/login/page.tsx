import Image from 'next/image';
import { LoginForm } from '@/components/auth/login-form';

export default function Login() {
  return (
    <div className="grid min-h-dvh w-full bg-card lg:grid-cols-[1.5fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <Image
          src="/images/login-spheres.png"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 60vw, 0px"
          className="object-cover"
        />
      </div>
      <div className="flex min-h-dvh items-center justify-center px-6 py-12 sm:px-12 lg:px-16">
        <LoginForm />
      </div>
    </div>
  );
}
