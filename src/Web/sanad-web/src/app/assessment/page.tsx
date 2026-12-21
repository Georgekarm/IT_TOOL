"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Radar, ShieldCheck } from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { useSanad } from "@/lib/sanad-store";

export default function AssessmentRequestPage() {
  const { lang } = useSanad();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [company, setCompany] = useState("النيل للتجارة والتوزيع");
  const [sector, setSector] = useState("الخدمات المالية غير المصرفية / التجارة");
  const [employees, setEmployees] = useState("150");
  const [country, setCountry] = useState("مصر (FRA / CBE)");
  const [contactName, setContactName] = useState("كريم عادل");
  const [contactEmail, setContactEmail] = useState("karim@nile-trading.eg");
  const [phone, setPhone] = useState("+20 100 000 0000");

  return (
    <div className="min-h-screen bg-girih-light flex flex-col justify-between">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 sm:px-8 h-16 flex items-center justify-between max-w-7xl w-full mx-auto">
        <Link href="/">
          <SanadLogo size="md" lang={lang} />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--lapis-600)]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>رجوع للرئيسية</span>
        </Link>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Assurance Card */}
        <div className="lg:col-span-5 rounded-3xl bg-[#10173B] text-white p-7 space-y-6 shadow-xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-[#FFB494]">
            <Radar className="w-3.5 h-3.5" />
            <span>فحص الـ ١٥ دقيقة الصامت</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
            اعرف درجتك الحقيقية بالدليل قبل ما تدفع جنيه واحد.
          </h1>
          <div className="space-y-4 text-xs sm:text-sm text-[#D0D5EC]">
            {[
              {
                n: "01",
                t: "قراءة فقط 100% بحساب gMSA",
                d: "لا نطلب باسورد Domain Admin ولا نغير أي إعداد أثناء الفحص.",
              },
              {
                n: "02",
                t: "تغطية 8 طبقات في ربع ساعة",
                d: "Active Directory، سياسات GPO، الفايروول، مشاركات الملفات، الباك أب، ورادار الشبكة.",
              },
              {
                n: "03",
                t: "تقريران: تقني لكريم وتنفيذي لطارق",
                d: "أولويات واضحة بالدليل الخام + ملخص لصاحب الشركة جاهز للتفتيش.",
              },
            ].map((item) => (
              <div key={item.n} className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#2440C9] text-white font-mono-tech font-bold text-xs flex items-center justify-center shrink-0">
                  {item.n}
                </span>
                <div>
                  <div className="font-bold text-white">{item.t}</div>
                  <div className="text-xs text-[#B9BDD4] mt-0.5">{item.d}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-[#86F5C8]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>اتصال صادر مشفّر mTLS 1.3 من داخل شبكتك فقط.</span>
          </div>
        </div>

        {/* Right Multi-step Form */}
        <div className="lg:col-span-7 sanad-card-elevated p-7 sm:p-9">
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">بيانات الشركة</h2>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--lapis-50)] text-[var(--lapis-600)]">
                  خطوة ١ من ٢
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">اسم الشركة</span>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">القطاع</span>
                  <input
                    required
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">عدد الموظفين / الأجهزة</span>
                  <input
                    required
                    type="number"
                    min={5}
                    value={employees}
                    onChange={(e) => setEmployees(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">الدولة والإطار الرقابي</span>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  >
                    <option>مصر — شركات خاضعة لتفتيش الرقابة المالية / البنك المركزي</option>
                    <option>مصر — شركات تجارية وصناعية وتكنولوجية (معيار CIS العالمي)</option>
                  </select>
                </label>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm transition cursor-pointer"
                >
                  التالي: بيانات التواصل ←
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(3);
              }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">بيانات مسؤول الشبكة</h2>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[var(--lapis-50)] text-[var(--lapis-600)]">
                  خطوة ٢ من ٢
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">الاسم بالكامل</span>
                  <input
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">البريد الإلكتروني للعمل</span>
                  <input
                    required
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                  />
                </label>
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">رقم الموبايل / واتساب لتأكيد الموعد</span>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                  />
                </label>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm transition cursor-pointer"
                >
                  تأكيد طلب الفحص المجاني
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[var(--secure-bg)] text-[var(--secure)] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-display text-2xl font-bold">
                تم تسجيل طلب فحص {company} بنجاح!
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                تقدر تبدأ دلوقتي فوراً في تجربة معالج ربط السينسور أو استكشاف مساحة العمل التفاعلية لشركة النيل للتجارة.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/onboarding"
                  className="px-5 py-3 rounded-xl bg-[var(--lapis-600)] text-white font-bold text-sm"
                >
                  انتقل لمعالج ربط السينسور ←
                </Link>
                <Link
                  href="/t/nile-trading/today"
                  className="px-5 py-3 rounded-xl border border-[var(--border-strong)] font-bold text-sm"
                >
                  افتح لوحة تحكم النيل للتجارة
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
          سَنَد © 2026 — جميع البيانات مشفرة ومعزولة لكل شركة.
        </span>
      </footer>
    </div>
  );
}
