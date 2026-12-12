import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdminRole } from '../types/admin';
import { ROLE_LABELS } from '../utils/permissions';

const loginSchema = z.object({
  email: z.string().email('Enter a valid administrator email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS: { role: AdminRole; email: string; scope: string }[] = [
  { role: 'SUPER_ADMIN', email: 'superadmin@encripted.in', scope: 'Full control, roles, settings & publishing' },
  { role: 'ADMIN', email: 'admin@encripted.in', scope: 'Storefront, catalog, orders & analytics' },
  { role: 'CONTENT_MANAGER', email: 'content@encripted.in', scope: 'Homepage builder, mega menu, media & pages' },
  { role: 'INVENTORY_MANAGER', email: 'inventory@encripted.in', scope: 'Products, stock levels & order fulfillment' },
];

export const AdminLoginPage: React.FC = () => {
  const { isAuthenticated, login, loginAsRole } = useAdminAuth();
  const navigate = useNavigate();
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'superadmin@encripted.in',
      password: 'encripted2026',
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = (values: LoginValues) => {
    const res = login(values.email, values.password);
    if (!res.ok) {
      setAuthError(res.error ?? 'Authentication failed.');
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Architectural Editorial Column */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#171717] text-[#F5F4F0] p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[10px] tracking-[0.24em] uppercase text-[#A99B89] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </Link>
          <div className="mt-14">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#A99B89]">
              INTERNAL OPERATIONS SUITE
            </p>
            <h1 className="text-3xl font-extrabold tracking-[0.28em] uppercase text-[#FFFFFF] mt-3">
              ENCRIPTED
            </h1>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#A99B89] mt-1">
              ADMINISTRATION PORTAL
            </p>
          </div>
        </div>

        <div className="relative z-10 my-10 border border-white/10 overflow-hidden bg-[#111111]">
          <img
            src="/images/campaign-banner.jpg"
            alt="ENCRIPTED Winter 2026 Editorial"
            className="w-full h-72 object-cover object-top opacity-80 grayscale"
          />
          <div className="p-4 border-t border-white/10">
            <p className="text-[9px] tracking-[0.24em] uppercase text-[#A99B89]">
              ACTIVE CAMPAIGN
            </p>
            <p className="text-[12px] tracking-[0.14em] uppercase text-[#FFFFFF] mt-1">
              WINTER 2026 — THE WINTER EDIT
            </p>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-[#85817A] space-y-1.5 border-t border-white/10 pt-5">
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#A99B89] flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SECURITY &amp; MOCK-SESSION NOTICE</span>
          </p>
          <p className="leading-relaxed">
            Running in local mock API mode. Role-based checks here govern UI access; connect a
            verified backend identity provider to enforce RBAC server-side in production.
          </p>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-between">
            <span className="text-lg font-extrabold tracking-[0.26em] text-[#191919]">
              ENCRIPTED ADMIN
            </span>
            <Link
              to="/"
              className="text-[10px] tracking-[0.2em] uppercase text-[#85817A] hover:text-[#191919]"
            >
              Storefront ↗
            </Link>
          </div>

          <div className="bg-[#FFFFFF] border border-[#E8E6E1] p-8 sm:p-10">
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A99B89]">
              <Lock className="w-3.5 h-3.5" />
              <span>ADMINISTRATOR SIGN IN</span>
            </div>
            <h2 className="font-editorial text-3xl text-[#191919] mt-2">
              Access ENCRIPTED Studio
            </h2>
            <p className="text-[13px] text-[#85817A] mt-1.5">
              Sign in to manage products, storefront layout, mega menus, orders, and inventory.
            </p>

            {authError && (
              <div className="mt-5 p-3.5 bg-[#FBF2F2] border border-[#E5C5C5] text-[12px] text-[#8A2C2C]">
                {authError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-4 py-3 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.email && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-[0.2em] uppercase text-[#191919] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  {...register('password')}
                  className="w-full bg-[#F5F4F0] border border-[#E8E6E1] px-4 py-3 text-[13px] text-[#191919] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#191919]"
                />
                {errors.password && (
                  <p className="text-[11px] text-[#8A2C2C] mt-1">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-[#191919] text-[#F5F4F0] py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase hover:bg-[#333333] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Enter Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Demo Role Switcher Cards */}
            <div className="mt-8 pt-6 border-t border-[#E8E6E1]">
              <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#85817A] mb-3">
                QUICK DEMO ACCESS BY ROLE
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => {
                      setValue('email', acc.email);
                      loginAsRole(acc.role);
                      navigate('/admin', { replace: true });
                    }}
                    className="text-left p-3 border border-[#E8E6E1] bg-[#F5F4F0]/60 hover:border-[#191919] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#191919]">
                      {ROLE_LABELS[acc.role]}
                    </p>
                    <p className="text-[11px] text-[#85817A] mt-0.5 line-clamp-2 leading-snug">
                      {acc.scope}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
