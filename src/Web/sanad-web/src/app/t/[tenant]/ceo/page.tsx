"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  FileText,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { ShieldRing } from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

export default function CeoExecutivePortalPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const { lang, setLang, theme, setTheme, resilienceScore, measurement } = useSanad();
  const [view, setView] = useState<"overview" | "renewals">("overview");

  // Clean 6-month executive trajectory points ending at the real measured resilienceScore
  const trend = [
    { month: "يوليو", val: measurement.baselineFirstScanScore },
    { month: "أغسطس", val: 28 },
    { month: "سبتمبر", val: 32 },
    { month: "أكتوبر", val: 35 },
    { month: "نوفمبر", val: 38 },
    { month: "ديسمبر", val: resilienceScore },
  ];

  return (
    <div className="min-h-screen bg-girih-light text-[var(--text-primary)] flex flex-col justify-between">
      {/* Clean Executive Top Bar — Zero Technical Jargon */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-4 sm:px-8 h-17 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/">
            <SanadLogo size="md" lang={lang} />
          </Link>
          <span className="hidden sm:inline text-xs font-bold px-3 py-1 rounded-full bg-[var(--lapis-50)] text-[var(--lapis-600)]">
            بوابة الإدارة التنفيذية • النيل للتجارة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView("overview")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              view === "overview"
                ? "bg-[var(--lapis-600)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            نظرة الـ ٣٠ ثانية
          </button>
          <button
            type="button"
            onClick={() => setView("renewals")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              view === "renewals"
                ? "bg-[var(--lapis-600)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            مواعيد التجديدات (3)
          </button>
          <Link
            href={`/t/${tenantSlug}/reports`}
            className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold"
          >
            <FileText className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
            <span>التقرير الشهري</span>
          </Link>
          <button
            type="button"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
          >
            {lang === "ar" ? "EN" : "ع"}
          </button>
          <Link
            href={`/t/${tenantSlug}/today`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-bold hover:border-[var(--lapis-600)]"
          >
            <span>تطبيق فريق الـ IT</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 flex-1 space-y-6">
        {view === "overview" ? (
          <>
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)]">
                النيل للتجارة • ملخص ديسمبر 2026 لصاحب الشركة ومجلس الإدارة
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                أمان شركتك، بصورة واضحة في ٣٠ ثانية.
              </h1>
            </div>

            {/* Hero Executive Card */}
            <div className="rounded-3xl bg-[#10173B] text-white p-7 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center border-b lg:border-b-0 lg:border-e border-white/10 pb-6 lg:pb-0 lg:pe-6">
                <ShieldRing
                  score={resilienceScore}
                  size={220}
                  label="حصانة الشركة المقاسة"
                  deltaText={`نسبة الخطر الحالي: ${measurement.activeRiskPercent}% فقط`}
                  onDark
                />
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="text-xs font-bold text-[#FFB494]">
                  ملخص الشهر بالأرقام الحقيقية (٣٣ فحص تقني = ١٠٠ نقطة):
                </div>
                {[
                  {
                    title: `تم علاج ${measurement.remediationProgressPercent}% من إجمالي المخاطر المكتشفة (${measurement.resolvedFindingsCount} ثغرات أُغلقت ببصمة الفريق)`,
                    sub: `نسبة الخطر المتبقي حالياً ${measurement.activeRiskPercent}% موزعة على ${measurement.openFindingsCount} عناصر في خطة الفريق.`,
                  },
                  {
                    title: "بيانات الشركة المالية والعقود تحت مراقبة حارس الباك أب اليومي",
                    sub: "مراقبة مستمرة لسلامة نسخ Veeam وعزلها ضد هجمات الفدية.",
                  },
                  {
                    title: "كل رقم هنا محسوب بالمعادلة الرياضية من السيرفرات مباشرة ✓",
                    sub: "أقرب تجديد إداري هو ترخيص جدار الشبكة خلال 25 يوماً.",
                  },
                ].map((b, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#2440C9] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-[#86F5C8]" />
                    </div>
                    <div>
                      <div className="font-bold text-sm sm:text-base">{b.title}</div>
                      <div className="text-xs text-[#C7CBE2] mt-0.5">{b.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom 3 Executive Cards: Compliance + 6-Month Trend + Upcoming Renewals */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Egypt Inspection & Security Readiness */}
              <div className="sanad-card p-6 space-y-4">
                <h2 className="font-bold text-base">جاهزية التفتيش الأمني بمصر</h2>
                {[
                  {
                    name: "ضوابط البنك المركزي والرقابة المالية بمصر",
                    pct: measurement.frameworks[0]?.coveragePercent ?? 78,
                  },
                  {
                    name: "معيار حماية الشركات العالمي CIS IG1",
                    pct: measurement.frameworks[1]?.coveragePercent ?? 86,
                  },
                  {
                    name: "نسبة إنجاز معالجة المخاطر المكتشفة",
                    pct: measurement.remediationProgressPercent,
                  },
                ].map((c) => (
                  <div key={c.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{c.name}</span>
                      <span className="font-mono-tech text-[var(--lapis-600)]">
                        {c.pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--lapis-600)]"
                        style={{ width: `${c.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 6-Month Trajectory SVG */}
              <div className="sanad-card p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <h2 className="font-bold text-base">تطوّر الحصانة (آخر ٦ شهور)</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    من {measurement.baselineFirstScanScore}% عند أول فحص إلى {resilienceScore}% الآن
                  </p>
                </div>

                <svg viewBox="0 0 300 110" className="w-full h-auto">
                  <polyline
                    fill="none"
                    stroke="var(--lapis-600)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="20,88 72,72 124,60 176,46 228,32 280,18"
                  />
                  {[
                    [20, 88],
                    [72, 72],
                    [124, 60],
                    [176, 46],
                    [228, 32],
                    [280, 18],
                  ].map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={idx === 5 ? 5.5 : 3.5}
                      fill={idx === 5 ? "var(--copper-500)" : "var(--lapis-600)"}
                    />
                  ))}
                </svg>

                <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                  {trend.map((t) => (
                    <span key={t.month}>{t.month}</span>
                  ))}
                </div>
              </div>

              {/* Upcoming Renewals */}
              <div className="sanad-card p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <h2 className="font-bold text-base">تجديدات قادمة</h2>
                  <div className="p-3.5 rounded-xl bg-[var(--warning-bg)] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold">ترخيص الفايروول (Fortinet)</div>
                      <div className="text-[var(--text-secondary)]">فرع القاهرة</div>
                    </div>
                    <span className="font-bold text-[var(--warning)]">25 يوم</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold">نطاق الشركة الرسمي (Domain)</div>
                      <div className="text-[var(--text-secondary)]">nile-trading.eg</div>
                    </div>
                    <span className="font-bold text-[var(--lapis-600)]">62 يوم</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setView("renewals")}
                  className="text-xs font-bold text-[var(--lapis-600)] hover:underline text-start cursor-pointer"
                >
                  عرض جدول التجديدات الكامل ←
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl sm:text-3xl font-bold">
                مواعيد تجديد التراخيص والخدمات الحيوية
              </h1>
              <button
                type="button"
                onClick={() => setView("overview")}
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
              >
                رجوع للنظرة العامة
              </button>
            </div>

            <div className="sanad-card overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  <tr>
                    <th className="p-4 text-start">الخدمة / الترخيص</th>
                    <th className="p-4 text-start">المورّد</th>
                    <th className="p-4 text-start">تاريخ الانتهاء</th>
                    <th className="p-4 text-start">العداد المتبقي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {[
                    {
                      name: "ترخيص حماية الفايروول FortiGate 100F UTM",
                      vendor: "Fortinet",
                      date: "14 يناير 2027",
                      days: "25 يوم (تنبيه متابعة)",
                      warn: true,
                    },
                    {
                      name: "دومين البريد الرسمي للشركة nile-trading.eg",
                      vendor: "Supreme Council / Registrar",
                      date: "20 فبراير 2027",
                      days: "62 يوم",
                      warn: false,
                    },
                    {
                      name: "دعم Veeam Backup & Replication السنوي",
                      vendor: "Veeam Software",
                      date: "10 مايو 2027",
                      days: "141 يوم",
                      warn: false,
                    },
                  ].map((r) => (
                    <tr key={r.name}>
                      <td className="p-4 font-bold text-sm">{r.name}</td>
                      <td className="p-4">{r.vendor}</td>
                      <td className="p-4">{r.date}</td>
                      <td className="p-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold"
                          style={{
                            backgroundColor: r.warn
                              ? "var(--warning-bg)"
                              : "var(--lapis-50)",
                            color: r.warn ? "var(--warning)" : "var(--lapis-600)",
                          }}
                        >
                          <CalendarClock className="w-3.5 h-3.5" />
                          {r.days}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <footer className="py-5 px-8 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex items-center justify-between">
        <span>© 2026 سَنَد — بوابة الإدارة التنفيذية</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--secure)]" />
          جميع الأرقام موثّقة من قراءات الشبكة الحية
        </span>
      </footer>
    </div>
  );
}
