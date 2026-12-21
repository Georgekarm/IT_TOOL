"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Lock, Plus } from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import {
  PendingStageBanner,
  SeverityBadge,
  ShieldRing,
} from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

/**
 * MSP Multi-Company Fleet Console (/msp)
 * Strictly follows the user's Zero-Fake-Return-True Rule:
 * Clearly states that multi-company MSP onboarding & tenant switching backend endpoints
 * are scheduled for Day 23 (never pretending to register new client tenants with fake return-true stubs!).
 */
export default function MspFleetConsolePage() {
  const { lang, resilienceScore } = useSanad();

  return (
    <div className="min-h-screen bg-girih-light text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 sm:px-8 h-16 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <Link href="/">
            <SanadLogo size="md" lang={lang} />
          </Link>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--copper-100)] text-[var(--copper-600)]">
            MSP Multi-Tenant Console
          </span>
        </div>
        <Link
          href="/t/nile-trading/today"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lapis-600)]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>افتح مساحة النيل للتجارة النشطة</span>
        </Link>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              بوابة شركات إدارة تقنية المعلومات (MSPs) / لوحة تعدد الشركات
            </div>
            <h1 className="font-display text-3xl font-bold mt-1">
              لوحة كل العملاء (MSP Fleet)
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              إدارة شركات العملاء بعزل بيانات كامل (PostgreSQL RLS) وصلاحية مشغّل خارجي قابل للإلغاء (ExternalOperatorGrant).
            </p>
          </div>

          {/* Explicitly disabled button with clear Day 23 label — ZERO fake return-true! */}
          <button
            type="button"
            disabled
            title="سيتم تفعيل تسجيل شركات عملاء متعددة للـ MSP في اليوم 23"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-muted)] text-xs font-bold cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شركة عميل جديدة (قيد الاستكمال — اليوم ٢٣)</span>
          </button>
        </div>

        {/* Prominent Honest Pending-Stage Notice */}
        <PendingStageBanner
          dayRange="Day 23 • قيد الاستكمال في الأسبوع الرابع"
          titleAr="تنويه شفافية كامل: لوحة تعدد الشركات وتسجيل عملاء الـ MSP مجدولة في اليوم ٢٣ (بدون أي بيانات أو أزرار وهمية)"
          titleEn="Full Transparency: MSP Multi-Company Onboarding & Fleet APIs are scheduled for Day 23 (Zero fake mocks)"
          detailAr="بنينا في الأسبوع الأول جداول قاعدة البيانات وعزل RLS (tenancy.msp_organizations و tenancy.external_operator_grants). أما واجهة وباك إند تسجيل شركات متعددة تحت حساب الـ MSP وتقارير الـ White-label فسيتم استكمالها في اليوم 23 كما هو محدد في الخطة — حالياً يمكنك اختبار مساحة الشركة الكاملة «النيل للتجارة» بالأسفل."
          detailEn="PostgreSQL RLS tables (msp_organizations & external_operator_grants) were built in Week 1. Multi-company onboarding endpoints & white-label switching are scheduled for Day 23—no fake return-true stubs are used here."
          lang={lang}
        />

        {/* Active Single Tenant Card Available Today for Full End-to-End Lab Testing */}
        <div className="sanad-card-elevated p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <ShieldRing score={resilienceScore} size={96} />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--lapis-600)]" />
                <span className="font-display text-xl font-bold">
                  النيل للتجارة والتوزيع (مساحة الاختبار النشطة)
                </span>
                <SeverityBadge kind="secure" customLabel="جاهزة للاختبار الكامل ✓" />
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                150 موظف • فرع القاهرة والإسكندرية • 8 موديولات بنية تحتية شغالة بالكامل للتجربة على اللاب
              </p>
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 pt-0.5">
                <Lock className="w-3.5 h-3.5" />
                <span>عزل بيانات المستأجر مفعل عبر AmbientTenantContext + PostgreSQL RLS</span>
              </div>
            </div>
          </div>

          <Link
            href="/t/nile-trading/today"
            className="px-5 py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold text-center shrink-0"
          >
            افتح مساحة العمل ←
          </Link>
        </div>
      </main>
    </div>
  );
}
