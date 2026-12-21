"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Database,
  FileCheck2,
  Fingerprint,
  Flame,
  FolderLock,
  HardDriveDownload,
  Laptop,
  Lock,
  Moon,
  Network,
  Radar,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { SanadLogo, SanadMarkSvg } from "@/components/brand/SanadLogo";
import {
  MeasurementBreakdownPanel,
  ShieldRing,
  SeverityBadge,
} from "@/components/ui/SanadPrimitives";
import { StoryTheater } from "@/components/marketing/StoryTheater";
import { JourneyGuideSection } from "@/components/marketing/JourneyGuideSection";
import { useSanad } from "@/lib/sanad-store";

interface FaqEntry {
  cat: "security" | "infra" | "compliance";
  qAr: string;
  qEn: string;
  aAr: string;
  aEn: string;
}

const FAQS: FaqEntry[] = [
  {
    cat: "security",
    qAr: "هل يطلب سَنَد صلاحية Domain Admin على السيرفر الرئيسي؟",
    qEn: "Does Sanad require Domain Admin privileges on our Domain Controller?",
    aAr:
      "إطلاقاً — وده خط أحمر معماري في سَنَد. الفحص الأولي بيشتغل بحساب خدمة مُدار للقراءة فقط (gMSA). ولما تقرر تفعّل الإصلاحات، التفويض بيكون محصور بدقة داخل الوحدة التنظيمية (OU) اللي بتحددها أنت بسكربت PowerShell مفتوح وشفاف تقدر تراجعه سطر بسطر قبل تشغيله.",
    aEn:
      "Never. Initial discovery uses a strictly read-only Group Managed Service Account (gMSA). When remediation is enabled, delegation is scoped strictly to your chosen Organizational Unit (OU) via an open, auditable script.",
  },
  {
    cat: "security",
    qAr: "ماذا يحدث لو تعرضت سحابة سَنَد نفسها لأي محاولة اختراق؟",
    qEn: "What happens if Sanad's cloud control plane itself is targeted?",
    aAr:
      "حتى لو افترضنا أسوأ سيناريو، مفيش أمر واحد يقدر يتنفذ على شبكتك! أولاً: السينسور لا يقبل أي أوامر PowerShell أو CMD عشوائية (Zero Raw Shell) بل 21 كود إجراء مترجم ومغلق فقط. ثانياً: السينسور بيتحقق محلياً جوه شبكتك من 3 أقفال تشفيرية: توقيع المنصة (Ed25519) + توقيع بصمة جهازك الفعلي (WebAuthn Passkey المربوط بمفتاحك العام المخزن عند السينسور) + بصمة الموافق الثاني للإجراءات الحساسة.",
    aEn:
      "Even in a worst-case cloud compromise, zero unauthorized commands can run. SiteSensor enforces Zero Raw Shell (only 21 compiled C# handlers) and verifies 3 offline locks locally: Platform Ed25519 + your hardware WebAuthn Passkey public key + Second Approver signature.",
  },
  {
    cat: "infra",
    qAr: "هل يدعم سَنَد أجهزة فايروول غير FortiGate مثل Sophos أو Cisco؟",
    qEn: "Does Sanad support firewalls beyond FortiGate, such as Sophos or Cisco?",
    aAr:
      "نعم. صممنا طبقة الفايروول بنظام محولات متعددة الموردين (Multi-Vendor Firewall Adapters) تدعم FortiGate و Sophos XGS و Cisco ASA، مع فحص قواعد Any-Any والبورتات المكشوفة، مقارنة الإصدارات مع إخفاء الأسرار تلقائياً، وتنزيل ملفات السجل (.log و .csv آمن للإكسيل).",
    aEn:
      "Yes. Sanad's Multi-Vendor Firewall engine supports FortiGate, Sophos XGS, and Cisco ASA — auditing Any-Any rules, WAN exposures, secret-redacted config diffs, and safe .log/.csv syslog downloads.",
  },
  {
    cat: "infra",
    qAr: "عندي أجهزة كتير واصلة على نفس الشبكة ومش منضمة للدومين — هل أقدر أضمها وأربط كل جهاز بموظف أوتوماتيك؟",
    qEn: "Can I bulk-join existing LAN PCs to Active Directory and assign a user to each automatically?",
    aAr:
      "نعم! رادار الشبكة يكتشف كل أجهزة Windows غير المنضمة على نفس الـ Subnet، ومن استوديو الضم الجماعي (Bulk Domain Onboarding) تقدر تحدد الـ OU ونمط التسمية وتعيّن مستخدم لكل جهاز في جدول واحد، فيقوم سَنَد بتوليد حزم Offline Domain Join مشفرة وتقييد userWorkstations أوتوماتيك بعد توقيعك بالبصمة.",
    aEn:
      "Yes! Network Radar detects unjoined Windows PCs on your subnet, and our Bulk Domain Onboarding studio provisions encrypted Offline Domain Join (ODJ) packages, places machines in the right OU, and binds userWorkstations per employee.",
  },
  {
    cat: "infra",
    qAr: "هل يقوم سَنَد بسحب أو تخزين ملفات الباك أب الخاصة بالشركة على السحابة؟",
    qEn: "Does Sanad upload our company's backup archives to the cloud?",
    aAr:
      "لا، بيانات شركتك ما بتطلعش بره. سَنَد يضم محركين منفصلين: (١) حارس الباك أب (Backup Guardian) الذي يتأكد محلياً من نجاح نسخ Veeam و Windows Server Backup يومياً ويرصد أي فشل صامت أو خطر انضمام سيرفر الباك أب لنفس الدومين. (٢) خزنة الإعدادات (Config Vault) التي تحفظ نسخ إعدادات الفايروول والـ GPO مشفرة بـ AES-256-GCM للاسترجاع الفوري، مع منع رفع أي مفاتيح BitLocker للسحابة.",
    aEn:
      "Never. Backup Guardian verifies Veeam & Windows Server Backup job health and ransomware domain-isolation locally without touching your data files, while Config Vault stores AES-256-GCM encrypted GPO/Firewall configs for 1-click rollback.",
  },
  {
    cat: "infra",
    qAr: "إزاي سَنَد بيضمن إن توصيات التأمين مش هتعطّل الشغل أو الطابعات؟",
    qEn: "How does Sanad ensure security hardening won't break printers or daily apps?",
    aAr:
      "كل توصية في سَنَد بتمر على محرك تحليل الأثر الجانبي (Cross-Layer Blast Radius): بيربط بيانات Active Directory والـ GPO مع رادار الشبكة ومشاركات الملفات SMB قبل ما يقترح التعديل، وبيطبّق سياسات التحصين بنظام Canary على 3–5 أجهزة اختبار أولاً مع زر Rollback فوري بضغطة واحدة.",
    aEn:
      "Every recommendation runs a cross-layer Blast-Radius check correlating AD, GPO, SMB File Shares, and Network Radar traffic, then deploys via a staged Canary group first with 1-click Rollback.",
  },
  {
    cat: "compliance",
    qAr: "إزاي سَنَد بيحسب النسب المئوية (كام % خطر وكام % تم علاجه)؟ وهل هي أرقام حقيقية؟",
    qEn: "How does Sanad calculate Risk %, Remediation %, and Resilience % mathematically?",
    aAr:
      "مفيش أي رقم عشوائي أو تقديري في سَنَد. محرك الفحص الحتمي بيختبر 33 قاعدة تقنية موزعة بالوزن على 100 نقطة معيارية (24 للهوية والدومين، 20 للفايروول، 18 للباك أب، 14 للسيرفرات والملفات، 12 للـ GPO، و 12 لرادار الشبكة). كل ثغرة مكتشفة ليها وزن خطر محدد (مثلاً Any-Any في الفايروول = 12% خطر، وحساب موظف سابق مفتوح = 9% خطر). نسبة الحصانة = 100% ناقص مجموع أوزان الثغرات المفتوحة، ونسبة المعالجة = مجموع نقاط الخطر اللي قفلتها ببصمتك مقسوماً على إجمالي نقاط الخطر المكتشفة.",
    aEn:
      "Zero guesswork. Sanad evaluates 33 deterministic rules weighted across 100 standard points across 6 infrastructure pillars. Resilience % = 100% minus active open risk points; Remediation % = resolved risk points divided by total detected risk points.",
  },
  {
    cat: "security",
    qAr: "لو مهندس دخل عدّل إعداد مباشرة من السيرفر من ورا المنصة، إيه اللي بيحصل؟",
    qEn: "What if an admin modifies a GPO or firewall rule directly on the server outside Sanad?",
    aAr:
      "محرك كشف الانحراف (Drift Engine) بيقارن أرقام USN وإصدارات الإعدادات كل دقائق معدودة؛ أول ما يحصل تعديل مش مربوط بظرف موافقة موقّع من سَنَد، بيظهر فوراً بشارة «تعديل خارجي / Drift» مع جدول مقارنة Diff وزرار استرجاع النسخة المعتمدة.",
    aEn:
      "Sanad's Drift Engine tracks USN deltas and config hashes continuously. Any change lacking a signed Sanad ActionEnvelope is immediately flagged as External Drift with a visual diff and restore action.",
  },
];

export default function MarketingLandingPage() {
  const { lang, setLang, theme, setTheme, measurement } = useSanad();
  const [heroSimAfter, setHeroSimAfter] = useState(false);
  const [faqCat, setFaqCat] = useState<"all" | "security" | "infra" | "compliance">("all");
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [empCount, setEmpCount] = useState<number>(150);

  const ArrowIcon = lang === "ar" ? ArrowLeft : ArrowRight;

  const filteredFaqs = FAQS.filter((f) => faqCat === "all" || f.cat === faqCat);
  const estimatedMonthlyEgp = Math.round(3500 + empCount * 28);

  return (
    <div className="min-h-screen bg-girih-light text-[var(--text-primary)] overflow-x-clip">
      {/* ================= TOP STICKY NAVIGATION ================= */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--bg-canvas)]/90 border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 flex items-center justify-between gap-4">
          <Link href="/" className="focus:outline-none">
            <SanadLogo size="md" lang={lang} />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-1 shadow-xs">
            {[
              { href: "#story-theater", ar: "مسرح الحكاية", en: "Story Theater" },
              { href: "#measurement", ar: "معادلة القياس", en: "Risk Math" },
              { href: "#capabilities", ar: "القدرات الثمانية", en: "Capabilities" },
              { href: "#journey-guide", ar: "دليل الرحلة", en: "Journey Guide" },
              { href: "#pricing", ar: "الباقات", en: "Pricing" },
              { href: "#faq", ar: "الأسئلة الجوهرية", en: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--lapis-600)] hover:bg-[var(--lapis-50)] transition"
              >
                {lang === "ar" ? item.ar : item.en}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold hover:border-[var(--lapis-500)] transition cursor-pointer"
            >
              {lang === "ar" ? "EN" : "عربي"}
            </button>
            <button
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--lapis-600)] transition cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
            <Link
              href="/signin"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold hover:border-[var(--lapis-500)] transition"
            >
              {lang === "ar" ? "تسجيل الدخول" : "Sign in"}
            </Link>
            <Link
              href="/t/nile-trading/today"
              className="px-4 py-2 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold transition shadow-sm"
            >
              {lang === "ar" ? "جرّب المنصة الحية" : "Live Workspace"}
            </Link>
          </div>
        </div>
      </header>

      {/* ================= UPGRADED HERO SECTION ================= */}
      <section className="pt-12 pb-18 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Hero Copy Column (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {lang === "ar"
                  ? "أول منصة عربية لأتمتة وتحصين البنية التحتية بالأقفال الثلاثة"
                  : "MENA's Cyber-First IT Hardening & 3-Lock Governance Platform"}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.2] tracking-tight text-[var(--text-primary)]">
              {lang === "ar" ? (
                <>
                  اكشف كل ثغرة في شبكتك خلال{" "}
                  <span style={{ color: "var(--copper-500)" }}>١٥ دقيقة</span>.
                  <br />
                  وحصّن الدومين والفايروول ببصمتك.
                </>
              ) : (
                <>
                  Uncover every network blind spot in{" "}
                  <span style={{ color: "var(--copper-500)" }}>15 minutes</span>.
                  <br />
                  Harden AD & firewalls with your passkey.
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {lang === "ar"
                ? "سَنَد يقرأ Active Directory، سياسات GPO، مشاركات الملفات، أجهزة FortiGate و Sophos و Cisco، رادار الشبكة، وسلامة نسخ Veeam بدون صلاحية Domain Admin — ويمنع أي تغيير على شبكتك إلا بعد معاينة الأثر الجانبي وتوقيعك ببصمة جهازك."
                : "Sanad audits Active Directory, GPOs, SMB File Shares, FortiGate/Sophos/Cisco firewalls, Network Radar, and Veeam backups without Domain Admin — requiring Blast-Radius checks and your hardware Passkey before any change executes."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm shadow-md transition"
              >
                <span>
                  {lang === "ar"
                    ? "ابدأ فحص الـ ١٥ دقيقة المجاني"
                    : "Start Free 15-Minute Assessment"}
                </span>
                <ArrowIcon className="w-4 h-4" />
              </Link>

              <Link
                href="/t/nile-trading/today"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--lapis-600)] text-[var(--text-primary)] font-bold text-sm transition"
              >
                <Fingerprint className="w-4 h-4 text-[var(--lapis-600)]" />
                <span>
                  {lang === "ar"
                    ? "افتح لوحة تحكم مهندس الـ IT"
                    : "Explore Live IT Workspace"}
                </span>
              </Link>

              <a
                href="#story-theater"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl text-sm font-bold text-[var(--lapis-600)] hover:bg-[var(--lapis-50)] transition"
              >
                <span>{lang === "ar" ? "شاهد الحكاية التفاعلية ↓" : "Watch Interactive Story ↓"}</span>
              </a>
            </div>

            {/* Crisp Architectural Guarantees Strip */}
            <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  {lang === "ar" ? "صفر Domain Admin" : "Zero Domain Admin"}
                </div>
                <div className="text-[var(--text-muted)] mt-0.5">
                  {lang === "ar" ? "فحص بحساب gMSA مقيد" : "Scoped gMSA read-only"}
                </div>
              </div>
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  {lang === "ar" ? "٣ أقفال تشفيرية" : "3 Cryptographic Locks"}
                </div>
                <div className="text-[var(--text-muted)] mt-0.5">
                  {lang === "ar" ? "Ed25519 + بصمة WebAuthn" : "Ed25519 + WebAuthn"}
                </div>
              </div>
              <div>
                <div className="font-bold text-[var(--text-primary)]">
                  {lang === "ar" ? "قياس رياضي لـ ٣٣ فحص" : "33 Measured Checks"}
                </div>
                <div className="text-[var(--text-muted)] mt-0.5">
                  {lang === "ar" ? "نسب خطر ومعالجة حقيقية" : "Exact weighted risk math"}
                </div>
              </div>
            </div>
          </div>

          {/* Hero Command Stage (6 cols) — Replaces the squished screenshot box with a bold vector emblem & interactive before/after command card! */}
          <div className="lg:col-span-6">
            <div className="sanad-card-elevated p-6 sm:p-7 relative overflow-hidden">
              {/* Top Interactive State Switcher + Prominent Unified Sanad Icon */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--lapis-50)] border border-[var(--lapis-100)] flex items-center justify-center shadow-xs">
                    <SanadMarkSvg size={42} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[var(--lapis-600)]">
                      {lang === "ar"
                        ? "محرك الفحص الصامت والتحصين الموقّع"
                        : "Silent Sensor & Signed Hardening Engine"}
                    </div>
                    <div className="font-display font-bold text-lg text-[var(--text-primary)]">
                      {lang === "ar"
                        ? "النيل للتجارة • فرع القاهرة والإسكندرية"
                        : "Nile Trading Co. • Cairo & Alexandria"}
                    </div>
                  </div>
                </div>

                {/* Live Before / After Toggle right in the Hero! */}
                <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setHeroSimAfter(false)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      !heroSimAfter
                        ? "bg-[var(--bg-surface)] text-[var(--critical)] shadow-xs"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {lang === "ar" ? "قبل العلاج (60% خطر)" : "Before Fix (60% Risk)"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroSimAfter(true)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      heroSimAfter
                        ? "bg-[var(--lapis-600)] text-white shadow-xs"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {lang === "ar" ? "بعد بصمة الإصلاح (75% عولج)" : "After Passkey (75% Fixed)"}
                  </button>
                </div>
              </div>

              {/* Center Resilience Ring + Live Findings Transformation */}
              <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-[var(--bg-subtle)]/65 border border-[var(--border-subtle)] space-y-2.5">
                  <ShieldRing
                    score={heroSimAfter ? 80 : measurement.resilienceScore}
                    size={156}
                    label={lang === "ar" ? "نسبة الحصانة" : "Resilience"}
                    deltaText={
                      heroSimAfter
                        ? lang === "ar"
                          ? "الخطر نزل إلى 20% فقط"
                          : "Active risk down to 20%"
                        : lang === "ar"
                        ? `نسبة الخطر الحالي: ${measurement.activeRiskPercent}%`
                        : `Active risk: ${measurement.activeRiskPercent}%`
                    }
                  />
                  <div className="w-full grid grid-cols-2 gap-1.5 text-center text-[11px]">
                    <div className="rounded-lg bg-[var(--critical-bg)] text-[var(--critical)] py-1 font-bold">
                      {lang === "ar" ? "الخطر:" : "Risk:"} {heroSimAfter ? "20%" : `${measurement.activeRiskPercent}%`}
                    </div>
                    <div className="rounded-lg bg-[var(--secure-bg)] text-[var(--secure)] py-1 font-bold">
                      {lang === "ar" ? "عولج:" : "Fixed:"} {heroSimAfter ? "75%" : `${measurement.remediationProgressPercent}%`}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-2.5">
                  {[
                    {
                      ar: heroSimAfter
                        ? "تم قفل قاعدة Any-Any و RDP (+12% حصانة)"
                        : "قاعدة Any-Any وبورت RDP 3389 مكشوف (وزن −12%)",
                      en: heroSimAfter
                        ? "Any-Any & RDP closed (+12% resilience)"
                        : "Any-Any rule + exposed RDP 3389 (-12% weight)",
                      kind: heroSimAfter ? ("secure" as const) : ("critical" as const),
                    },
                    {
                      ar: heroSimAfter
                        ? "تم عزل وتفعيل سيرفر الباك أب Veeam (+11% حصانة)"
                        : "نسخ Veeam متوقف من 5 أيام وغير معزول (وزن −11%)",
                      en: heroSimAfter
                        ? "Veeam isolated & healthy (+11% resilience)"
                        : "Veeam backup stale 5d & unisolated (-11% weight)",
                      kind: heroSimAfter ? ("secure" as const) : ("high" as const),
                    },
                    {
                      ar: heroSimAfter
                        ? "تم عزل حساب أحمد سمير (92 يوم) (+9% حصانة)"
                        : "حساب موظف سابق مفتوح من 92 يوم مع VPN (وزن −9%)",
                      en: heroSimAfter
                        ? "Ahmed Samir stale account isolated (+9%)"
                        : "Ex-employee account active 92d (-9% weight)",
                      kind: heroSimAfter ? ("secure" as const) : ("critical" as const),
                    },
                    {
                      ar: heroSimAfter
                        ? "تم عزل الجهاز الغريب وقفل LLMNR (+8% حصانة)"
                        : "جهاز غريب 10.10.20.15 على سويتش Gi0/14 (وزن −8%)",
                      en: heroSimAfter
                        ? "Rogue PC isolated & LLMNR disabled (+8%)"
                        : "Rogue device on Switch Gi0/14 (-8% weight)",
                      kind: heroSimAfter ? ("secure" as const) : ("drift" as const),
                    },
                  ].map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-2.5"
                    >
                      <span className="text-xs font-semibold text-[var(--text-primary)] leading-snug">
                        {lang === "ar" ? row.ar : row.en}
                      </span>
                      <SeverityBadge kind={row.kind} lang={lang} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom 6-Layer Telemetry Chips */}
              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                  AD & GPO (1,240)
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                  FortiGate • Sophos • Cisco
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                  SMB & DNS/DHCP
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                  Bulk Domain Join (ODJ)
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                  Veeam & Config Vault
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE 9-SCENE STORY THEATER ================= */}
      <StoryTheater lang={lang} />

      {/* ================= 8 CORE CAPABILITIES WITH BOLD ICONOGRAPHY ================= */}
      <section id="capabilities" className="py-20 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === "ar"
                ? "منظومة متكاملة لفريق تقنية المعلومات"
                : "Unified Cyber-First IT Architecture"}
            </span>
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3">
            {lang === "ar"
              ? "٨ محركات مترابطة تغنيك عن عشرات الأدوات المتفرقة."
              : "8 connected engines replacing fragmented legacy tools."}
          </h2>
          <p className="text-base text-[var(--text-secondary)] mt-2.5">
            {lang === "ar"
              ? "صممنا كل موديول ليعالج مشاكل السيرفرات والشبكات الحقيقية في الشركات المصرية والعربية بأعلى معايير الأمان."
              : "Engineered from the ground up for real Windows Server, multi-vendor firewall, and MENA compliance realities."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              Icon: Users,
              titleAr: "إدارة شاملة لـ Active Directory",
              titleEn: "Full Active Directory Control",
              descAr:
                "إدارة الـ OUs والمستخدمين والمجموعات وكل إعدادات Windows Server (ساعات الدخول، الأجهزة المسموحة، كشف Shadow Admins، وعزل المغادرين بضغطة).",
              descEn:
                "Manage OUs, Users, Groups, all Windows Server UAC/Logon/Workstation settings, BFS Shadow Admin paths, and 1-click offboarding.",
              href: "/t/nile-trading/directory",
            },
            {
              Icon: Laptop,
              titleAr: "الضم الجماعي للدومين (Bulk ODJ)",
              titleEn: "Bulk LAN Domain Onboarding",
              descAr:
                "اكتشف كل أجهزة الشركة غير المنضمة على نفس الشبكة، وضمها للدومين دفعة واحدة مع تخصيص مستخدم و OU لكل جهاز أوتوماتيك.",
              descEn:
                "Discover unjoined subnet PCs and provision encrypted Offline Domain Join tickets + per-device user bindings in one batch.",
              href: "/t/nile-trading/directory",
            },
            {
              Icon: Shield,
              titleAr: "بحث لحظي وقوالب تحصين GPO",
              titleEn: "Instant GPO Search & Canary",
              descAr:
                "ابحث فوراً داخل كل سياسات المجموعة بالاسم أو مسار الـ Registry، وطبّق قوالب التحصين الجاهزة بنظام Canary التدرّجي.",
              descEn:
                "Millisecond search across GPO settings & Registry paths, visual diffs, and Canary rollout for 10 SANAD-* templates.",
              href: "/t/nile-trading/gpo",
            },
            {
              Icon: Flame,
              titleAr: "فايروول متعدد الموردين + اللوجات",
              titleEn: "Multi-Vendor Firewall & Logs",
              descAr:
                "يدعم FortiGate و Sophos و Cisco ASA: فحص قواعد Any-Any، مقارنة الإعدادات، وتنزيل ملفات السجل (.log و .csv الآمن).",
              descEn:
                "FortiGate, Sophos & Cisco ASA policy auditing, secret-redacted config diffs, syslog filtering, and .log/.csv export.",
              href: "/t/nile-trading/firewall",
            },
            {
              Icon: Radar,
              titleAr: "رادار الشبكة وكشف الأجهزة الغريبة",
              titleEn: "Network Radar & Rogue Detection",
              descAr:
                "خريطة حية تربط ARP و DHCP ومنافذ السويتش (SNMP) لرصد أي جهاز غريب أو هجوم تسميم LLMNR مع استثناء شبكات الأجهزة الحساسة.",
              descEn:
                "Multi-source Asset Graph (ARP/DHCP/SNMP switch ports) spotting rogue MACs and LLMNR poisoning safely.",
              href: "/t/nile-trading/network",
            },
            {
              Icon: FolderLock,
              titleAr: "فحص السيرفرات ومشاركات الملفات",
              titleEn: "Server Health, SMB & Live CVEs",
              descAr:
                "فحص صلاحيات مجلدات المشاركة (Everyone Full Control)، توقيع SMB، أمان DNS/DHCP، ومطابقة التحديثات مع ثغرات CISA KEV الحية.",
              descEn:
                "Audits exposed SMB file shares, DNS Zone Transfers, DHCP health, and matches OS/firmware builds against CISA KEV CVEs.",
              href: "/t/nile-trading/findings",
            },
            {
              Icon: HardDriveDownload,
              titleAr: "حارس الباك أب وخزنة الإعدادات",
              titleEn: "Backup Guardian & Config Vault",
              descAr:
                "يتأكد يومياً إن نسخ Veeam و Windows Backup سليمة ومعزولة عن الفدية، ويحفظ نسخ إعدادات الشبكة مشفرة بـ AES-256-GCM.",
              descEn:
                "Verifies Veeam/WSB backup freshness & domain isolation locally while storing AES-256-GCM config snapshots.",
              href: "/t/nile-trading/backup",
            },
            {
              Icon: Fingerprint,
              titleAr: "الأقفال الثلاثة وتوصيات الأثر الجانبي",
              titleEn: "3-Lock Passkeys & Blast Radius",
              descAr:
                "توصيات ذكية تحسب الأثر على الشبكة قبل التنفيذ، ولا ينفذ السينسور أي أمر إلا بتوقيع المنصة وبصمة WebAuthn.",
              descEn:
                "Cross-layer Blast-Radius checks paired with offline Ed25519 + WebAuthn hardware passkey verification.",
              href: "/t/nile-trading/approvals",
            },
          ].map((cap, idx) => {
            const Icon = cap.Icon;
            return (
              <Link
                key={idx}
                href={cap.href}
                className="sanad-card p-6 hover:border-[var(--lapis-500)] hover:-translate-y-0.5 flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-3.5">
                  <div className="w-13 h-13 rounded-2xl bg-[var(--lapis-50)] border border-[var(--lapis-100)] text-[var(--lapis-600)] group-hover:bg-[var(--lapis-600)] group-hover:text-white transition-colors flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-base text-[var(--text-primary)]">
                    {lang === "ar" ? cap.titleAr : cap.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {lang === "ar" ? cap.descAr : cap.descEn}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lapis-600)]">
                  <span>{lang === "ar" ? "عاين الشاشة الحية" : "Preview screen"}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Deep-Tech Cyber Digital Twin & Mathematical Solvers Spotlight */}
        <div className="mt-8 rounded-3xl bg-gradient-to-br from-[#10173B] via-[#172152] to-[#1D2D7A] text-white p-7 sm:p-9 border border-[#2F4199] shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-[#9FB8FF]">
              <Sparkles className="w-3.5 h-3.5 text-[#FFB494]" />
              <span>
                {lang === "ar"
                  ? "مختبر التوأم الرقمي والمحركات الرياضية العميقة (Deep-Tech AI Engine)"
                  : "Cyber Digital Twin & Mathematical Solvers Studio"}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
              {lang === "ar"
                ? "جرّب محاكاة هجمات الفدية والـ Zero-Day قبل وقوعها — واحسب نقطة الاختناق المثلى."
                : "Simulate ransomware & zero-day paths before attackers strike — and compute optimal choke points."}
            </h3>
            <p className="text-xs sm:text-sm text-[#CDD4EE] leading-relaxed">
              {lang === "ar"
                ? "يبني سَنَد رسماً احتمالياً حياً لشبكتك (Cyber Digital Twin) مربوطاً بتغذية CISA KEV و FIRST EPSS و NVD، ويحسب بـ Dijkstra و Monte-Carlo احتمالية السيطرة على الدومين، بجانب محرك RSOP الفعلي للـ GPO ومحرك كشف تضليل قواعد الفايروول (5-Tuple Shadowing Solver)."
                : "Sanad builds a live probabilistic attack graph enriched with CISA KEV / FIRST EPSS / NVD intelligence, solves Windows LSDOU GPO RSOP collisions, and proves 5-tuple firewall shadowing mathematically."}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono-tech text-[#B8C7FF]">
              <span className="px-2.5 py-1 rounded-lg bg-white/10">Monte-Carlo (2,000 trials)</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10">Log-Probability Dijkstra</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10">GPO RSOP LSDOU Solver</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10">5-Tuple Firewall Shadowing</span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3 lg:items-end">
            <Link
              href="/t/nile-trading/simulator"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#E86F3A] hover:bg-[#D95E29] text-white font-bold text-sm shadow-lg transition"
            >
              <span>
                {lang === "ar"
                  ? "افتح مختبر المحاكاة والتنبؤ"
                  : "Open Threat Simulator Studio"}
              </span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <span className="text-[11px] text-[#AEBAE0]">
              {lang === "ar"
                ? "جرّب سيناريوهات What-If و Zero-Day وحوّل التوصيات لأوامر موقّعة بالبصمة"
                : "Test What-If & Zero-Day scenarios and send fixes to 3-Lock Approvals"}
            </span>
          </div>
        </div>
      </section>

      {/* ================= REDESIGNED JOURNEY GUIDE ================= */}
      <JourneyGuideSection lang={lang} />

      {/* ================= MATHEMATICAL RISK MEASUREMENT & EGYPT INSPECTION READINESS ================= */}
      <section id="measurement" className="py-18 px-4 sm:px-8 max-w-7xl mx-auto space-y-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>
              {lang === "ar"
                ? "إزاي بنحسب النسب المئوية؟ • صفر أرقام عشوائية"
                : "How We Measure Risk & Remediation • Zero Guesswork"}
            </span>
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3 leading-tight">
            {lang === "ar"
              ? "كل ١٪ خطر أو تحسّن في سَنَد مبني على معادلة رياضية من ٣٣ فحص تقني."
              : "Every 1% of risk or improvement is backed by 33 weighted technical checks."}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-2.5 leading-relaxed">
            {lang === "ar"
              ? "بدل الأرقام التسويقية العشوائية، قسّمنا أمان الشبكة إلى ١٠٠ نقطة موزعة على ٦ ركائز أساسية. أي ثغرة مفتوحة بتخصم وزنها الحقيقي، وأول ما تقفلها ببصمتك بتشوف نسبة الخطر بتنزل ونسبة المعالجة بتطلع بالورقة والقلم."
              : "We distribute 100 standard points across 6 core infrastructure pillars. Every open finding deducts its exact weight, and sealing it with your Passkey updates all percentages live."}
          </p>
        </div>

        <MeasurementBreakdownPanel measurement={measurement} lang={lang} />

        {/* Plain-Language Egyptian Inspection Readiness Box */}
        <div className="rounded-3xl bg-[#10173B] text-white p-8 sm:p-10 border border-[#283575] shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-[#FFB494]">
              {lang === "ar"
                ? "ببساطة: يعني إيه جاهزية التفتيش الأمني في مصر؟"
                : "Plain-Language Inspection Readiness in Egypt"}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
              {lang === "ar"
                ? "لو جالك مفتش أمن معلومات بكرة الصبح… تقريرك وأدلتك جاهزين في ثانية."
                : "If an auditor knocks tomorrow morning, your technical proof is ready."}
            </h3>
            <p className="text-xs sm:text-sm text-[#C7CBE2] leading-relaxed">
              {lang === "ar"
                ? "الشركات المالية والتجارية والتكنولوجية في مصر بيتطلب منها إثبات إن حسابات الموظفين اللي مشيوا مقفولة، وإن الباك أب شغال ومعزول، وإن الفايروول مش مفتوح على البحري (زي اشتراطات البنك المركزي المصري CBE والرقابة المالية FRA ومعيار CIS العالمي). سَنَد بيجهز الإثبات ده أوتوماتيك من قراءات السيرفر الفعلية."
                : "Egyptian regulated & growing enterprises must prove ex-employee accounts are disabled, backups are isolated, and firewalls aren't wide open (CBE/FRA & CIS IG1). Sanad generates that proof automatically."}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {measurement.frameworks.map((fw) => (
              <div
                key={fw.code}
                className="rounded-2xl bg-white/[0.07] border border-white/12 p-5 space-y-3"
              >
                <div className="font-mono-tech text-xs font-bold text-[#9FB0FF]">
                  {fw.code === "FRA_CBE" ? "EGYPT CBE / FRA" : "GLOBAL CIS IG1"}
                </div>
                <div className="font-display text-3xl font-bold text-white tabular-nums">
                  {fw.coveragePercent}%
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#36D399]"
                    style={{ width: `${fw.coveragePercent}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#D0D5EC]">
                  {fw.passedControls} من {fw.totalControls} بند سليم بالدليل
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PURE SAAS PRICING SECTION ================= */}
      <section id="pricing" className="py-18 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
            {lang === "ar" ? "نموذج اشتراك برمجي واضح (Pure SaaS)" : "Transparent Pure SaaS Pricing"}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3">
            {lang === "ar"
              ? "ابدأ بفحص الـ ١٥ دقيقة مجاناً. واشترك لما تشوف الدليل بعينك."
              : "Start with a free 15-minute scan. Upgrade once you see the proof."}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Tier 1 */}
          <div className="sanad-card p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="font-mono-tech text-xs font-bold text-[var(--lapis-600)]">
                ASSESSMENT • مجاني
              </div>
              <h3 className="font-display text-2xl font-bold">
                {lang === "ar" ? "فحص وتقرير الـ ١٥ دقيقة" : "15-Min Baseline Scan"}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {lang === "ar"
                  ? "صورة كاملة لمخاطر الشبكة والدومين والباك أب للقراءة فقط بدون أي التزام."
                  : "Complete read-only discovery across AD, GPO, LAN & Backup with executive report."}
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "فحص 33 قاعدة حتمية بالدليل الخام" : "33 deterministic rules with raw proof"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "خريطة مسارات Shadow Admin" : "Shadow Admin escalation graph"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "ملخص تنفيذي لصاحب الشركة" : "Plain-language CEO readiness score"}</span>
                </li>
              </ul>
            </div>
            <Link
              href="/assessment"
              className="w-full py-3 rounded-xl border border-[var(--border-strong)] hover:border-[var(--lapis-600)] text-center font-bold text-sm transition"
            >
              {lang === "ar" ? "اطلب الفحص المجاني" : "Request Free Scan"}
            </Link>
          </div>

          {/* Tier 2 (Primary) */}
          <div className="sanad-card-elevated p-7 border-2 border-[var(--lapis-600)] flex flex-col justify-between gap-6 relative">
            <span className="absolute -top-3 start-6 px-3 py-0.5 rounded-full text-[11px] font-bold bg-[var(--lapis-600)] text-white">
              {lang === "ar" ? "الأكثر طلباً للشركات" : "Most Popular"}
            </span>
            <div className="space-y-4">
              <div className="font-mono-tech text-xs font-bold text-[var(--lapis-600)]">
                PROTECT • اشتراك الشركة
              </div>
              <h3 className="font-display text-2xl font-bold">
                {lang === "ar" ? "حماية مستمرة وتحكم يومي" : "Continuous Calm Control"}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {lang === "ar"
                  ? "كل أدوات الإدارة والتحصين، موافقات البصمة الثلاثية، رادار الشبكة، والامتثال المستمر."
                  : "Full AD/GPO/Firewall/Bulk-Join control, 3-Lock Passkeys, Drift alerts & CEO portal."}
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "إدارة AD والضم الجماعي للأجهزة (ODJ)" : "AD management & Bulk ODJ onboarding"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "موافقات البصمة وخزنة الاسترجاع الفوري" : "3-Lock Passkeys & AES-256-GCM Vault"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "بوابة CEO وتقارير جاهزية التفتيش في مصر" : "CEO Portal + Egypt inspection reports"}</span>
                </li>
              </ul>
            </div>
            <Link
              href="/signup"
              className="w-full py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-center font-bold text-sm transition shadow-md"
            >
              {lang === "ar" ? "ابدأ مساحة عمل شركتك" : "Create Company Workspace"}
            </Link>
          </div>

          {/* Tier 3 (MSP SaaS) */}
          <div className="sanad-card p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="font-mono-tech text-xs font-bold text-[var(--copper-500)]">
                MSP FLEET • لشركات إدارة الـ IT
              </div>
              <h3 className="font-display text-2xl font-bold">
                {lang === "ar" ? "رخصة الشركاء والـ MSPs" : "Multi-Tenant MSP Edition"}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {lang === "ar"
                  ? "لمزودي خدمات الـ IT: أدر عشرات الشركات بصلاحية مشغّل خارجي مفوّض وتقارير بشعار شركتك."
                  : "Manage multiple client tenants from one console with revocable External Operator grants."}
              </p>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "عزل بيانات كامل بـ PostgreSQL RLS" : "Strict PostgreSQL RLS tenant isolation"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "صاحب الشركة يظل مالك الموافقة الحساسة" : "Client retains high-risk passkey sign-off"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secure)] shrink-0" />
                  <span>{lang === "ar" ? "تقارير شهرية بعلامتك التجارية (White-label)" : "White-label executive client reports"}</span>
                </li>
              </ul>
            </div>
            <Link
              href="/msp"
              className="w-full py-3 rounded-xl border border-[var(--border-strong)] hover:border-[var(--lapis-600)] text-center font-bold text-sm transition"
            >
              {lang === "ar" ? "استعرض لوحة الـ MSP" : "View MSP Fleet Console"}
            </Link>
          </div>
        </div>

        {/* Interactive Size Estimator */}
        <div className="mt-8 sanad-card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="font-bold text-base">
              {lang === "ar"
                ? `حاسبة تقديرية سريعة لحجم شركتك: ${empCount} موظف`
                : `Quick estimator for your organization: ${empCount} employees`}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {lang === "ar"
                ? "تسعير محلي واضح بالجنيه المصري بدون أي رسوم مخفية على عدد قواعد الفحص."
                : "Fair regional pricing covering unlimited deterministic assessments and config vaulting."}
            </p>
          </div>

          <div className="w-full md:w-72">
            <input
              type="range"
              min={25}
              max={600}
              step={25}
              value={empCount}
              onChange={(e) => setEmpCount(Number(e.target.value))}
              className="w-full accent-[var(--lapis-600)] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[var(--text-muted)] font-mono-tech mt-1">
              <span>25</span>
              <span>300</span>
              <span>600+</span>
            </div>
          </div>

          <div className="text-center md:text-end shrink-0">
            <div className="font-display text-2xl font-bold text-[var(--lapis-600)] tabular-nums">
              {estimatedMonthlyEgp.toLocaleString()} {lang === "ar" ? "ج.م / شهرياً" : "EGP / mo"}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {lang === "ar" ? "شامل الفحص المستمر وبوابة الإدارة" : "Includes continuous sensor & CEO portal"}
            </div>
          </div>
        </div>
      </section>

      {/* ================= REWRITTEN HARD-HITTING DOMAIN FAQS ================= */}
      <section id="faq" className="py-18 px-4 sm:px-8 max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
            {lang === "ar" ? "إجابات هندسية صريحة في الصميم" : "Hard-Hitting Engineering & Security FAQ"}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-3">
            {lang === "ar"
              ? "كل الأسئلة اللي بتدور في دماغ مدير الـ IT وصاحب الشركة."
              : "Real answers to the toughest IT, security, and compliance questions."}
          </h2>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {[
              { id: "all" as const, ar: "كل الأسئلة (8)", en: "All Questions (8)" },
              { id: "security" as const, ar: "الأمان والصلاحيات", en: "Security & Trust" },
              { id: "infra" as const, ar: "الدومين والفايروول والباك أب", en: "AD, Firewall & Backup" },
              { id: "compliance" as const, ar: "قياس النسب والتفتيش", en: "Scoring & Audits" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFaqCat(tab.id);
                  setOpenFaqIdx(0);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  faqCat === tab.id
                    ? "bg-[var(--lapis-600)] text-white"
                    : "bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--lapis-500)]"
                }`}
              >
                {lang === "ar" ? tab.ar : tab.en}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.qAr}
                className="sanad-card overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                >
                  <span className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                    {lang === "ar" ? item.qAr : item.qEn}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--lapis-600)] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[var(--text-secondary)] leading-relaxed border-t border-[var(--border-subtle)]/60">
                    {lang === "ar" ? item.aAr : item.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= CLEAN UNIFIED FOOTER ================= */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 py-12 px-4 sm:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <SanadLogo size="md" lang={lang} showTagline />
            <p className="text-xs text-[var(--text-muted)] max-w-md">
              {lang === "ar"
                ? "منصة برمجية مصرية (Pure B2B SaaS) لأتمتة وتحصين شبكات الشركات وقياس المخاطر بالأدلة الحية."
                : "Pure B2B SaaS platform for Active Directory hardening, multi-vendor firewall auditing, and deterministic risk scoring."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[var(--text-secondary)]">
            <Link href="/t/nile-trading/today" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "لوحة النهارده" : "Today Workspace"}
            </Link>
            <Link href="/t/nile-trading/simulator" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "مختبر المحاكاة والتنبؤ" : "Threat Simulator"}
            </Link>
            <Link href="/t/nile-trading/ceo" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "بوابة الـ CEO" : "CEO Portal"}
            </Link>
            <Link href="/signin" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
            </Link>
            <Link href="/setup-security" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "تأمين البصمة" : "Passkey Security"}
            </Link>
            <Link href="/onboarding" className="hover:text-[var(--lapis-600)]">
              {lang === "ar" ? "ربط السينسور" : "Sensor Onboarding"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
