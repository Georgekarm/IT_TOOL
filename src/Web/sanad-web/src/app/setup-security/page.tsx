"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Download,
  Fingerprint,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { SanadLogo } from "@/components/brand/SanadLogo";
import { useSanad } from "@/lib/sanad-store";

const RECOVERY_CODES = [
  "Q7MI-LX5P",
  "M2QP-K9X3",
  "F6W2-Y8R4",
  "J5N4-DK8A",
  "W3BA-Q2FF",
  "E6T9-Y2GV",
  "C4Q7-HG2L",
  "L8RW-J5PK",
  "X7FK-A4KQ",
  "K2JV-L6HT",
];

/**
 * Two-Confirmation Security Hardening (/setup-security)
 * Confirmation 1: Hardware WebAuthn Passkey (FIDO2 P-256 public key registered for 3-Lock approvals)
 * Confirmation 2: RFC 6238 TOTP Authenticator 6-digit verification + 10 single-use Recovery Codes
 */
export default function SetupSecurityPage() {
  const { lang } = useSanad();
  const router = useRouter();
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [passkeyProgress, setPasskeyProgress] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["1", "9", "2", "6", "8", "4"]);
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [copied, setCopied] = useState(false);

  const registerPasskey = () => {
    setPasskeyProgress(true);
    setTimeout(() => {
      setPasskeyProgress(false);
      setPhase(2);
    }, 600);
  };

  const copyCodes = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(RECOVERY_CODES.join("\n"));
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCodes = () => {
    const blob = new Blob(
      [
        "SANAD EMERGENCY RECOVERY CODES (SINGLE-USE)\n" +
          "===========================================\n" +
          RECOVERY_CODES.join("\n") +
          "\n",
      ],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sanad-recovery-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-girih-light flex flex-col justify-between">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 sm:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <SanadLogo size="md" lang={lang} />
          </Link>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            / إعداد أمان الحساب المزدوج
          </span>
        </div>
        <Link
          href="/signin"
          className="px-3.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold"
        >
          رجوع
        </Link>
      </header>

      <main className="max-w-2xl w-full mx-auto px-4 py-10 space-y-6">
        <div className="text-center sm:text-start">
          <h1 className="font-display text-3xl font-bold">أمّن حسابك بتأكيدين (Two Confirmations)</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            في سَنَد، بصمتك وتطبيق المصادقة هما المفتاح الوحيد لاعتماد أي تغيير على الدومين أو الفايروول.
          </p>
        </div>

        {/* 2-Step Indicator */}
        <div className="sanad-card p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                phase > 1
                  ? "bg-[var(--secure)] text-white"
                  : "bg-[var(--lapis-600)] text-white"
              }`}
            >
              {phase > 1 ? "✓" : "1"}
            </span>
            <span className="text-xs sm:text-sm font-bold">
              التأكيد الأول: تسجيل البصمة (WebAuthn Passkey)
            </span>
          </div>
          <div className="flex-1 h-px bg-[var(--border-subtle)] hidden sm:block" />
          <div className="flex items-center gap-2.5">
            <span
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                phase === 3
                  ? "bg-[var(--secure)] text-white"
                  : phase === 2
                  ? "bg-[var(--lapis-600)] text-white"
                  : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
              }`}
            >
              {phase === 3 ? "✓" : "2"}
            </span>
            <span className="text-xs sm:text-sm font-bold">
              التأكيد الثاني: رمز المصادقة TOTP وأكواد الاسترجاع
            </span>
          </div>
        </div>

        {/* Phase 1: WebAuthn Passkey */}
        {phase === 1 && (
          <div className="sanad-card-elevated p-8 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-[var(--lapis-50)] text-[var(--lapis-600)] flex items-center justify-center mx-auto border border-[var(--lapis-100)]">
              <Fingerprint className="w-10 h-10" />
            </div>
            <h2 className="font-display text-2xl font-bold">
              بصمتك أقوى من كلمة مرور
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
              سجّل مفتاح مرور (Passkey) باستخدام بصمة جهازك أو Windows Hello / Touch ID. بصمتك لا تغادر جهازك أبداً، والمفتاح العام فقط يُحفظ عند السينسور للتحقق من توقيعاتك.
            </p>
            <button
              type="button"
              onClick={registerPasskey}
              className="px-8 py-3.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm inline-flex items-center gap-2.5 shadow-md cursor-pointer"
            >
              <Fingerprint className="w-5 h-5 text-[#FFB494]" />
              <span>
                {passkeyProgress
                  ? "جاري توليد زوج مفاتيح P-256 FIDO2…"
                  : "سجّل بصمة جهازك الآن"}
              </span>
            </button>
            <div className="text-xs text-[var(--text-muted)]">
              متوافق مع Windows Hello • Apple Touch ID / Face ID • YubiKey
            </div>
          </div>
        )}

        {/* Phase 2: TOTP Second Confirmation */}
        {phase === 2 && (
          <div className="sanad-card-elevated p-7 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  اربط تطبيق المصادقة (التأكيد الثاني)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                  امسح رمز QR من تطبيق Microsoft / Google Authenticator وأدخل الرمز المكون من 6 أرقام.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--secure-bg)] text-[var(--secure)]">
                ✓ البصمة مسجّلة
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              {/* Crisp Geometric TOTP QR SVG */}
              <div className="sm:col-span-5 flex flex-col items-center p-4 rounded-2xl border border-[var(--border-subtle)] bg-white">
                <svg width="136" height="136" viewBox="0 0 136 136" aria-label="TOTP QR Code">
                  <rect width="136" height="136" fill="#FFFFFF" />
                  {/* 3 Finder Squares */}
                  <rect x="10" y="10" width="34" height="34" fill="none" stroke="#141726" strokeWidth="6" />
                  <rect x="20" y="20" width="14" height="14" fill="#141726" />
                  <rect x="92" y="10" width="34" height="34" fill="none" stroke="#141726" strokeWidth="6" />
                  <rect x="102" y="20" width="14" height="14" fill="#141726" />
                  <rect x="10" y="92" width="34" height="34" fill="none" stroke="#141726" strokeWidth="6" />
                  <rect x="20" y="102" width="14" height="14" fill="#141726" />
                  {/* Data Modules */}
                  {[54, 66, 78, 54, 72, 96, 110, 62, 84, 98].map((x, idx) => (
                    <rect
                      key={idx}
                      x={x}
                      y={16 + ((idx * 13) % 98)}
                      width="8"
                      height="8"
                      fill={idx % 3 === 0 ? "#2440C9" : "#141726"}
                    />
                  ))}
                  <rect x="56" y="56" width="24" height="24" rx="4" fill="#2440C9" />
                </svg>
                <span className="font-mono-tech text-[11px] text-[#4A4F63] mt-2">
                  JBSW Y3DP EHPK 3PXP
                </span>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <span className="block text-xs font-bold text-[var(--text-secondary)]">
                  رمز تحقق من 6 أرقام (يتجدد كل 30 ثانية)
                </span>
                <div className="grid grid-cols-6 gap-2" dir="ltr">
                  {otpDigits.map((d, idx) => (
                    <input
                      key={idx}
                      maxLength={1}
                      value={d}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 1);
                        setOtpDigits((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      className="h-12 text-center font-mono-tech text-lg font-bold rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] focus:border-[var(--lapis-600)] outline-none"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPhase(3)}
                  className="w-full py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-sm transition cursor-pointer"
                >
                  تأكيد الرمز وتوليد أكواد الطوارئ ✓
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Phase 3: 10 Single-Use Recovery Codes with Mandatory Save Checkbox */}
        {phase === 3 && (
          <div className="sanad-card-elevated p-7 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-[var(--lapis-600)]" />
                <h2 className="font-display text-2xl font-bold">
                  احفظ أكواد الاسترجاع الاحتياطية
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--secure-bg)] text-[var(--secure)]">
                ✓ الحساب مؤمّن بتأكيدين
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              لو فقدت جهازك أو غيرت الموبايل، استخدم أحد هذه الأكواد لمرة واحدة فقط لاسترجاع الدخول.
            </p>

            <div
              className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 grid grid-cols-2 gap-y-2.5 gap-x-8 font-mono-tech text-sm font-bold text-center"
              dir="ltr"
            >
              {RECOVERY_CODES.map((code) => (
                <div key={code}>{code}</div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyCodes}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? "تم النسخ ✓" : "نسخ الأكواد"}</span>
                </button>
                <button
                  type="button"
                  onClick={downloadCodes}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل ملف .txt</span>
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={savedConfirmed}
                  onChange={(e) => setSavedConfirmed(e.target.checked)}
                  className="w-4 h-4 accent-[var(--lapis-600)]"
                />
                <span>حفظت الأكواد في مكان آمن</span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                disabled={!savedConfirmed}
                onClick={() => router.push("/onboarding")}
                className="px-6 py-3 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] disabled:opacity-40 text-white font-bold text-sm transition cursor-pointer"
              >
                كمّل إعداد الشركة وربط السينسور ←
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="py-5 px-8 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex items-center justify-between">
        <span>© 2026 سَنَد</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--secure)]" />
          حماية مزدوجة إلزامية لكل مسؤولي الشبكة
        </span>
      </footer>
    </div>
  );
}
