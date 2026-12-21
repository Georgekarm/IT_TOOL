"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Building2,
  ExternalLink,
  FileCheck2,
  FileSpreadsheet,
  Flame,
  HardDrive,
  LayoutDashboard,
  Lock,
  Menu,
  Moon,
  Radar,
  Search,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import {
  PendingStageBanner,
  SlideDrawer,
} from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

export default function TenantWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const pathname = usePathname();
  const router = useRouter();

  const {
    lang,
    setLang,
    theme,
    setTheme,
    activeSite,
    setActiveSite,
    backendLiveStatus,
    approvals,
    findings,
    copilotOpen,
    setCopilotOpen,
    copilotContextLabel,
    createRemediationApproval,
  } = useSanad();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const pendingApprovalsCount = approvals.filter(
    (a) => a.status === "pending" || a.status === "awaiting_second"
  ).length;
  const openFindingsCount = findings.filter((f) => f.status === "open").length;

  const isCeoRoute = pathname?.includes("/ceo");

  const navGroups = [
    {
      groupAr: "اليومي",
      groupEn: "Daily",
      items: [
        {
          href: `/t/${tenantSlug}/today`,
          ar: "النهارده",
          en: "Today",
          Icon: LayoutDashboard,
        },
        {
          href: `/t/${tenantSlug}/approvals`,
          ar: "الموافقات",
          en: "Approvals",
          Icon: Lock,
          badge: pendingApprovalsCount,
        },
        {
          href: `/t/${tenantSlug}/alerts`,
          ar: "التنبيهات",
          en: "Alerts",
          Icon: Bell,
        },
      ],
    },
    {
      groupAr: "الأمان",
      groupEn: "Security",
      items: [
        {
          href: `/t/${tenantSlug}/findings`,
          ar: "النتائج والأدلة",
          en: "Findings",
          Icon: ShieldAlert,
          badge: openFindingsCount,
        },
        {
          href: `/t/${tenantSlug}/simulator`,
          ar: "محاكاة الهجمات والتنبؤ",
          en: "Threat Simulator",
          Icon: Sparkles,
        },
        {
          href: `/t/${tenantSlug}/compliance`,
          ar: "جاهزية التفتيش",
          en: "Audit Readiness",
          Icon: FileCheck2,
        },
      ],
    },
    {
      groupAr: "البنية التحتية",
      groupEn: "Infrastructure",
      items: [
        {
          href: `/t/${tenantSlug}/directory`,
          ar: "الدليل وضم الأجهزة",
          en: "Directory & ODJ",
          Icon: Users,
        },
        {
          href: `/t/${tenantSlug}/gpo`,
          ar: "سياسات المجموعة",
          en: "Group Policies",
          Icon: Shield,
        },
        {
          href: `/t/${tenantSlug}/network`,
          ar: "رادار الشبكة",
          en: "Network Radar",
          Icon: Radar,
        },
        {
          href: `/t/${tenantSlug}/firewall`,
          ar: "الفايروول والسجلات",
          en: "Firewall & Logs",
          Icon: Flame,
        },
        {
          href: `/t/${tenantSlug}/backup`,
          ar: "الباك أب والخزنة",
          en: "Backup & Vault",
          Icon: HardDrive,
        },
      ],
    },
    {
      groupAr: "السجلات والإدارة",
      groupEn: "Records & Admin",
      items: [
        {
          href: `/t/${tenantSlug}/activity`,
          ar: "النشاط والسجل",
          en: "Audit Ledger",
          Icon: Activity,
        },
        {
          href: `/t/${tenantSlug}/reports`,
          ar: "التقارير",
          en: "Reports",
          Icon: FileSpreadsheet,
        },
        {
          href: `/t/${tenantSlug}/sensors`,
          ar: "الفروع والسينسورات",
          en: "Sites & Sensors",
          Icon: Server,
        },
        {
          href: `/t/${tenantSlug}/settings`,
          ar: "الإعدادات",
          en: "Settings",
          Icon: Settings,
        },
      ],
    },
  ];

  // CEO Portal uses a dedicated clean executive top bar without technical sidebar clutter!
  if (isCeoRoute) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
      {/* ================= SIDEBAR (248px Desktop) ================= */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-62 bg-[var(--bg-surface)] border-e border-[var(--border-subtle)] flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen
            ? "translate-x-0"
            : lang === "ar"
            ? "translate-x-full lg:translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between px-1">
            <Link href="/">
              <SanadLogo size="md" lang={lang} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[var(--text-secondary)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-4">
            {navGroups.map((grp) => (
              <div key={grp.groupAr} className="space-y-1">
                <div className="px-3 text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                  {lang === "ar" ? grp.groupAr : grp.groupEn}
                </div>
                {grp.items.map((item) => {
                  const Icon = item.Icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                        active
                          ? "bg-[var(--lapis-50)] text-[var(--lapis-600)] border-s-3 border-[var(--lapis-600)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {lang === "ar" ? item.ar : item.en}
                        </span>
                      </span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono-tech bg-[var(--lapis-100)] text-[var(--lapis-600)]">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Sensor & .NET 10 API Health Status Card */}
        <div className="p-3.5 border-t border-[var(--border-subtle)] space-y-2">
          <div className="rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-subtle)] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[var(--secure)]" />
                {lang === "ar" ? "السينسور متصل" : "Sensor Connected"}
              </span>
              <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                gRPC mTLS
              </span>
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">
              {lang === "ar"
                ? "آخر مزامنة منذ 12 ثانية • قراءة gMSA"
                : "Synced 12s ago • Scoped gMSA"}
            </div>
            <div className="pt-1 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] text-[var(--text-muted)]">
              <span>Sanad.Api (.NET 10):</span>
              <span
                className="font-mono-tech font-bold"
                style={{
                  color: backendLiveStatus.connected
                    ? "var(--secure)"
                    : "var(--copper-500)",
                }}
              >
                {backendLiveStatus.connected
                  ? `LIVE (${backendLiveStatus.moduleCount} Modules)`
                  : "Lab Sim Mode"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MAIN WORKSPACE AREA ================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar (56px) */}
        <header className="sticky top-0 z-30 h-15 bg-[var(--bg-canvas)]/92 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Tenant & Branch Switcher */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold">
              <Building2 className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
              <span className="hidden sm:inline">
                {lang === "ar" ? "النيل للتجارة /" : "Nile Trading /"}
              </span>
              <select
                value={activeSite}
                onChange={(e) =>
                  setActiveSite(
                    e.target.value as "كل الفروع" | "القاهرة" | "الإسكندرية"
                  )
                }
                className="bg-transparent font-bold text-[var(--lapis-600)] outline-none cursor-pointer"
              >
                <option value="كل الفروع">
                  {lang === "ar" ? "كل الفروع (2)" : "All Sites (2)"}
                </option>
                <option value="القاهرة">
                  {lang === "ar" ? "فرع القاهرة" : "Cairo HQ"}
                </option>
                <option value="الإسكندرية">
                  {lang === "ar" ? "فرع الإسكندرية" : "Alexandria"}
                </option>
              </select>
            </div>

            {/* Quick Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickQuery.trim()) return;
                router.push(`/t/${tenantSlug}/gpo?q=${encodeURIComponent(quickQuery)}`);
              }}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] w-64 lg:w-80"
            >
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder={
                  lang === "ar"
                    ? "ابحث في GPO أو مستخدم أو IP…"
                    : "Search GPO, AD user, or IP…"
                }
                className="bg-transparent text-xs w-full outline-none"
              />
              <span className="text-[10px] font-mono-tech text-[var(--text-muted)] border border-[var(--border-subtle)] rounded px-1.5">
                ⌘K
              </span>
            </form>
          </div>

          <div className="flex items-center gap-2">
            {/* Copilot Drawer Trigger */}
            <button
              type="button"
              onClick={() => setCopilotOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--lapis-50)] hover:bg-[var(--lapis-100)] text-[var(--lapis-600)] text-xs font-bold transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "المساعد الذكي" : "Copilot"}</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
              title="Toggle theme"
            >
              {theme === "light" ? (
                <Moon className="w-3.5 h-3.5" />
              ) : (
                <Sun className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
            >
              {lang === "ar" ? "EN" : "ع"}
            </button>

            <Link
              href={`/t/${tenantSlug}/ceo`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--lapis-600)] text-xs font-bold transition"
            >
              <span>{lang === "ar" ? "بوابة الإدارة (CEO)" : "CEO Portal"}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
            </Link>

            <div className="w-8 h-8 rounded-full bg-[var(--lapis-600)] text-white text-xs font-bold flex items-center justify-center">
              {lang === "ar" ? "ك" : "K"}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* ================= CONTEXTUAL COPILOT DRAWER (HONEST WEEK 2 ENGINE + DAY 21 LLM BANNER!) ================= */}
      <SlideDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        title={lang === "ar" ? "مساعد سَنَد الذكي وتحليل الأثر الجانبي" : "Sanad Smart Copilot & Blast-Radius Advisor"}
        subtitle={`${lang === "ar" ? "السياق الحالي:" : "Context:"} ${copilotContextLabel}`}
      >
        <div className="space-y-5">
          {/* STRICT HONESTY RULE: Day 21 Live Nemotron LLM Worker Notice */}
          <PendingStageBanner
            dayRange="Day 21 • المرحلة القادمة"
            titleAr="تنويه شفافية: محرك التوصيات الحتمي شغال 100% — ربط موديل Nemotron Nano 9B v2 الحي في اليوم ٢١"
            titleEn="Transparency Notice: Deterministic Blast-Radius Engine is Live — Nemotron Nano 9B v2 LLM Worker scheduled for Day 21"
            detailAr="التوصيات المعروضة بالأسفل ناتجة فعلياً من محرك الترابط الحتمي (HolisticSmartRecommendationEngine) الذي بنيناه في الأسبوع الثاني لحساب الأثر الجانبي عبر الشبكة والملفات. المحادثة الحرة عبر موديل الـ AI المحلي ستُربط في تاسك اليوم 21 بدون أي ردود وهمية حالياً."
            detailEn="Recommendations below come directly from Week 2's deterministic HolisticSmartRecommendationEngine. Free-form local LLM chat via NVIDIA Nemotron Nano 9B v2 will be wired on Day 21 (zero fake LLM responses)."
            lang={lang}
          />

          <div className="space-y-3">
            <div className="text-xs font-bold text-[var(--text-secondary)]">
              {lang === "ar"
                ? "سيناريوهات الهجوم المركّبة المكتشفة حالياً في النيل للتجارة:"
                : "Compound Cross-Layer Attack Stories Detected:"}
            </div>

            {findings
              .filter((f) => f.status === "open")
              .slice(0, 3)
              .map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4 space-y-2.5"
                >
                  <div className="font-bold text-xs sm:text-sm text-[var(--text-primary)]">
                    {f.titleAr}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    <strong className="text-[var(--lapis-600)]">فحص الأثر الجانبي: </strong>
                    {f.blastRadiusWarningAr}
                  </div>
                  <div className="text-xs text-[var(--text-primary)] bg-[var(--bg-surface)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                    <strong>Playbook المقترح ({f.actionCode}): </strong>
                    {f.smartRecommendationAr}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      عمره ما بيتنفذ لوحده — يجهز طلب موافقة بالبصمة
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        createRemediationApproval(f.id);
                        setCopilotOpen(false);
                        router.push(`/t/${tenantSlug}/approvals`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
                    >
                      عاين ووافق بالبصمة ←
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </SlideDrawer>
    </div>
  );
}
