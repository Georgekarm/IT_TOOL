"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Fingerprint,
  Laptop,
  Lock,
  Sparkles,
} from "lucide-react";
import {
  MeasurementBreakdownPanel,
  SeverityBadge,
  ShieldRing,
} from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

export default function TodayDashboardPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();
  const [showFormula, setShowFormula] = useState(false);

  const {
    lang,
    activeSite,
    resilienceScore,
    measurement,
    findings,
    approvals,
    auditLogs,
    networkAssets,
    createRemediationApproval,
    openCopilotWithContext,
  } = useSanad();

  const visibleFindings = findings.filter(
    (f) =>
      f.status === "open" &&
      (activeSite === "كل الفروع" || f.site === activeSite)
  );
  const pendingApprovals = approvals.filter(
    (a) => a.status === "pending" || a.status === "awaiting_second"
  );
  const unjoinedPcsCount = networkAssets.filter(
    (a) => !a.domainJoined && a.category === "Workstation"
  ).length;

  return (
    <div className="space-y-6">
      {/* Calm Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {lang === "ar"
              ? `مساحة العمل / النهارده • ${activeSite}`
              : `Workspace / Today • ${activeSite}`}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            {lang === "ar" ? "صباح الخير يا كريم" : "Good morning, Karim"}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {visibleFindings.length > 0
              ? lang === "ar"
                ? `نسبة الخطر المكشوف حالياً ${measurement.activeRiskPercent}% (عالجنا ${measurement.remediationProgressPercent}% من المخاطر المكتشفة حتى الآن).`
                : `Active risk is ${measurement.activeRiskPercent}% (${measurement.remediationProgressPercent}% of detected risks remediated).`
              : lang === "ar"
              ? "نسبة الخطر 0% — شبكتك هادية وتحت السيطرة الكاملة ✓"
              : "Active risk is 0% — your network is calm ✓"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFormula((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--lapis-600)] text-xs font-bold cursor-pointer"
          >
            <Calculator className="w-4 h-4 text-[var(--lapis-600)]" />
            <span>
              {showFormula ? "إخفاء تفصيل المعادلة" : "إزاي النسبة دي اتحسبت؟"}
            </span>
          </button>

          {unjoinedPcsCount > 0 && (
            <Link
              href={`/t/${tenantSlug}/directory`}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--copper-100)] text-[var(--copper-600)] text-xs font-bold"
            >
              <Laptop className="w-4 h-4" />
              <span>
                {lang === "ar"
                  ? `${unjoinedPcsCount} أجهزة جديدة جاهزة للضم للدومين`
                  : `${unjoinedPcsCount} LAN PCs ready for Bulk Domain Join`}
              </span>
            </Link>
          )}
          <Link
            href={`/t/${tenantSlug}/simulator`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--lapis-50)] border border-[var(--lapis-500)]/40 text-[var(--lapis-600)] hover:bg-[var(--lapis-100)] text-xs font-bold transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>مختبر محاكاة الهجمات (Digital Twin)</span>
          </Link>
          <Link
            href={`/t/${tenantSlug}/findings`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold transition"
          >
            <span>
              {lang === "ar"
                ? `عرض كل النتائج (${findings.length})`
                : "View All Findings"}
            </span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Expandable Transparent Mathematical Breakdown */}
      {showFormula && (
        <MeasurementBreakdownPanel measurement={measurement} lang={lang} />
      )}

      {/* Hero Resilience Banner + Top Actionable Items */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Start Shield Ring + Real Risk/Remediation Gauges (4 cols) */}
        <div className="lg:col-span-4 sanad-card p-6 flex flex-col items-center justify-between text-center gap-4">
          <div className="w-full flex items-center justify-between">
            <span className="font-bold text-sm">
              {lang === "ar" ? "قياس الحصانة والخطر" : "Measured Resilience"}
            </span>
            <button
              type="button"
              onClick={() => setShowFormula((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--lapis-50)] text-xs font-bold text-[var(--lapis-600)] cursor-pointer"
            >
              {lang === "ar" ? "٣٣ فحص = ١٠٠ نقطة" : "33 Checks = 100 pts"}
            </button>
          </div>

          <ShieldRing
            score={resilienceScore}
            size={186}
            label={lang === "ar" ? "نسبة الحصانة الفعلية" : "Measured Resilience"}
            deltaText={
              lang === "ar"
                ? `100% − ${measurement.activeRiskPercent}% خطر مفتوح`
                : `100% - ${measurement.activeRiskPercent}% open risk`
            }
          />

          <div className="w-full pt-3 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-[var(--critical-bg)]/70">
              <div className="font-mono-tech font-bold text-sm text-[var(--critical)]">
                {measurement.activeRiskPercent}%
              </div>
              <div className="text-[var(--text-secondary)] text-[11px] font-semibold">
                نسبة الخطر
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--secure-bg)]/70">
              <div className="font-mono-tech font-bold text-sm text-[var(--secure)]">
                {measurement.remediationProgressPercent}%
              </div>
              <div className="text-[var(--text-secondary)] text-[11px] font-semibold">
                تم علاجه
              </div>
            </div>
            <div className="p-2 rounded-xl bg-[var(--bg-subtle)]">
              <div className="font-mono-tech font-bold text-sm">
                {measurement.passedRulesCount}/{measurement.totalRulesAudited}
              </div>
              <div className="text-[var(--text-muted)] text-[11px]">فحص سليم</div>
            </div>
          </div>
        </div>

        {/* Right/End Top 3 Priority Actions ("محتاج تتصرف") (8 cols) */}
        <div className="lg:col-span-8 sanad-card p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base">
                {lang === "ar"
                  ? `أعلى المخاطر وزناً (${Math.min(3, visibleFindings.length)} أولويات قصوى)`
                  : "Highest-Weight Risks to Seal"}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {lang === "ar"
                  ? "كل عنصر موضح جنبه وزنه الرياضي في نسبة الخطر وكم سيرفع حصانتك فور توقيعه بالبصمة."
                  : "Each finding shows its exact risk percentage weight recovered upon Passkey approval."}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {visibleFindings
              .slice()
              .sort((a, b) => b.riskPoints - a.riskPoints)
              .slice(0, 3)
              .map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 hover:border-[var(--lapis-500)] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge kind={item.severity} lang={lang} />
                      <span className="text-[11px] font-mono-tech font-bold px-2 py-0.5 rounded bg-[var(--critical-bg)] text-[var(--critical)]">
                        وزن الخطر: −{item.riskPoints}%
                      </span>
                      <span className="text-[11px] font-mono-tech px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                        {item.category} • {item.site}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-[var(--text-primary)] pt-0.5">
                      {lang === "ar" ? item.titleAr : item.titleEn}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                      {item.blastRadiusWarningAr}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCopilotWithContext(item.titleAr)}
                      className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold hover:border-[var(--lapis-500)] cursor-pointer inline-flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
                      <span>اشرحلي</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        createRemediationApproval(item.id);
                        router.push(`/t/${tenantSlug}/approvals`);
                      }}
                      className="px-4 py-2 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold cursor-pointer"
                    >
                      صلّح (+{item.riskPoints}%) ←
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Pending Approvals + Latest Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 sanad-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--lapis-600)]" />
              <span>
                {lang === "ar"
                  ? `موافقات مستنياك (${pendingApprovals.length})`
                  : `Pending Approvals (${pendingApprovals.length})`}
              </span>
            </h2>
            <Link
              href={`/t/${tenantSlug}/approvals`}
              className="text-xs font-bold text-[var(--lapis-600)] hover:underline"
            >
              افتح غرفة الموافقات ←
            </Link>
          </div>

          <div className="space-y-2.5">
            {pendingApprovals.slice(0, 3).map((apr) => (
              <Link
                key={apr.id}
                href={`/t/${tenantSlug}/approvals`}
                className="block p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 hover:border-[var(--lapis-500)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm truncate">
                    {apr.titleAr}
                  </span>
                  <Fingerprint className="w-4 h-4 text-[var(--lapis-600)] shrink-0" />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mt-1.5">
                  <span className="font-mono-tech">{apr.actionCode}</span>
                  <span>
                    {apr.secondApproverRequired
                      ? "خطر عالي • بصمتان"
                      : "بصمة واحدة"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 sanad-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base">
              {lang === "ar" ? "آخر النشاط ورصد التعديلات الخارجية" : "Recent Activity & Drift"}
            </h2>
            <Link
              href={`/t/${tenantSlug}/activity`}
              className="text-xs font-bold text-[var(--lapis-600)] hover:underline"
            >
              السجل الكامل وفحص السلسلة ←
            </Link>
          </div>

          <div className="space-y-2.5">
            {auditLogs.slice(0, 3).map((log) => (
              <div
                key={log.seq}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <SeverityBadge kind={log.severity} lang={lang} />
                    <span className="font-bold text-xs sm:text-sm">
                      {log.titleAr}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {log.detailAr}
                  </p>
                </div>
                <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                  {log.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Infrastructure Subsystem Health Strip */}
      <div className="sanad-card p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        {[
          { label: "سينسور القاهرة والإسكندرية", val: "متصل • mTLS", ok: true },
          { label: "مزامنة Active Directory", val: "سليمة (USN Live)", ok: true },
          { label: "الفايروول (FortiGate/Sophos/Cisco)", val: "3 أجهزة متصلة", ok: true },
          { label: "نسخ Veeam الاحتياطي", val: "يحتاج مراجعة (5 أيام)", ok: false },
          { label: "سلسلة السجل الجنائي SHA-256", val: "موثّقة بالكامل ✓", ok: true },
        ].map((sys) => (
          <div
            key={sys.label}
            className="p-3 rounded-xl bg-[var(--bg-subtle)]/55 flex flex-col justify-between gap-1"
          >
            <span className="text-[var(--text-muted)] text-[11px]">{sys.label}</span>
            <span
              className="font-bold flex items-center gap-1.5"
              style={{ color: sys.ok ? "var(--secure)" : "var(--warning)" }}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{sys.val}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
