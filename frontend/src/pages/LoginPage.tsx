import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractApiError } from '../lib/utils';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Alert, Button, Input } from '../components/ui';
import { EASE_PREMIUM } from '../components/landing/MotionPrimitives';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/technician/dashboard'}
        replace
      />
    );
  }

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticated = await login(values);
      const requested = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      if (requested && requested !== '/login') {
        navigate(requested, { replace: true });
      } else {
        navigate(
          authenticated.role === 'SUPER_ADMIN'
            ? '/admin/dashboard'
            : '/technician/dashboard',
          { replace: true },
        );
      }
    } catch (err) {
      setServerError(extractApiError(err, 'Unable to sign in. Please verify your credentials.'));
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen grid lg:grid-cols-12 bg-[#0B1E26]">
        {/* Left Cinematic Automotive Panel */}
        <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 overflow-hidden">
          <motion.img
            initial={{ scale: 1.08, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 0.85 }}
            transition={{ duration: 1.1, ease: EASE_PREMIUM }}
            src="/assets/hero-engine.jpg"
            alt="Precision automotive engine block, alternator, and timing gears"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#0B1E26]/92 via-[#102A35]/78 to-[#147D72]/35"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#35B7A1]/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute top-24 right-12 h-64 w-64 rounded-full bg-[#D9B77E]/12 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" aria-label="Back to PARTSPHERE home">
              <BrandLogo inverted />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DCE6EA]/80 hover:text-[#35B7A1] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: EASE_PREMIUM }}
            className="relative z-10 max-w-xl space-y-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B77E]/45 bg-[#D9B77E]/12 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D9B77E]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Parts. Trusted Supply.
            </div>
            <h1 className="font-display text-4xl xl:text-[46px] font-bold text-white leading-[1.08] tracking-[-0.025em]">
              Welcome to a Smarter
              <span className="block text-[#35B7A1] mt-1">Parts Network.</span>
            </h1>
            <p className="text-sm sm:text-[15px] text-[#DCE6EA]/85 leading-relaxed max-w-lg">
              Access verified procurement, vehicle compatibility checks, transparent quotations, offline payment verification, and tracked spare-parts fulfilment in one disciplined workspace.
            </p>
          </motion.div>

          <div className="relative z-10 flex items-center justify-between text-[11px] text-[#B8C7CC]/80 border-t border-white/15 pt-5">
            <span>PARTSPHERE Automotive B2B Platform</span>
            <span className="text-[#D9B77E]">Protected Role-Based Access</span>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-6 xl:col-span-5 bg-[#F4F7F5] flex flex-col justify-center p-6 sm:p-10 relative">
          <div className="w-full max-w-[430px] mx-auto space-y-6">
            <div className="flex items-center justify-between lg:hidden">
              <Link to="/">
                <BrandLogo />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#147D72] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </Link>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_PREMIUM }}
              className="bg-white border border-[#E2EAE6] rounded-2xl shadow-[0_18px_48px_-20px_rgba(16,42,53,0.18)] p-7 sm:p-8"
            >
              <div className="mb-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#147D72] mb-1.5">
                  Secure Sign In
                </p>
                <h2 className="font-display text-2xl font-bold text-[#102A35] tracking-[-0.02em]">
                  Sign in to PARTSPHERE
                </h2>
                <p className="text-xs text-[#5A6B7C] mt-1">
                  Authorized access for Super Admin and registered Technicians.
                </p>
              </div>

              {serverError && (
                <Alert variant="danger" className="mb-5">
                  {serverError}
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@partsphere.in"
                  autoComplete="email"
                  required
                  leftIcon={<Mail className="h-4 w-4" />}
                  error={errors.email?.message}
                  {...register('email')}
                />

                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  leftIcon={<Lock className="h-4 w-4" />}
                  error={errors.password?.message}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-[#8292A1] hover:text-[#102A35] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                  {...register('password')}
                />

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full mt-2"
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Sign In
                </Button>
              </form>

              <div className="mt-6 pt-5 border-t border-[#E2EAE6] space-y-3">
                <div className="flex items-center justify-between text-xs text-[#5A6B7C]">
                  <span>New technician or workshop?</span>
                  <Link
                    to="/register"
                    className="font-semibold text-[#147D72] hover:text-[#0F665D] hover:underline"
                  >
                    Register as Technician
                  </Link>
                </div>
                <div className="flex items-center justify-between text-xs text-[#5A6B7C]">
                  <span>Want to supply spare parts?</span>
                  <Link
                    to="/vendor-register"
                    className="font-semibold text-[#102A35] hover:text-[#147D72] hover:underline"
                  >
                    Supplier Registration
                  </Link>
                </div>
                <Alert variant="warning" title="No Supplier Login Access">
                  External spare parts suppliers are managed exclusively by Super Admin and do not receive login credentials.
                </Alert>
              </div>
            </motion.div>

            <p className="text-center text-[11px] text-[#8292A1]">
              Protected by Laravel Sanctum authentication, role-based access control &amp; rate limiting.
            </p>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
