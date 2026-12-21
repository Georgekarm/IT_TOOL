"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Lock,
  Server,
  ShieldCheck,
} from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { ShieldRing } from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

export default function OnboardingWizardPage() {
  const { lang } = useSanad();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [companyName, setCompanyName] = useState("النيل للتجارة");
  const [branchName, setBranchName] = useState("فرع القاهرة الرئيسي");
  const [subnetCidr, setSubnetCidr] = useState("10.10.20.0/24");
  const [copiedCode, setCopiedCode] = useState(false);
  const [scanStage, setScanStage] = useState(0);

  // Animate 5-layer first scan when user reaches Step 5
  useEffect(() => {
    if (step !== 5) {
      setScanStage(0);
      return;
    }
    const interval = window.setInterval(() => {
      setScanStage((prev) => (prev < 5 ? prev + 1 : prev));
    }, 650);
    return () => window.clearInterval(interval);
  }, [step]);

  const stepsMeta = [
    { n: 1, label: "الشركة" },
    { n: 2, label: "الفرع والشبكة" },
    { n: 3, label: "السينسور" },
    { n: 4, label: "الاتصال" },
    { n: 5, label: "الفحص الأول" },
  ];

  return (
    <div className="min-h-screen bg-girih-light flex flex-col justify-between">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <SanadLogo size="md" lang={lang} />
          </Link>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            / إعداد مساحة العمل والسينسور
          </span>
        </div>
        <Link
          href="/t/nile-trading/today"
          className="px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold hover:border-[var(--lapis-500)]"
        >
          تخطي للوحة النهارده
        </Link>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--lapis-100)] text-[var(--lapis-600)]">
              الخطوة {step} من 5
            </span>
            <h1 className="font-display text-3xl font-bold mt-2">
              {step === 1 && "ابدأ بتعريف شركتك والإطار الرقابي"}
              {step === 2 && "حدد فرعك الأول ونطاق الشبكة المسموح"}
              {step === 3 && "حمّل سينسور سَنَد الخفيف واربطه"}
              {step === 4 && "تم التحقق من اتصال السينسور بنجاح"}
              {step === 5 &&
                (scanStage < 5
                  ? "جاري الفحص الصامت الأول لشبكتك…"
                  : "الصورة بقت واضحة — اكتمل الفحص الأول")}
            </h1>
          </div>
        </div>

        {/* 5-Step Progress Track */}
        <div className="sanad-card p-4 grid grid-cols-5 gap-2">
          {stepsMeta.map((s) => {
            const done = step > s.n;
            const current = step === s.n;
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => setStep(s.n as 1 | 2 | 3 | 4 | 5)}
                className="flex flex-col sm:flex-row items-center justify-center gap-2 py-1.5 rounded-lg cursor-pointer"
              >
                <span
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                    done
                      ? "bg-[var(--secure)] text-white"
                      : current
                      ? "bg-[var(--lapis-600)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  {done ? "✓" : s.n}
                </span>
                <span
                  className={`text-xs font-bold ${
                    current ? "text-[var(--lapis-600)]" : "text-[var(--text-secondary)]"
                  }`}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="sanad-card-elevated p-7 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 rounded-2xl bg-[var(--lapis-50)] p-5 space-y-2 border border-[var(--lapis-100)]">
              <ShieldCheck className="w-8 h-8 text-[var(--lapis-600)]" />
              <div className="font-bold text-sm">إعداد واضح ومعزول</div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                اختيار نوع نشاط شركتك في مصر يضبط قوائم الفحص الأمني المطلوبة للتفتيش ومعيار CIS العالمي تلقائياً.
              </p>
            </div>
            <div className="md:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">اسم الشركة</span>
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">عدد الموظفين</span>
                  <input
                    defaultValue="150"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">النطاق الجغرافي</span>
                  <select className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
                    <option>مصر — القاهرة والمحافظات</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">معيار الفحص والتفتيش</span>
                  <select className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech">
                    <option>مصر (CBE / FRA) + CIS IG1 العالمي</option>
                    <option>معيار تأمين الشركات الأساسي CIS IG1</option>
                  </select>
                </label>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] text-white font-bold text-sm cursor-pointer"
                >
                  التالي: الفرع والشبكة ←
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="sanad-card-elevated p-7 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-bold">اسم الفرع</span>
                <input
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold">نطاق الشبكة المسموح للرادار (Subnet CIDR)</span>
                <input
                  value={subnetCidr}
                  onChange={(e) => setSubnetCidr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold">
                  استثناء أجهزة حساسة من الفحص النشط (OT / Medical / Printers Exclusion)
                </span>
                <input
                  defaultValue="10.10.20.240-10.10.20.250"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-mono-tech"
                />
              </label>
            </div>
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
              >
                السابق
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] text-white font-bold text-sm cursor-pointer"
              >
                التالي: تجهيز السينسور ←
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="sanad-card-elevated p-7 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 rounded-2xl bg-[var(--lapis-50)] border border-[var(--lapis-100)] p-6 text-center space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--lapis-600)]">
                  <span>كود الربط لمرة واحدة</span>
                  <span className="font-mono-tech inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> 14:52
                  </span>
                </div>
                <div className="font-mono-tech text-2xl font-bold tracking-wider py-2 text-[var(--text-primary)]">
                  NILE-7K4Q
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText("NILE-7K4Q");
                    }
                    setCopiedCode(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedCode ? "تم نسخ الكود ✓" : "نسخ كود الربط"}</span>
                </button>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">خطوات التثبيت على سيرفر جانبي (أو VM اللاب)</span>
                  <a
                    href="#sensor-script"
                    onClick={(e) => {
                      e.preventDefault();
                      const blob = new Blob(
                        [
                          "# Sanad SiteSensor gMSA Setup Reference\n" +
                            "# See infra/lab/setup-gmsa-and-ou-delegation.ps1 in workspace\n" +
                            "New-ADServiceAccount -Name 'gmsa-sanad$' -DNSHostName 'sensor.nile.local'\n",
                        ],
                        { type: "text/plain;charset=utf-8" }
                      );
                      const u = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = u;
                      a.download = "setup-gmsa-readonly.ps1";
                      a.click();
                      URL.revokeObjectURL(u);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] text-xs font-bold hover:border-[var(--lapis-600)]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>تنزيل سكربت gMSA (.ps1)</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    "١. ثبّت Sanad.SiteSensor على سيرفر عضو (ليس الـ DC الرئيسي)",
                    "٢. شغّل سكربت gMSA الشفاف للقراءة فقط بدون Domain Admin",
                    "٣. أدخل كود الربط NILE-7K4Q لإصدار شهادة mTLS تلقائياً",
                    "٤. يبدأ الاتصال الصادر المشفر على بورت 443 فقط",
                  ].map((txt) => (
                    <div
                      key={txt}
                      className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] font-medium"
                    >
                      {txt}
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-[var(--secure-bg)] text-[var(--secure)] text-xs font-bold flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>الوضع الافتراضي المقفل برمجياً: ReadOnlyAssessor (قراءة فقط 100%)</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold cursor-pointer"
              >
                السابق
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] text-white font-bold text-sm cursor-pointer"
              >
                تحقق من اتصال السينسور ←
              </button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="sanad-card-elevated p-8 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-[var(--secure-bg)] text-[var(--secure)] flex items-center justify-center mx-auto relative">
              <Server className="w-9 h-9" />
              <span className="w-4 h-4 rounded-full bg-[var(--secure)] border-2 border-white absolute bottom-1 end-1" />
            </div>
            <h2 className="font-display text-2xl font-bold">السينسور متصل وموثّق بشهادة mTLS</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {branchName} • النطاق <span className="font-mono-tech">{subnetCidr}</span> • القناة: gRPC mTLS 1.3
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="px-8 py-3.5 rounded-xl bg-[var(--lapis-600)] text-white font-bold text-sm shadow-md cursor-pointer"
              >
                ابدأ الفحص الشامل الأول (15 دقيقة) ←
              </button>
            </div>
          </div>
        )}

        {/* Step 5 */}
        {step === 5 && (
          <div className="sanad-card-elevated p-7 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 flex flex-col items-center justify-center p-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <ShieldRing
                  score={scanStage < 5 ? scanStage * 8 : 40}
                  size={172}
                  label="درجة الحصانة المقاسة"
                  deltaText={scanStage < 5 ? "جاري قياس ٣٣ قاعدة…" : "60% نسبة خطر مكشوف"}
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                {[
                  { label: "الدليل النشط (Active Directory & Shadow Admins)", stat: "1,240 كائن" },
                  { label: "سياسات المجموعة ومشاركات الملفات (GPO & SMB Shares)", stat: "18 سياسة • 6 مجلدات" },
                  { label: "رادار الشبكة والأجهزة غير المنضمة للدومين", stat: "63 جهاز • 1 جهاز غريب" },
                  { label: "حارس النسخ الاحتياطي (Veeam & Server Health)", stat: "متوقف منذ 5 أيام" },
                  { label: "الفايروول متعدد الموردين وثغرات CISA KEV", stat: "قاعدة Any-Any حرجة" },
                ].map((layer, idx) => {
                  const done = scanStage > idx;
                  return (
                    <div
                      key={layer.label}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-[var(--secure)] shrink-0" />
                        ) : (
                          <Clock className="w-5 h-5 text-[var(--warning)] shrink-0" />
                        )}
                        <span className="text-xs sm:text-sm font-bold">{layer.label}</span>
                      </div>
                      <span className="text-xs font-mono-tech text-[var(--text-secondary)]">
                        {done ? layer.stat : "قيد القراءة…"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <Link
                href="/t/nile-trading/findings"
                className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm transition"
              >
                افتح النتائج والأدلة بالتفصيل ←
              </Link>
              <Link
                href="/t/nile-trading/today"
                className="px-5 py-3 rounded-xl border border-[var(--border-strong)] font-bold text-sm"
              >
                انتقل للوحة «النهارده»
              </Link>
            </div>
          </div>
        )}
      </main>

      <footer className="py-5 px-8 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex items-center justify-between">
        <span>© 2026 سَنَد — النيل للتجارة</span>
        <span>gRPC mTLS • Zero Raw Shell</span>
      </footer>
    </div>
  );
}
