"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Fingerprint, Lock, ShieldCheck } from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { useSanad } from "@/lib/sanad-store";

export default function SignUpPage() {
  const { lang, setLang } = useSanad();
  const router = useRouter();
  const [fullName, setFullName] = useState("كريم عادل");
  const [email, setEmail] = useState("karim@nile-trading.eg");
  const [company, setCompany] = useState("النيل للتجارة");
  const [password, setPassword] = useState("Sanad#Calm2026!Secure");

  const strength =
    password.length >= 14 ? 4 : password.length >= 10 ? 3 : password.length >= 6 ? 2 : 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/setup-security");
  };

  return (
    <div className="min-h-screen bg-auth-topography text-white flex flex-col justify-between p-4 sm:p-8">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link href="/">
          <SanadLogo size="md" variant="light-on-dark" lang={lang} />
        </Link>
        <button
          type="button"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
        >
          {lang === "ar" ? "English" : "العربية"}
        </button>
      </div>

      <div className="max-w-6xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="rounded-3xl bg-[#FAF8F4] text-[#141726] p-7 sm:p-9 shadow-2xl border border-[#E6E0D4] space-y-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#E7ECFC] text-[#2440C9]">
                {lang === "ar" ? "ابدأ مع سَنَد" : "Get started"}
              </span>
              <h1 className="font-display text-3xl font-bold mt-2.5">
                {lang === "ar" ? "أنشئ مساحة شركتك" : "Create your workspace"}
              </h1>
              <p className="text-xs sm:text-sm text-[#4A4F63] mt-1">
                {lang === "ar"
                  ? "الخطوة الأولى لإعداد مساحة عمل معزولة لشركتك، وبعدها تأمين الحساب بخطوتين (Passkey + TOTP)."
                  : "Create an isolated tenant workspace, followed by mandatory 2-step Passkey + TOTP hardening."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "الاسم بالكامل" : "Full name"}
                </span>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "البريد الإلكتروني للعمل" : "Work email"}
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm font-mono-tech"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "اسم الشركة" : "Company name"}
                </span>
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#4A4F63]">
                  {lang === "ar" ? "كلمة المرور الاحتياطية (تشفير Argon2id)" : "Password (Argon2id hashed)"}
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E0D4] bg-white text-sm font-mono-tech"
                />
                <div className="grid grid-cols-4 gap-1.5 pt-1.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className="h-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          bar <= strength ? "#1A9E6F" : "#E6E0D4",
                      }}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-[#4A4F63]">
                  {lang === "ar" ? "قوة كلمة المرور: قوية جداً" : "Password strength: Very strong"}
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#2440C9] hover:bg-[#1E329E] text-white font-bold text-sm transition shadow-lg cursor-pointer"
              >
                {lang === "ar" ? "إنشاء الحساب وتأمين البصمتين ←" : "Create Account & Setup 2FA ->"}
              </button>
            </form>

            <div className="pt-2 border-t border-[#E6E0D4] flex items-center justify-between text-xs">
              <span className="text-[#4A4F63]">
                {lang === "ar" ? "عندك حساب بالفعل؟" : "Already have an account?"}
              </span>
              <Link href="/signin" className="font-bold text-[#2440C9] hover:underline">
                {lang === "ar" ? "سجّل دخولك" : "Sign in"}
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 border border-white/15 text-[#D7E0FF]">
            <Compass className="w-3.5 h-3.5 text-[#E08256]" />
            <span>{lang === "ar" ? "عزل بيانات كامل بـ PostgreSQL RLS" : "Strict Multi-Tenant Isolation"}</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
            {lang === "ar" ? (
              <>
                الأمان يبدأ
                <br />
                بخطوة واضحة.
              </>
            ) : (
              <>
                Security starts
                <br />
                with one clear step.
              </>
            )}
          </h2>
          <p className="text-base text-[#C7CBE2] max-w-xl leading-relaxed">
            {lang === "ar"
              ? "أنشئ مساحة عمل شركتك، أمّن حسابك بتأكيدين مستقلين (بصمة الجهاز + رمز التحقق)، ثم ابدأ أول فحص صامت لشبكتك في ١٥ دقيقة."
              : "Create your isolated workspace, harden your identity with Passkey + TOTP, and launch your first 15-minute silent scan."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl pt-2">
            {[
              { n: "01", t: lang === "ar" ? "مساحة العمل" : "Workspace", Icon: Compass },
              { n: "02", t: lang === "ar" ? "تأمين البصمتين" : "Dual Confirmation", Icon: Lock },
              { n: "03", t: lang === "ar" ? "فحص الـ ١٥ دقيقة" : "First Scan", Icon: Fingerprint },
            ].map((s) => {
              const Icon = s.Icon;
              return (
                <div key={s.n} className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#B9BDD4]">
                    <Icon className="w-4 h-4 text-[#9FB0FF]" />
                    <span className="font-mono-tech">{s.n}</span>
                  </div>
                  <div className="font-bold text-sm">{s.t}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto flex items-center justify-between text-xs text-[#7E84A3]">
        <span>© 2026 Sanad • سَنَد</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          Zero Domain Admin Architecture
        </span>
      </div>
    </div>
  );
}
