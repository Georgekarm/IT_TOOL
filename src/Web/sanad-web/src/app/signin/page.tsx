"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { useSanad } from "@/lib/sanad-store";

export default function SignInPage() {
  const { lang, setLang } = useSanad();
  const router = useRouter();
  const [email, setEmail] = useState("karim@nile-trading.eg");
  const [password, setPassword] = useState("••••••••••••••");
  const [showPass, setShowPass] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);

  const handlePasskeyLogin = () => {
    setAuthenticating(true);
    setTimeout(() => {
      router.push("/t/nile-trading/today");
    }, 550);
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/setup-security");
  };

  return (
    <div className="min-h-screen bg-auth-topography text-white flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar */}
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link href="/">
          <SanadLogo size="md" variant="light-on-dark" lang={lang} />
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-semibold text-[#C7CBE2] hover:text-white transition"
          >
            {lang === "ar" ? "الموقع الرئيسي" : "Main site"}
          </Link>
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </div>

      {/* Center Split Layout (Matching the exact dark topographic aesthetic the user loved) */}
      <div className="max-w-6xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left/End Warm Cream Card */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="rounded-3xl bg-[#FAF8F4] text-[#141726] p-7 sm:p-9 shadow-2xl border border-[#E6E0D4] space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#E7ECFC] text-[#2440C9]">
                {lang === "ar" ? "أهلاً برجوعك" : "Welcome back"}
              </span>
              <h1 className="font-display text-3xl font-bold mt-3">
                {lang === "ar" ? "سجّل دخولك" : "Sign in to Sanad"}
              </h1>
              <p className="text-xs sm:text-sm text-[#4A4F63] mt-1">
                {lang === "ar"
                  ? "استخدم بصمة جهازك (WebAuthn Passkey) أو بريد العمل للوصول لمساحة شركتك."
                  : "Use your hardware passkey or work email to access your workspace."}
              </p>
            </div>

            {/* Primary Passkey Button */}
            <button
              type="button"
              onClick={handlePasskeyLogin}
              disabled={authenticating}
              className="w-full py-3.5 px-5 rounded-xl bg-[#2440C9] hover:bg-[#1E329E] text-white font-bold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-[#2440C9]/25 transition cursor-pointer"
            >
              <Fingerprint className="w-5 h-5 text-[#FFB494]" />
              <span>
                {authenticating
                  ? lang === "ar"
                    ? "جاري التحقق من بصمة الجهاز…"
                    : "Verifying WebAuthn Passkey…"
                  : lang === "ar"
                  ? "ادخل ببصمتك (Passkey)"
                  : "Sign in with a Passkey"}
              </span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#E6E0D4]" />
              <span className="mx-3 text-xs text-[#7C8197]">
                {lang === "ar" ? "أو بالبريد الإلكتروني + رمز التحقق" : "or continue with email + 2FA"}
              </span>
              <div className="flex-grow border-t border-[#E6E0D4]" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "البريد الإلكتروني" : "Work email"}
                </span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7C8197] absolute top-1/2 -translate-y-1/2 start-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full ps-10 pe-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm font-mono-tech"
                  />
                </div>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "كلمة المرور" : "Password"}
                </span>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm font-mono-tech"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute top-1/2 -translate-y-1/2 end-3 text-[#7C8197] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl border border-[#C9C0AF] hover:border-[#2440C9] bg-white text-[#2440C9] font-bold text-sm transition cursor-pointer"
              >
                {lang === "ar" ? "متابعة لتأكيد خطوة الأمان الثانية" : "Continue to 2nd Security Step"}
              </button>
            </form>

            <div className="pt-2 border-t border-[#E6E0D4] flex items-center justify-between text-xs font-bold">
              <Link href="/signup" className="text-[#2440C9] hover:underline">
                {lang === "ar" ? "أنشئ حساباً جديداً" : "Create an account"}
              </Link>
              <Link href="/setup-security" className="text-[#4A4F63] hover:text-[#2440C9]">
                {lang === "ar" ? "إعداد البصمة والمصادقة" : "Configure 2FA & Passkey"}
              </Link>
            </div>
          </div>
        </div>

        {/* Right/Start Atmospheric Route & Value Column */}
        <div className="lg:col-span-7 order-1 lg:order-2 space-y-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-[#D7E0FF]">
            <Compass className="w-3.5 h-3.5 text-[#E08256]" />
            <span>{lang === "ar" ? "مساحة عمل آمنة بتأكيد مزدوج" : "Dual-Verified Secure Workspace"}</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
            {lang === "ar" ? (
              <>
                أمان لشبكتك.
                <br />
                وتحكّم هادي في إيدك.
              </>
            ) : (
              <>
                Your network.
                <br />
                Your calm control.
              </>
            )}
          </h2>

          <p className="text-base text-[#C7CBE2] max-w-xl leading-relaxed">
            {lang === "ar"
              ? "بصمتك مش مجرد دخول سريع؛ مفتاح البصمة الخاص بجهازك هو القفل الثاني اللي بيوقّع أي أمر إصلاح قبل ما السينسور يوافق ينفذه جوه شبكتك."
              : "Your passkey isn't just for login—it cryptographically signs every remediation envelope verified locally by your SiteSensor."}
          </p>

          {/* Glowing Copper/Lapis Topographic Route SVG */}
          <svg viewBox="0 0 560 110" className="w-full max-w-xl h-auto">
            <path
              d="M15,85 L135,85 L215,30 L325,65 L435,24 L545,58"
              fill="none"
              stroke="#3A55E0"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.32"
            />
            <path
              d="M15,85 L135,85 L215,30 L325,65 L435,24 L545,58"
              fill="none"
              stroke="#E08256"
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />
            {[
              [135, 85],
              [215, 30],
              [325, 65],
              [435, 24],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="8" fill="#E08256" opacity="0.3" />
                <circle cx={cx} cy={cy} r="4" fill="#FFB494" />
              </g>
            ))}
          </svg>

          {/* 3-Step Assurance Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl">
            {[
              {
                num: "01",
                ar: "إثبات الهوية بالبصمة",
                en: "WebAuthn Passkey",
                Icon: Fingerprint,
              },
              {
                num: "02",
                ar: "تأكيد ثاني TOTP MFA",
                en: "TOTP 2nd Confirmation",
                Icon: ShieldCheck,
              },
              {
                num: "03",
                ar: "سجل نشاط غير قابل للمسح",
                en: "Immutable SHA-256 Audit",
                Icon: Lock,
              },
            ].map((item) => {
              const Icon = item.Icon;
              return (
                <div
                  key={item.num}
                  className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#B9BDD4]">
                    <Icon className="w-4 h-4 text-[#9FB0FF]" />
                    <span className="font-mono-tech">{item.num}</span>
                  </div>
                  <div className="font-bold text-sm">
                    {lang === "ar" ? item.ar : item.en}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto flex items-center justify-between text-xs text-[#7E84A3]">
        <span>© 2026 Sanad • سَنَد</span>
        <span>Argon2id • WebAuthn FIDO2 • RFC 6238 TOTP</span>
      </div>
    </div>
  );
}
