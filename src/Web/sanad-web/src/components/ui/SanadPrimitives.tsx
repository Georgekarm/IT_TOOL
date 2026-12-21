"use client";

import React, { useEffect } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Fingerprint,
  Info,
  Lock,
  ShieldCheck,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import type { NetworkMeasurementReport } from "@/lib/scoring-engine";

export type SeverityKind =
  | "critical"
  | "high"
  | "warning"
  | "secure"
  | "drift"
  | "info";

const SEVERITY_META: Record<
  SeverityKind,
  {
    ar: string;
    en: string;
    bg: string;
    fg: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  critical: {
    ar: "حرج",
    en: "Critical",
    bg: "var(--critical-bg)",
    fg: "var(--critical)",
    Icon: AlertOctagon,
  },
  high: {
    ar: "عالي",
    en: "High",
    bg: "var(--high-bg)",
    fg: "var(--high)",
    Icon: AlertTriangle,
  },
  warning: {
    ar: "متابعة",
    en: "Warning",
    bg: "var(--warning-bg)",
    fg: "var(--warning)",
    Icon: Clock,
  },
  secure: {
    ar: "سليم",
    en: "Secure",
    bg: "var(--secure-bg)",
    fg: "var(--secure)",
    Icon: CheckCircle2,
  },
  drift: {
    ar: "تعديل خارجي",
    en: "External Drift",
    bg: "var(--drift-bg)",
    fg: "var(--drift)",
    Icon: Zap,
  },
  info: {
    ar: "معلومة",
    en: "Info",
    bg: "var(--info-bg)",
    fg: "var(--info)",
    Icon: Info,
  },
};

export function SeverityBadge({
  kind,
  lang = "ar",
  customLabel,
}: {
  kind: SeverityKind;
  lang?: "ar" | "en";
  customLabel?: string;
}) {
  const meta = SEVERITY_META[kind];
  const Icon = meta.Icon;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0"
      style={{
        backgroundColor: meta.bg,
        color: meta.fg,
      }}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{customLabel ?? (lang === "ar" ? meta.ar : meta.en)}</span>
    </span>
  );
}

/**
 * ShieldRing — Signature 300-degree Security Resilience Ring (UI_UX_SPEC Section 11.2)
 */
export function ShieldRing({
  score,
  size = 176,
  label,
  deltaText,
  onDark = false,
}: {
  score: number;
  size?: number;
  label?: string;
  deltaText?: string;
  onDark?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = size >= 200 ? 13 : size >= 140 ? 11 : 7;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 300 / 360; // 300-degree open shield arc
  const totalArc = circumference * arcFraction;
  const filledArc = totalArc * (clamped / 100);

  const ringColor =
    clamped < 55
      ? "var(--critical)"
      : clamped < 75
      ? "var(--warning)"
      : clamped >= 88
      ? "var(--secure)"
      : onDark
      ? "#7D92FF"
      : "var(--lapis-600)";

  return (
    <div
      className="relative inline-flex flex-col items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        {/* Background 300° Track rotated so the 60° opening sits cleanly at the bottom */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={onDark ? "rgba(255,255,255,0.14)" : "var(--border-subtle)"}
          strokeWidth={strokeWidth}
          strokeDasharray={`${totalArc} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(120 ${size / 2} ${size / 2})`}
        />
        {/* Active Resilience Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${filledArc} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(120 ${size / 2} ${size / 2})`}
          style={{
            transition: "stroke-dasharray 720ms var(--ease-calm), stroke 400ms ease",
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span
          className={`font-display font-bold tabular-nums tracking-tight ${
            size >= 200
              ? "text-5xl"
              : size >= 140
              ? "text-4xl"
              : "text-lg"
          } ${onDark ? "text-white" : "text-[var(--text-primary)]"}`}
        >
          {clamped}%
        </span>
        {label && size >= 110 && (
          <span
            className={`text-xs font-medium mt-1 ${
              onDark ? "text-[#B9BDD4]" : "text-[var(--text-secondary)]"
            }`}
          >
            {label}
          </span>
        )}
        {deltaText && size >= 150 && (
          <span
            className="text-[11px] font-semibold mt-1 px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: onDark
                ? "rgba(224, 130, 86, 0.2)"
                : "var(--copper-100)",
              color: onDark ? "#F5A37F" : "var(--copper-500)",
            }}
          >
            {deltaText}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Honest Pending-Stage Notice — Zero Fake Mocks Rule!
 * Explicitly notifies the user when a UI surface corresponds to Days 16–23 upcoming backend work.
 */
export function PendingStageBanner({
  dayRange,
  titleAr,
  titleEn,
  detailAr,
  detailEn,
  lang = "ar",
}: {
  dayRange: string;
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  lang?: "ar" | "en";
}) {
  return (
    <div
      className="rounded-xl border p-4 flex items-start gap-3.5"
      style={{
        backgroundColor: "var(--warning-bg)",
        borderColor: "rgba(217, 154, 11, 0.38)",
      }}
      role="status"
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{
          backgroundColor: "rgba(217, 154, 11, 0.16)",
          color: "var(--warning)",
        }}
      >
        <Clock className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-sm text-[var(--text-primary)]">
            {lang === "ar" ? titleAr : titleEn}
          </span>
          <span
            className="text-[11px] font-mono-tech font-semibold px-2 py-0.5 rounded-md border"
            style={{
              borderColor: "rgba(217, 154, 11, 0.45)",
              color: "var(--copper-600)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            {dayRange}
          </span>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
          {lang === "ar" ? detailAr : detailEn}
        </p>
      </div>
    </div>
  );
}

export function ThreeLocksStrip({
  platformSigned = true,
  primaryPasskeySigned = false,
  secondApproverRequired = false,
  secondApproverSigned = false,
  secondApproverName = "منى الشاذلي",
  lang = "ar",
}: {
  platformSigned?: boolean;
  primaryPasskeySigned?: boolean;
  secondApproverRequired?: boolean;
  secondApproverSigned?: boolean;
  secondApproverName?: string;
  lang?: "ar" | "en";
}) {
  const items = [
    {
      id: "platform",
      title: lang === "ar" ? "١. توقيع المنصة (Ed25519)" : "1. Platform Signature (Ed25519)",
      status: platformSigned
        ? lang === "ar"
          ? "تم التحقق رقمياً ✓"
          : "Cryptographically verified ✓"
        : lang === "ar"
        ? "في الانتظار"
        : "Pending",
      done: platformSigned,
      Icon: ShieldCheck,
    },
    {
      id: "engineer",
      title: lang === "ar" ? "٢. بصمتك (WebAuthn Passkey)" : "2. Your Passkey (WebAuthn)",
      status: primaryPasskeySigned
        ? lang === "ar"
          ? "موقّع ببصمة الجهاز ✓"
          : "Signed via hardware passkey ✓"
        : lang === "ar"
        ? "مستنية توقيعك"
        : "Awaiting your passkey",
      done: primaryPasskeySigned,
      Icon: Fingerprint,
    },
    {
      id: "second",
      title:
        lang === "ar"
          ? "٣. الموافق الثاني (Two-Person Rule)"
          : "3. Second Approver (Two-Person Rule)",
      status: !secondApproverRequired
        ? lang === "ar"
          ? "غير مطلوب لهذا المستوى"
          : "Not required for this risk tier"
        : secondApproverSigned
        ? lang === "ar"
          ? `وقّعت ${secondApproverName} ✓`
          : `Signed by ${secondApproverName} ✓`
        : lang === "ar"
        ? `بانتظار بصمة ${secondApproverName}`
        : `Awaiting ${secondApproverName}`,
      done: !secondApproverRequired || secondApproverSigned,
      Icon: Lock,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {items.map((lock) => {
        const Icon = lock.Icon;
        return (
          <div
            key={lock.id}
            className="rounded-xl border p-3.5 flex flex-col justify-between gap-2 transition-colors"
            style={{
              backgroundColor: lock.done ? "var(--secure-bg)" : "var(--bg-subtle)",
              borderColor: lock.done
                ? "rgba(26, 158, 111, 0.35)"
                : "var(--border-subtle)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--text-primary)]">
                {lock.title}
              </span>
              <Icon
                className="w-4 h-4 shrink-0"
                style={{
                  color: lock.done ? "var(--secure)" : "var(--lapis-600)",
                }}
              />
            </div>
            <span
              className="text-[11px] font-semibold"
              style={{
                color: lock.done ? "var(--secure)" : "var(--text-secondary)",
              }}
            >
              {lock.status}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className={`w-full ${widthClass} h-full overflow-y-auto bg-[var(--bg-surface)] border-s border-[var(--border-subtle)] p-6 shadow-2xl flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 py-5">{children}</div>
      </div>
    </div>
  );
}

/**
 * MeasurementFormulaCard — Transparent mathematical breakdown showing HOW every % is measured
 * (Resilience %, Active Risk %, Remediation Progress %, and the 6 weighted infrastructure pillars = 100 pts / 33 rules)
 */
export function MeasurementBreakdownPanel({
  measurement,
  lang = "ar",
  compact = false,
}: {
  measurement: NetworkMeasurementReport;
  lang?: "ar" | "en";
  compact?: boolean;
}) {
  return (
    <div className="sanad-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lapis-600)]">
            <Calculator className="w-4 h-4" />
            <span>
              {lang === "ar"
                ? "منهجية القياس الرياضي الحتمي (بدون أي نسب عشوائية)"
                : "Deterministic Risk & Remediation Measurement Formula"}
            </span>
          </div>
          <h3 className="font-bold text-base text-[var(--text-primary)]">
            {lang === "ar"
              ? `فحص ${measurement.totalRulesAudited} قاعدة تقنية موزعة على ١٠٠ نقطة معيارية`
              : `${measurement.totalRulesAudited} Deterministic Checks Weighted Across 100 Standard Points`}
          </h3>
        </div>

        <div className="font-mono-tech text-xs px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
          {lang === "ar"
            ? `الحصانة (${measurement.resilienceScore}%) = 100% − الخطر المفتوح (${measurement.activeRiskPercent}%)`
            : `Resilience (${measurement.resilienceScore}%) = 100% - Active Risk (${measurement.activeRiskPercent}%)`}
        </div>
      </div>

      {/* 3 Core Measured Percentages */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-[var(--critical)]/30 bg-[var(--critical-bg)]/55 p-4 space-y-1">
          <div className="text-xs font-bold text-[var(--critical)]">
            {lang === "ar" ? "١. نسبة الخطر المكشوف حالياً" : "1. Active Risk Exposure"}
          </div>
          <div className="font-display text-3xl font-bold tabular-nums text-[var(--critical)]">
            {measurement.activeRiskPercent}%
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {lang === "ar"
              ? `مجموع أوزان ${measurement.openFindingsCount} ثغرات مفتوحة حالياً من ١٠٠ نقطة`
              : `Sum of ${measurement.openFindingsCount} open vulnerability weights out of 100`}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--secure)]/30 bg-[var(--secure-bg)]/55 p-4 space-y-1">
          <div className="text-xs font-bold text-[var(--secure)] flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>
              {lang === "ar" ? "٢. نسبة ما تم علاجه من المخاطر" : "2. Risks Remediated"}
            </span>
          </div>
          <div className="font-display text-3xl font-bold tabular-nums text-[var(--secure)]">
            {measurement.remediationProgressPercent}%
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {lang === "ar"
              ? `عولج ${measurement.remediatedRiskPoints} نقطة خطر من أصل ${measurement.initialDetectedRiskPoints} مكتشفة (${measurement.resolvedFindingsCount} ثغرات أُغلقت)`
              : `Closed ${measurement.remediatedRiskPoints} of ${measurement.initialDetectedRiskPoints} detected risk pts`}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--lapis-500)]/30 bg-[var(--lapis-50)] p-4 space-y-1">
          <div className="text-xs font-bold text-[var(--lapis-600)]">
            {lang === "ar" ? "٣. نسبة حصانة وأمان الشبكة" : "3. Network Security Score"}
          </div>
          <div className="font-display text-3xl font-bold tabular-nums text-[var(--lapis-600)]">
            {measurement.resilienceScore}%
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            {lang === "ar"
              ? `${measurement.passedRulesCount} فحص سليم من أصل ${measurement.totalRulesAudited} (أول فحص كان ${measurement.baselineFirstScanScore}%)`
              : `${measurement.passedRulesCount}/${measurement.totalRulesAudited} checks passing (baseline was ${measurement.baselineFirstScanScore}%)`}
          </div>
        </div>
      </div>

      {/* 6 Weighted Pillars Table */}
      {!compact && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {measurement.pillars.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--text-primary)] truncate">
                  {lang === "ar" ? p.nameAr : p.nameEn}
                </span>
                <span className="font-mono-tech font-bold text-[var(--lapis-600)] shrink-0">
                  {p.earnedPoints}/{p.maxPoints} pt
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${p.healthPercent}%`,
                    backgroundColor:
                      p.lostRiskPoints === 0
                        ? "var(--secure)"
                        : p.healthPercent >= 50
                        ? "var(--warning)"
                        : "var(--critical)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  {lang === "ar"
                    ? `${p.totalRulesCount} فحوصات`
                    : `${p.totalRulesCount} checks`}
                </span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      p.lostRiskPoints > 0 ? "var(--critical)" : "var(--secure)",
                  }}
                >
                  {p.lostRiskPoints > 0
                    ? lang === "ar"
                      ? `خصم خطر: −${p.lostRiskPoints}%`
                      : `Risk penalty: -${p.lostRiskPoints}%`
                    : lang === "ar"
                    ? "مكتمل 100% ✓"
                    : "100% Clean ✓"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
