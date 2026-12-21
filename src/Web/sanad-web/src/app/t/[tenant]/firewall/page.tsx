"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Download,
  FileText,
  Flame,
  GitCompare,
  Search,
  ShieldCheck,
} from "lucide-react";
import { SeverityBadge } from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

/**
 * Neutralize CSV Formula Injection (=, +, -, @) identically to SecurityInputSanitizer.NeutralizeCsvFormula
 */
function safeCsvCell(val: string | number): string {
  const str = String(val ?? "");
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function MultiVendorFirewallPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();

  const { firewalls, createRemediationApproval } = useSanad();

  const [selectedFwId, setSelectedFwId] = useState<string>(firewalls[0]?.id ?? "FW-CAIRO-FG");
  const [tab, setTab] = useState<"rules" | "backups" | "logs">("rules");
  const [ruleFilter, setRuleFilter] = useState<"ALL" | "ISSUES">("ALL");
  const [logLevelFilter, setLogLevelFilter] = useState<string>("ALL");
  const [logSearch, setLogSearch] = useState("");

  const fw = firewalls.find((x) => x.id === selectedFwId) ?? firewalls[0];

  const filteredRules = fw.rules.filter((r) =>
    ruleFilter === "ALL" ? true : r.issueTag && r.issueTag !== "CLEAN"
  );

  const filteredLogs = fw.logs.filter((l) => {
    if (logLevelFilter !== "ALL" && l.level !== logLevelFilter) return false;
    if (logSearch.trim()) {
      const q = logSearch.toLowerCase();
      return (
        l.srcIp.includes(q) ||
        l.dstIp.includes(q) ||
        l.msg.toLowerCase().includes(q) ||
        String(l.dstPort).includes(q)
      );
    }
    return true;
  });

  // Real client/backend-compatible .log and formula-safe .csv Log Download!
  const downloadFirewallLogs = (format: "log" | "csv") => {
    let content = "";
    if (format === "log") {
      content = filteredLogs
        .map(
          (e) =>
            `date=${e.timestampUtc.slice(0, 10)} time=${e.timestampUtc.slice(
              11,
              19
            )} devname="${fw.model}" vendor="${fw.vendor}" level="${
              e.level
            }" action="${e.action}" policyid=${e.policyId} srcip=${
              e.srcIp
            } dstip=${e.dstIp} dstport=${e.dstPort} msg="${e.msg.replace(
              /"/g,
              "'"
            )}"`
        )
        .join("\n");
    } else {
      const header =
        "TimestampUtc,Vendor,Model,Level,Action,PolicyId,SrcIp,DstIp,DstPort,Message";
      const rows = filteredLogs.map((e) =>
        [
          safeCsvCell(e.timestampUtc),
          safeCsvCell(fw.vendor),
          safeCsvCell(fw.model),
          safeCsvCell(e.level),
          safeCsvCell(e.action),
          safeCsvCell(e.policyId),
          safeCsvCell(e.srcIp),
          safeCsvCell(e.dstIp),
          safeCsvCell(e.dstPort),
          safeCsvCell(e.msg),
        ].join(",")
      );
      content = [header, ...rows].join("\n");
    }

    const blob = new Blob([content], {
      type:
        format === "csv"
          ? "text/csv;charset=utf-8"
          : "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sanad-${fw.vendor.toLowerCase()}-logs.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            مساحة العمل / جدار الشبكة متعدد الموردين (FortiGate • Sophos • Cisco ASA)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            الفايروول، نسخ الإعدادات، وملفات السجل (Logs)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            افحص القواعد الخطرة، راجع نسخ الـ Backup مع إخفاء الأسرار تلقائياً، وفلتر ونزّل ملفات اللوج (.log و .csv).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadFirewallLogs("log")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>تنزيل ملف السجل (.log)</span>
          </button>
          <button
            type="button"
            onClick={() => downloadFirewallLogs("csv")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[var(--lapis-600)]" />
            <span>تصدير CSV آمن</span>
          </button>
        </div>
      </div>

      {/* Multi-Vendor Device Switcher Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {firewalls.map((device) => {
          const active = device.id === fw.id;
          const issues = device.rules.filter(
            (r) => r.issueTag && r.issueTag !== "CLEAN"
          ).length;
          return (
            <button
              key={device.id}
              type="button"
              onClick={() => setSelectedFwId(device.id)}
              className={`text-start p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                active
                  ? "bg-[var(--lapis-50)] border-2 border-[var(--lapis-600)] shadow-sm"
                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--lapis-500)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs font-bold px-2.5 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  {device.vendor}
                </span>
                {issues > 0 ? (
                  <SeverityBadge kind="critical" customLabel={`${issues} قواعد خطرة`} />
                ) : (
                  <SeverityBadge kind="secure" customLabel="القواعد سليمة ✓" />
                )}
              </div>
              <div className="font-bold text-base">{device.model}</div>
              <div className="text-xs text-[var(--text-secondary)]">
                فرع {device.site} • <span className="font-mono-tech">{device.firmware}</span>
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">{device.haStatus}</div>
            </button>
          );
        })}
      </div>

      {fw.cveAdvisory && (
        <div className="p-4 rounded-xl bg-[var(--warning-bg)] border border-[var(--warning)]/40 text-xs font-bold flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0" />
          <span>{fw.cveAdvisory}</span>
        </div>
      )}

      {/* 3 Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
        {[
          { id: "rules" as const, label: `فحص وفلترة القواعد (${fw.rules.length})` },
          {
            id: "backups" as const,
            label: `نسخ الإعدادات ومقارنة التغييرات (${fw.configSnapshots.length})`,
          },
          {
            id: "logs" as const,
            label: `عارض وتنزيل اللوجات Syslog (${fw.logs.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? "bg-[var(--lapis-600)] text-white"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: FIREWALL RULES AUDITOR ================= */}
      {tab === "rules" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRuleFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  ruleFilter === "ALL"
                    ? "bg-[var(--lapis-100)] text-[var(--lapis-600)]"
                    : "bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                }`}
              >
                كل القواعد ({fw.rules.length})
              </button>
              <button
                type="button"
                onClick={() => setRuleFilter("ISSUES")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  ruleFilter === "ISSUES"
                    ? "bg-[var(--critical-bg)] text-[var(--critical)]"
                    : "bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                }`}
              >
                القواعد التي بها مخاطر فقط (Any-Any / بدون UTM)
              </button>
            </div>
            <span className="text-xs text-[var(--text-muted)]">{fw.wanStatus}</span>
          </div>

          <div className="sanad-card overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="p-3.5 text-start">ID / الاسم</th>
                  <th className="p-3.5 text-start">المصدر ← الوجهة</th>
                  <th className="p-3.5 text-start">الخدمة / البورت</th>
                  <th className="p-3.5 text-start">فحص IPS/UTM</th>
                  <th className="p-3.5 text-start">التقييم الأمني</th>
                  <th className="p-3.5 text-end">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredRules.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--bg-subtle)]/35">
                    <td className="p-3.5 font-mono-tech">
                      <div className="font-bold">#{r.id} • {r.name}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Hits 24h: {r.hitCount24h.toLocaleString()}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono-tech text-[11px]">
                      <div>
                        {r.srcZone} ({r.srcAddr})
                      </div>
                      <div className="text-[var(--lapis-600)]">
                        → {r.dstZone} ({r.dstAddr})
                      </div>
                    </td>
                    <td className="p-3.5 font-mono-tech font-bold">{r.service}</td>
                    <td className="p-3.5">
                      {r.utmEnabled ? (
                        <span className="text-[var(--secure)] font-bold">مفعّل ✓</span>
                      ) : (
                        <span className="text-[var(--critical)] font-bold">معطّل ✗</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      {r.issueTag === "ANY_ANY" ? (
                        <SeverityBadge kind="critical" customLabel="Any-Any مفتوح!" />
                      ) : r.issueTag === "WAN_TO_LAN_OPEN" ? (
                        <SeverityBadge kind="critical" customLabel="RDP مكشوف من الإنترنت" />
                      ) : r.issueTag === "NO_UTM" ? (
                        <SeverityBadge kind="warning" customLabel="بدون فلترة IPS" />
                      ) : (
                        <SeverityBadge kind="secure" customLabel="قاعدة منضبطة" />
                      )}
                    </td>
                    <td className="p-3.5 text-end">
                      {r.issueTag && r.issueTag !== "CLEAN" ? (
                        <button
                          type="button"
                          onClick={() => {
                            createRemediationApproval("FND-03");
                            router.push(`/t/${tenantSlug}/approvals`);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
                        >
                          عطّل القاعدة ببصمتك
                        </button>
                      ) : (
                        <span className="text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: VAULTED CONFIG BACKUPS & SECRET-REDACTED DIFF ================= */}
      {tab === "backups" && (
        <div className="space-y-4">
          {fw.configSnapshots.map((snap) => (
            <div key={snap.version} className="sanad-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <GitCompare className="w-4 h-4 text-[var(--lapis-600)]" />
                    <span className="font-bold text-sm">{snap.version}</span>
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {snap.capturedAt} • المصدر: {snap.author} • SHA-256:{" "}
                    <span className="font-mono-tech">{snap.sha256}</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--secure)]">
                  <ShieldCheck className="w-4 h-4" />
                  تم حجب كلمات سر VPN/PSK تلقائياً قبل العرض
                </span>
              </div>

              <div
                className="rounded-xl bg-[#0F1534] text-[#E4E7F5] p-4 font-mono-tech text-xs space-y-1 overflow-x-auto"
                dir="ltr"
              >
                {snap.diffLines.map((ln, idx) => (
                  <div
                    key={idx}
                    className={
                      ln.type === "add"
                        ? "bg-[#1A9E6F]/20 text-[#86F5C8] px-2 py-0.5 rounded"
                        : ln.type === "del"
                        ? "bg-[#C81E4A]/25 text-[#FFB494] px-2 py-0.5 rounded"
                        : "text-[#C7CBE2] px-2"
                    }
                  >
                    {ln.type === "add" ? "+ " : ln.type === "del" ? "- " : "  "}
                    {ln.text}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB 3: SYSLOG VIEWER & LOG FILE EXPORT ================= */}
      {tab === "logs" && (
        <div className="space-y-4">
          <div className="sanad-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {["ALL", "critical", "warning", "notice", "info"].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLogLevelFilter(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    logLevelFilter === lvl
                      ? "bg-[var(--lapis-600)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {lvl === "ALL" ? "كل المستويات" : lvl.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="فلتر بعنوان IP أو البورت أو الرسالة…"
                className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs outline-none"
              />
            </div>
          </div>

          <div className="sanad-card overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="p-3.5 text-start">التوقيت (UTC)</th>
                  <th className="p-3.5 text-start">المستوى</th>
                  <th className="p-3.5 text-start">Action</th>
                  <th className="p-3.5 text-start">Source → Destination</th>
                  <th className="p-3.5 text-start">تفاصيل الحدث</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tech">
                {filteredLogs.map((log, idx) => (
                  <tr key={idx} className="hover:bg-[var(--bg-subtle)]/35">
                    <td className="p-3.5 text-[11px] text-[var(--text-muted)]">
                      {log.timestampUtc}
                    </td>
                    <td className="p-3.5 font-sans">
                      <SeverityBadge
                        kind={
                          log.level === "critical"
                            ? "critical"
                            : log.level === "warning"
                            ? "warning"
                            : "info"
                        }
                        customLabel={log.level}
                      />
                    </td>
                    <td className="p-3.5 font-bold">{log.action}</td>
                    <td className="p-3.5 text-[11px]">
                      {log.srcIp} → {log.dstIp}:{log.dstPort}
                    </td>
                    <td className="p-3.5 text-[11px] text-[var(--text-primary)]">
                      {log.msg}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
