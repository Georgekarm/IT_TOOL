"use client";

import React, { useState } from "react";
import { CheckCircle2, Printer } from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import {
  PendingStageBanner,
  ShieldRing,
} from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

export default function ReportsPage() {
  const { lang, resilienceScore, measurement } = useSanad();
  const [reportType, setReportType] = useState<"ceo" | "compliance" | "assessment">("ceo");
  const [reportLang, setReportLang] = useState<"ar" | "en">("ar");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            مساحة العمل / مركز التقارير التنفيذية والرقابية
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            التقارير ومعاينة المستندات (A4)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            رتّب أدلة الفحص والامتثال في تقرير أنيق جاهز للمشاركة مع صاحب الشركة أو مدقق الرقابة المالية.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--lapis-600)] text-xs font-bold cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[var(--lapis-600)]" />
          <span>طباعة المعاينة الحالية من المتصفح</span>
        </button>
      </div>

      {/* Honest Pending-Stage Notice for Day 17 Server-Side PDF Engine */}
      <PendingStageBanner
        dayRange="Day 17 • قيد الاستكمال في الأسبوع الثالث"
        titleAr="معاينة التقرير الحية جاهزة — محرك توليد وجدولة ملفات PDF من السيرفر في تاسك اليوم ١٧"
        titleEn="Live A4 Report Preview Ready — Server-Side PDF Generation & Scheduled Email Engine on Day 17"
        detailAr="المعاينة بالأسفل تعكس درجة حصانتك الحية الحالية بدون الخطوط المقلمة القديمة. توليد ملف PDF الرسمي الموقّع من الباك إند (Sanad.Modules.Reporting) وإرساله الشهري التلقائي مجدول في اليوم 17."
        detailEn="The A4 layout below reflects your live resilience score cleanly (replacing the striped cover design). Server-side signed PDF generation in Sanad.Modules.Reporting will be wired on Day 17."
        lang={lang}
      />

      {/* Report Configuration Bar */}
      <div className="sanad-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ceo" as const, label: "الملخص الشهري للـ CEO" },
            { id: "compliance" as const, label: "تقرير جاهزية التفتيش بمصر (CBE / FRA)" },
            { id: "assessment" as const, label: "تقرير فحص الـ 15 دقيقة" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setReportType(t.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                reportType === t.id
                  ? "bg-[var(--lapis-600)] text-white"
                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)]">
          <button
            type="button"
            onClick={() => setReportLang("ar")}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              reportLang === "ar" ? "bg-[var(--bg-surface)] shadow-xs" : ""
            }`}
          >
            العربية (RTL)
          </button>
          <button
            type="button"
            onClick={() => setReportLang("en")}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
              reportLang === "en" ? "bg-[var(--bg-surface)] shadow-xs" : ""
            }`}
          >
            English (LTR)
          </button>
        </div>
      </div>

      {/* Redesigned Clean A4 Two-Page Spread (Zero horizontal line stripes — clean architectural Girih & Lapis card!) */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        dir={reportLang === "ar" ? "rtl" : "ltr"}
      >
        {/* Page 1: Clean Architectural Cover */}
        <div className="rounded-2xl overflow-hidden border border-[var(--border-strong)] shadow-lg bg-white text-[#141726] flex flex-col justify-between min-h-[540px]">
          <div className="bg-girih-dark text-white p-8 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <SanadLogo
                size="md"
                variant="light-on-dark"
                lang={reportLang}
              />
              <span className="font-mono-tech text-xs text-[#B9BDD4]">
                12 / 2026 • {reportType.toUpperCase()}
              </span>
            </div>

            <div className="my-8 space-y-3">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-[#FFB494]">
                {reportLang === "ar"
                  ? "نسخة الإدارة التنفيذية • النيل للتجارة"
                  : "Executive Edition • Nile Trading Co."}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                {reportLang === "ar"
                  ? "صورة واضحة وموثّقة لأمان شركتك."
                  : "A clear, verified picture of your security."}
              </h2>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4 border-t border-white/10">
              <ShieldRing score={resilienceScore} size={132} onDark />
              <div className="text-end text-xs text-[#C7CBE2] space-y-1">
                <div className="font-bold text-white text-sm">
                  {reportLang === "ar" ? "النيل للتجارة" : "Nile Trading Co."}
                </div>
                <div>
                  {reportLang === "ar"
                    ? "فرع القاهرة والإسكندرية"
                    : "Cairo & Alexandria Sites"}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#FAF8F4] flex items-center justify-between text-xs text-[#4A4F63]">
            <span>
              {reportLang === "ar"
                ? "سَنَد • تقرير خاص وسري"
                : "Sanad • Confidential Executive Summary"}
            </span>
            <span className="font-mono-tech">01 / 02</span>
          </div>
        </div>

        {/* Page 2: Executive Proof Summary */}
        <div className="rounded-2xl border border-[var(--border-strong)] shadow-lg bg-white text-[#141726] p-8 flex flex-col justify-between min-h-[540px]">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#E6E0D4] pb-4">
              <div>
                <div className="text-xs font-bold text-[#2440C9]">
                  {reportLang === "ar" ? "الملخص التنفيذي" : "Executive Summary"}
                </div>
                <h3 className="font-display text-2xl font-bold mt-0.5">
                  {reportLang === "ar"
                    ? "إيه اللي اتحسّن وإيه المطلوب؟"
                    : "What improved & current readiness"}
                </h3>
              </div>
              <span className="font-display text-3xl font-bold text-[#2440C9] tabular-nums">
                {resilienceScore}%
              </span>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              {[
                reportLang === "ar"
                  ? "فحص 1,240 كائن في الدليل و 18 سياسة مجموعة و 63 جهاز على الشبكة بدون توقف."
                  : "Audited 1,240 AD objects, 18 GPOs, and 63 LAN devices with zero downtime.",
                reportLang === "ar"
                  ? "جميع التغييرات المنفذة تمت بعد فحص الأثر الجانبي وتوقيع البصمة (WebAuthn)."
                  : "Every remediation verified via Blast-Radius checks and hardware Passkey signatures.",
                reportLang === "ar"
                  ? `نسبة الخطر الحالي ${measurement.activeRiskPercent}% وتمت معالجة ${measurement.remediationProgressPercent}% من المخاطر المكتشفة.`
                  : `Active risk is ${measurement.activeRiskPercent}% with ${measurement.remediationProgressPercent}% of detected risks remediated.`,
              ].map((line, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E6E0D4] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#1A9E6F] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { k: "الخطر الحالي", v: `${measurement.activeRiskPercent}%` },
                { k: "تم علاجه", v: `${measurement.remediationProgressPercent}%` },
                {
                  k: "تفتيش مصر CBE/FRA",
                  v: `${measurement.frameworks[0]?.coveragePercent ?? 78}%`,
                },
              ].map((m) => (
                <div
                  key={m.k}
                  className="p-3.5 rounded-xl border border-[#E6E0D4] text-center"
                >
                  <div className="font-mono-tech text-[11px] text-[#4A4F63]">
                    {m.k}
                  </div>
                  <div className="font-display text-xl font-bold text-[#2440C9] mt-1">
                    {m.v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6E0D4] flex items-center justify-between text-xs text-[#7C8197]">
            <span>SHA-256 Ledger Verified</span>
            <span className="font-mono-tech">02 / 02</span>
          </div>
        </div>
      </div>
    </div>
  );
}
