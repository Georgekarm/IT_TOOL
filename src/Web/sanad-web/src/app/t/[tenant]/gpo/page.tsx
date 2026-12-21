"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  GitCompare,
  Search,
  Shield,
  SlidersHorizontal,
} from "lucide-react";
import { SeverityBadge } from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

type GpoSearchTarget =
  | "all"
  | "settingName"
  | "registryPath"
  | "value"
  | "linkedOu";

export default function GroupPoliciesPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();

  const {
    gpos,
    gpoTemplates,
    advanceGpoTemplateCanary,
    createRemediationApproval,
  } = useSanad();

  const [tab, setTab] = useState<"policies" | "templates" | "diff">("policies");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTarget, setSearchTarget] = useState<GpoSearchTarget>("all");

  // Precision Targeted GPO Search Engine (mirroring GpoIntelligenceEngine.SearchGpos)
  const searchHits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results: {
      gpoId: string;
      gpoName: string;
      linkedOu: string;
      source: "sanad" | "drift" | "readonly";
      category: string;
      settingName: string;
      registryPath: string;
      currentValue: string;
      recommendedValue: string;
      previousValue?: string;
    }[] = [];

    for (const g of gpos) {
      for (const s of g.settings) {
        if (!q) {
          results.push({
            gpoId: g.id,
            gpoName: g.name,
            linkedOu: g.linkedOu,
            source: g.source,
            ...s,
          });
          continue;
        }
        const match =
          searchTarget === "settingName"
            ? s.settingName.toLowerCase().includes(q)
            : searchTarget === "registryPath"
            ? s.registryPath.toLowerCase().includes(q)
            : searchTarget === "value"
            ? s.currentValue.toLowerCase().includes(q) ||
              s.recommendedValue.toLowerCase().includes(q)
            : searchTarget === "linkedOu"
            ? g.linkedOu.toLowerCase().includes(q)
            : g.name.toLowerCase().includes(q) ||
              g.linkedOu.toLowerCase().includes(q) ||
              s.settingName.toLowerCase().includes(q) ||
              s.registryPath.toLowerCase().includes(q) ||
              s.currentValue.toLowerCase().includes(q) ||
              s.category.toLowerCase().includes(q);

        if (match) {
          results.push({
            gpoId: g.id,
            gpoName: g.name,
            linkedOu: g.linkedOu,
            source: g.source,
            ...s,
          });
        }
      }
    }
    return results;
  }, [gpos, searchQuery, searchTarget]);

  const driftedGpo = gpos.find((g) => g.source === "drift") ?? gpos[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            مساحة العمل / سياسات المجموعة (Group Policy Intelligence & Canary)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            سياسات المجموعة والبحث اللحظي وقوالب التحصين
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            ابحث بسرعة داخل الجزء الذي تريده بالضبط (الإعداد أو مسار الريجستري أو القيمة أو الـ OU)، وطبق قوالب التحصين تدريجياً بنظام Canary.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
        <button
          type="button"
          onClick={() => setTab("policies")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            tab === "policies"
              ? "bg-[var(--lapis-600)] text-white"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          البحث السريع وكل السياسات ({searchHits.length} إعداد)
        </button>
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            tab === "templates"
              ? "bg-[var(--lapis-600)] text-white"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          قوالب التحصين والتدرج Canary ({gpoTemplates.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("diff")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            tab === "diff"
              ? "bg-[var(--lapis-600)] text-white"
              : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          مقارنة الانحراف الخارجي (Side-by-Side Diff)
        </button>
      </div>

      {/* ================= TAB 1: TARGETED INSTANT GPO SEARCH ================= */}
      {tab === "policies" && (
        <div className="space-y-4">
          {/* Precision Targeted Search Bar */}
          <div className="sanad-card-elevated p-5 space-y-3">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--lapis-600)] absolute top-1/2 -translate-y-1/2 start-3.5" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="اكتب اسم الإعداد (مثال: SMB، Password، LLMNR، LanmanServer، Finance)…"
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs sm:text-sm outline-none focus:border-[var(--lapis-600)]"
                />
              </div>

              {/* Target Scope Selector */}
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
                <span>نطاق البحث:</span>
                <select
                  value={searchTarget}
                  onChange={(e) =>
                    setSearchTarget(e.target.value as GpoSearchTarget)
                  }
                  className="bg-transparent text-[var(--lapis-600)] font-bold outline-none cursor-pointer"
                >
                  <option value="all">كل الحقول</option>
                  <option value="settingName">اسم الإعداد فقط</option>
                  <option value="registryPath">مسار الـ Registry فقط</option>
                  <option value="value">القيمة الحالية / الموصى بها</option>
                  <option value="linkedOu">الوحدة التنظيمية المرتبطة (OU)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span>بحث سريع بنقرة:</span>
              {["SMB", "MinimumPasswordLength", "LLMNR", "ScriptBlock", "OU=Finance"].map(
                (chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSearchQuery(chip)}
                    className="px-2.5 py-0.5 rounded-md bg-[var(--bg-subtle)] hover:bg-[var(--lapis-50)] text-[var(--text-primary)] font-mono-tech cursor-pointer"
                  >
                    {chip}
                  </button>
                )
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-[var(--critical)] font-bold underline cursor-pointer"
                >
                  مسح البحث
                </button>
              )}
            </div>
          </div>

          {/* Search Results Table */}
          <div className="sanad-card overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[var(--bg-subtle)]/75 text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
                <tr>
                  <th className="p-3.5 text-start">السياسة والـ OU</th>
                  <th className="p-3.5 text-start">الإعداد والفئة</th>
                  <th className="p-3.5 text-start">مسار الـ Registry / Policy</th>
                  <th className="p-3.5 text-start">القيمة الحالية</th>
                  <th className="p-3.5 text-start">المصدر</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {searchHits.map((hit, idx) => (
                  <tr
                    key={`${hit.gpoId}-${idx}`}
                    className="hover:bg-[var(--bg-subtle)]/35"
                  >
                    <td className="p-3.5">
                      <div className="font-mono-tech font-bold text-[var(--text-primary)]">
                        {hit.gpoName}
                      </div>
                      <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                        {hit.linkedOu}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[var(--text-primary)]">
                        {hit.settingName}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {hit.category}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono-tech text-[11px] text-[var(--text-secondary)] max-w-xs break-all">
                      {hit.registryPath}
                    </td>
                    <td className="p-3.5 font-mono-tech">
                      <div className="font-bold">{hit.currentValue}</div>
                      {hit.previousValue && (
                        <div className="text-[11px] text-[var(--critical)]">
                          كان: {hit.previousValue}
                        </div>
                      )}
                    </td>
                    <td className="p-3.5">
                      {hit.source === "sanad" ? (
                        <SeverityBadge kind="secure" customLabel="سَنَد ✓" />
                      ) : hit.source === "drift" ? (
                        <SeverityBadge kind="drift" customLabel="تعديل خارجي" />
                      ) : (
                        <SeverityBadge kind="info" customLabel="مقروء" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: HARDENING TEMPLATES & CANARY STEPPER ================= */}
      {tab === "templates" && (
        <div className="space-y-4">
          {gpoTemplates.map((tpl) => {
            const stages = [
              { id: "canary", label: "١. Canary (أجهزة الاختبار)" },
              { id: "monitoring", label: "٢. مراقبة الأثر ٢٤ ساعة" },
              { id: "rolled_out", label: "٣. التعميم على الشركة" },
            ];
            return (
              <div key={tpl.code} className="sanad-card p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[var(--lapis-600)]" />
                      <span className="font-mono-tech font-bold text-sm text-[var(--lapis-600)]">
                        {tpl.code}
                      </span>
                    </div>
                    <h3 className="font-bold text-base">{tpl.nameAr}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {tpl.targetThreatAr} • <strong>فحص الأثر:</strong>{" "}
                      {tpl.blastRadiusNoteAr}
                    </p>
                  </div>

                  {tpl.canaryStage !== "rolled_out" ? (
                    <button
                      type="button"
                      onClick={() => {
                        const aprId = advanceGpoTemplateCanary(tpl.code);
                        if (aprId) {
                          router.push(`/t/${tenantSlug}/approvals`);
                        }
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold cursor-pointer"
                    >
                      {tpl.canaryStage === "idle"
                        ? "ابدأ اختبار Canary ببصمتك ←"
                        : tpl.canaryStage === "canary"
                        ? "انتقل لمرحلة مراقبة الأثر"
                        : "تعميم على الشركة (بصمتان) ←"}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--secure-bg)] text-[var(--secure)] text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      مُعمّم ومستقر على الشركة ✓
                    </span>
                  )}
                </div>

                {/* 3-Step Canary Progress Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {stages.map((st, idx) => {
                    const order = ["idle", "canary", "monitoring", "rolled_out"];
                    const curIdx = order.indexOf(tpl.canaryStage);
                    const active = curIdx >= idx + 1;
                    return (
                      <div
                        key={st.id}
                        className={`p-3 rounded-xl border text-xs font-bold ${
                          active
                            ? "bg-[var(--lapis-50)] border-[var(--lapis-600)] text-[var(--lapis-600)]"
                            : "bg-[var(--bg-subtle)]/50 border-[var(--border-subtle)] text-[var(--text-muted)]"
                        }`}
                      >
                        {st.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= TAB 3: SIDE-BY-SIDE GPO DRIFT DIFF VIEWER ================= */}
      {tab === "diff" && driftedGpo && (
        <div className="sanad-card-elevated p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-[var(--drift)]" />
                <span className="font-mono-tech font-bold text-sm">
                  {driftedGpo.name}
                </span>
                <SeverityBadge kind="drift" />
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                مقارنة بين النسخة المعتمدة في خزنة سَنَد (v4) والتعديل اليدوي المرصود على السيرفر الساعة 08:15 ص.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                createRemediationApproval("FND-07");
                router.push(`/t/${tenantSlug}/approvals`);
              }}
              className="px-4 py-2.5 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
            >
              استرجاع النسخة المعتمدة ببصمتك ←
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--secure)]/40 bg-[var(--secure-bg)]/45 p-4 space-y-3">
              <div className="text-xs font-bold text-[var(--secure)]">
                ✓ النسخة المعتمدة في خزنة سَنَد (Snapshot v4)
              </div>
              {driftedGpo.settings.map((s) => (
                <div
                  key={s.settingName}
                  className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono-tech text-xs"
                >
                  <div className="font-bold">{s.settingName}</div>
                  <div className="text-[var(--secure)] mt-1">
                    = {s.recommendedValue}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--critical)]/40 bg-[var(--critical-bg)]/45 p-4 space-y-3">
              <div className="text-xs font-bold text-[var(--critical)]">
                ⚡ الحالة الحالية على السيرفر بعد التعديل اليدوي (v5 Drift)
              </div>
              {driftedGpo.settings.map((s) => (
                <div
                  key={s.settingName}
                  className="p-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono-tech text-xs"
                >
                  <div className="font-bold">{s.settingName}</div>
                  <div className="text-[var(--critical)] mt-1">
                    = {s.currentValue}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
