"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  AlertOctagon,
  Brain,
  CheckCircle2,
  Cpu,
  Fingerprint,
  Flame,
  GitBranch,
  Layers,
  Lock,
  Radio,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  PendingStageBanner,
  SeverityBadge,
} from "@/components/ui/SanadPrimitives";
import {
  DigitalTwinSnapshot,
  runLocalDigitalTwinSimulation,
  ThreatScenarioKind,
  ZeroDaySpec,
} from "@/lib/digital-twin-engine";
import { useSanad } from "@/lib/sanad-store";

const SCENARIO_CARDS: {
  id: ThreatScenarioKind;
  titleAr: string;
  subtitleAr: string;
  badge: string;
}[] = [
  {
    id: "ExternalRansomwareCampaign",
    titleAr: "هجوم فدية خارجي كامل",
    subtitleAr: "LockBit / Akira من الإنترنت ← الفايروول ← الدومين ← الباك أب",
    badge: "MITRE Kill Chain",
  },
  {
    id: "ZeroDayCveInjection",
    titleAr: "حقن ثغرة Zero-Day حية",
    subtitleAr: "اختبر ظهور ثغرة جديدة بره بنسبة EPSS مخصصة قبل ما تضربك",
    badge: "What-If CVE",
  },
  {
    id: "PhishedFinanceWorkstation",
    titleAr: "اختراق جهاز موظف بالتصيّد",
    subtitleAr: "مهاجم دخل جهاز بقسم الحسابات وبيتحرك أفقياً عبر SMB",
    badge: "Lateral Move",
  },
  {
    id: "RogueLanDeviceDrop",
    titleAr: "جهاز غريب على السويتش",
    subtitleAr: "لابتوب غير مصرح على Gi0/14 يشغّل هجوم تسميم LLMNR",
    badge: "LAN Drop",
  },
];

export default function ThreatSimulationStudioPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();

  const { lang, backendLiveStatus, createRemediationApproval } = useSanad();

  const [scenario, setScenario] = useState<ThreatScenarioKind>(
    "ExternalRansomwareCampaign"
  );
  const [appliedFixes, setAppliedFixes] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<
    "killchain" | "rsop" | "firewall5tuple" | "seclm"
  >("killchain");
  const [blockFinanceInheritance, setBlockFinanceInheritance] = useState(true);
  const [backendSynced, setBackendSynced] = useState(false);

  // Interactive Zero-Day CVE Injector Controls
  const [zeroDay, setZeroDay] = useState<ZeroDaySpec>({
    cveId: "CVE-2026-49102",
    targetLayer: "Firewall",
    epssProbability: 0.96,
    cvssBaseScore: 9.8,
    descriptionAr:
      "محاكاة ثغرة تنفيذ كود عن بُعد (Pre-Auth RCE) مكتشفة حديثاً في بوابة VPN / الفايروول قبل نزول الباتش.",
  });

  // Deterministic Local Twin Calculation (instant <2ms recalculation)
  const localTwin = useMemo(
    () =>
      runLocalDigitalTwinSimulation(
        scenario,
        appliedFixes,
        scenario === "ZeroDayCveInjection" ? zeroDay : undefined,
        blockFinanceInheritance
      ),
    [scenario, appliedFixes, zeroDay, blockFinanceInheritance]
  );

  const [twin, setTwin] = useState<DigitalTwinSnapshot>(localTwin);

  useEffect(() => {
    setTwin(localTwin);
  }, [localTwin]);

  // Attempt live sync against our .NET 10 Digital Twin API endpoint whenever Sanad.Api is running!
  useEffect(() => {
    if (!backendLiveStatus.connected) {
      setBackendSynced(false);
      return;
    }

    let cancelled = false;
    const scenarioEnumNum: Record<ThreatScenarioKind, number> = {
      ExternalRansomwareCampaign: 1,
      ZeroDayCveInjection: 2,
      PhishedFinanceWorkstation: 3,
      RogueLanDeviceDrop: 4,
    };

    fetch("/api/backend/api/v1/digital-twin/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        simulationRequest: {
          scenario: scenarioEnumNum[scenario],
          simulatedAppliedFixIds: appliedFixes,
          injectedZeroDay:
            scenario === "ZeroDayCveInjection" ? zeroDay : null,
        },
      }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.simulation) {
          setBackendSynced(true);
          setTwin((prev) => ({
            ...prev,
            domainTakeoverPct:
              data.simulation.domainTakeoverProbabilityPercent ??
              prev.domainTakeoverPct,
            ransomwareLossPct:
              data.simulation.ransomwareTotalLossProbabilityPercent ??
              prev.ransomwareLossPct,
            fastestTtcMinutes:
              data.simulation.fastestTimeToCompromiseMinutes ??
              prev.fastestTtcMinutes,
            feedMode: data.simulation.threatFeedMode ?? prev.feedMode,
            aiExecutiveHeadlineAr:
              data.aiOrchestration?.executivePredictionHeadlineAr ??
              prev.aiExecutiveHeadlineAr,
            aiAttackerNarrativeAr:
              data.aiOrchestration?.attackerPerspectiveSummaryAr ??
              prev.aiAttackerNarrativeAr,
            aiDefenderStrategyAr:
              data.aiOrchestration?.defenderStrategySummaryAr ??
              prev.aiDefenderStrategyAr,
            sanadSecLmInputJson:
              data.aiOrchestration?.structuredModelInputJson ??
              prev.sanadSecLmInputJson,
            engineSource: "dotnet-live",
          }));
        }
      })
      .catch(() => {
        if (!cancelled) setBackendSynced(false);
      });

    return () => {
      cancelled = true;
    };
  }, [backendLiveStatus.connected, scenario, appliedFixes, zeroDay]);

  const toggleWhatIfFix = (fixId: string) => {
    setAppliedFixes((prev) =>
      prev.includes(fixId) ? prev.filter((x) => x !== fixId) : [...prev, fixId]
    );
  };

  const applyAllTopChokePoints = () => {
    setAppliedFixes([
      "FIX-FW-PERIMETER",
      "FIX-AD-STALE-USER",
      "FIX-AD-SHADOW-ADMIN",
      "FIX-BACKUP-ISOLATION",
      "FIX-ROGUE-LLMNR",
      "FIX-SMB-SIGNING",
      "FIX-GPO-DRIFT",
    ]);
  };

  const dispatchPlaybookToApprovals = () => {
    const targetFindings = twin.chokePoints
      .filter((c) => c.linkedFindingId)
      .slice(0, 3);
    for (const cp of targetFindings) {
      if (cp.linkedFindingId) {
        createRemediationApproval(cp.linkedFindingId);
      }
    }
    router.push(`/t/${tenantSlug}/approvals`);
  };

  const nodeMap = useMemo(
    () => new Map(twin.nodes.map((n) => [n.id, n])),
    [twin.nodes]
  );

  return (
    <div className="space-y-6">
      {/* Header & Live Engine Telemetry */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            مساحة العمل / مختبر التوأم الرقمي والمحركات العميقة (Cyber Digital Twin + Solvers)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            مختبر محاكاة الهجمات والتنبؤ (AI-Driven Threat Lab)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            حاكي هجمات الفدية وثغرات Zero-Day على نسخة رقمية مطابقة لشبكتك (بدون لمس السيرفرات)، واكتشف نقاط الاختناق المثلى قبل التنفيذ بالبصمة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono-tech font-bold"
            style={{
              backgroundColor: backendSynced
                ? "var(--secure-bg)"
                : "var(--lapis-50)",
              borderColor: backendSynced
                ? "rgba(26,158,111,0.4)"
                : "var(--lapis-100)",
              color: backendSynced ? "var(--secure)" : "var(--lapis-600)",
            }}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>
              {backendSynced
                ? "LIVE .NET 10 DIGITAL TWIN API"
                : "DETERMINISTIC TWIN ENGINE (.NET 10 MIRROR)"}
            </span>
          </span>

          {appliedFixes.length > 0 && (
            <button
              type="button"
              onClick={() => setAppliedFixes([])}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة ضبط المحاكاة ({appliedFixes.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* ================= STAGE 1: LIVE THREAT SCENARIO SELECTOR ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {SCENARIO_CARDS.map((card) => {
          const active = scenario === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setScenario(card.id)}
              className={`text-start p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                active
                  ? "bg-[var(--lapis-600)] text-white border-[var(--lapis-600)] shadow-md"
                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--lapis-500)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--lapis-600)]"
                  }`}
                >
                  {card.badge}
                </span>
                <Zap
                  className={`w-4 h-4 ${
                    active ? "text-[#FFB494]" : "text-[var(--text-muted)]"
                  }`}
                />
              </div>
              <div className="font-bold text-sm">{card.titleAr}</div>
              <p
                className={`text-[11px] leading-relaxed ${
                  active ? "text-white/85" : "text-[var(--text-secondary)]"
                }`}
              >
                {card.subtitleAr}
              </p>
            </button>
          );
        })}
      </div>

      {/* Zero-Day What-If Injection Panel (Only when ZeroDayCveInjection selected) */}
      {scenario === "ZeroDayCveInjection" && (
        <div className="sanad-card-elevated p-5 border-2 border-[var(--copper-500)]/60 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <label className="md:col-span-3 space-y-1">
            <span className="text-xs font-bold">رقم الثغرة المحقونة (CVE ID)</span>
            <input
              value={zeroDay.cveId}
              onChange={(e) => setZeroDay({ ...zeroDay, cveId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech font-bold"
            />
          </label>
          <label className="md:col-span-3 space-y-1">
            <span className="text-xs font-bold">الطبقة المستهدفة في الشبكة</span>
            <select
              value={zeroDay.targetLayer}
              onChange={(e) =>
                setZeroDay({
                  ...zeroDay,
                  targetLayer: e.target.value as ZeroDaySpec["targetLayer"],
                })
              }
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-bold"
            >
              <option value="Firewall">جدار الشبكة (FortiOS / Sophos / ASA)</option>
              <option value="WindowsServer">سيرفرات Windows Server (RDP / DNS)</option>
              <option value="SmbFileShare">سيرفر مشاركات الملفات (SMB)</option>
            </select>
          </label>
          <label className="md:col-span-4 space-y-1">
            <span className="text-xs font-bold flex justify-between">
              <span>احتمالية الاستغلال (FIRST EPSS Score)</span>
              <span className="font-mono-tech text-[var(--critical)]">
                {Math.round(zeroDay.epssProbability * 100)}%
              </span>
            </span>
            <input
              type="range"
              min={20}
              max={99}
              value={Math.round(zeroDay.epssProbability * 100)}
              onChange={(e) =>
                setZeroDay({
                  ...zeroDay,
                  epssProbability: Number(e.target.value) / 100,
                })
              }
              className="w-full accent-[var(--critical)] cursor-pointer"
            />
          </label>
          <div className="md:col-span-2 text-center p-2 rounded-xl bg-[var(--critical-bg)] text-[var(--critical)] font-mono-tech text-xs font-bold">
            CVSS {zeroDay.cvssBaseScore.toFixed(1)} • KEV
          </div>
        </div>
      )}

      {/* ================= STAGE 2: LIVE BREACH PROBABILITY KPIs + NVD/CISA/EPSS FEED ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sanad-card p-5 space-y-1 border-t-4 border-t-[var(--critical)]">
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            احتمالية تدمير الباك أب والفدية (Monte-Carlo)
          </div>
          <div
            className="font-display text-3xl font-bold tabular-nums"
            style={{
              color:
                twin.ransomwareLossPct >= 40
                  ? "var(--critical)"
                  : twin.ransomwareLossPct > 0
                  ? "var(--warning)"
                  : "var(--secure)",
            }}
          >
            {twin.ransomwareLossPct}%
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            محسوبة بـ 1,800 تجربة محاكاة احتمالية مترابطة
          </div>
        </div>

        <div className="sanad-card p-5 space-y-1 border-t-4 border-t-[var(--high)]">
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            احتمالية السيطرة الكاملة على الدومين (DC)
          </div>
          <div
            className="font-display text-3xl font-bold tabular-nums"
            style={{
              color:
                twin.domainTakeoverPct >= 40
                  ? "var(--high)"
                  : twin.domainTakeoverPct > 0
                  ? "var(--warning)"
                  : "var(--secure)",
            }}
          >
            {twin.domainTakeoverPct}%
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            مسارات Dijkstra الأرجح إلى NTDS.dit
          </div>
        </div>

        <div className="sanad-card p-5 space-y-1 border-t-4 border-t-[var(--lapis-600)]">
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            أسرع زمن متوقع للاختراق (TTC)
          </div>
          <div className="font-display text-3xl font-bold tabular-nums text-[var(--lapis-600)]">
            {twin.fastestTtcMinutes > 0
              ? `${twin.fastestTtcMinutes} دقيقة`
              : "مغلق 0% ✓"}
          </div>
          <div className="text-[11px] text-[var(--text-muted)]">
            {twin.activeEdgesCount} رابط هجوم نشط في الجراف حالياً
          </div>
        </div>

        <div className="sanad-card p-5 space-y-1 border-t-4 border-t-[var(--copper-500)]">
          <div className="text-xs font-bold text-[var(--text-secondary)]">
            ثغرات NVD / CISA KEV / EPSS المطابقة
          </div>
          <div className="font-display text-3xl font-bold tabular-nums text-[var(--copper-500)]">
            {twin.matchedCves.length} CVEs
          </div>
          <div className="text-[11px] text-[var(--text-muted)] truncate">
            أعلى EPSS: {Math.round((twin.matchedCves[0]?.epssProbability ?? 0) * 100)}% ({twin.matchedCves[0]?.cveId})
          </div>
        </div>
      </div>

      {/* ================= STAGE 3: INTERACTIVE DIGITAL TWIN ATTACK-GRAPH + MINIMUM-CUT CHOKE POINTS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Directed Weighted Attack Graph SVG Canvas (7 cols) */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0D1330] text-white border border-[#2B3778] p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <div className="text-xs font-bold text-[#FFB494] flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5" />
                <span>التوأم الرقمي للشبكة (Directed Attack-Graph Digital Twin)</span>
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                {twin.scenarioHeadlineAr}
              </div>
            </div>

            <button
              type="button"
              onClick={
                appliedFixes.length > 0
                  ? () => setAppliedFixes([])
                  : applyAllTopChokePoints
              }
              className="px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              {appliedFixes.length > 0
                ? "إرجاع الوضع قبل العلاج"
                : "محاكاة إغلاق كل نقاط الاختناق ⚡"}
            </button>
          </div>

          {/* Interactive SVG Directed Attack Graph */}
          <div className="rounded-2xl bg-[#080C22] border border-white/10 p-3 overflow-x-auto">
            <svg viewBox="0 0 880 375" className="w-full min-w-[660px] h-auto select-none">
              <defs>
                <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,1 L7,4 L0,7 Z" fill="#FF4D79" />
                </marker>
                <marker id="arrowMuted" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#5D6B9E" />
                </marker>
                <marker id="arrowGreen" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <path d="M0,1 L6,3.5 L0,6 Z" fill="#36D399" />
                </marker>
              </defs>

              {/* Edges */}
              {twin.edges.map((edge) => {
                const s = nodeMap.get(edge.source);
                const t = nodeMap.get(edge.target);
                if (!s || !t) return null;

                const midX = (s.x + t.x) / 2;
                const midY = (s.y + t.y) / 2;

                const stroke = edge.mitigated
                  ? "#1A9E6F"
                  : edge.onMostLikelyPath
                  ? "#FF4D79"
                  : "#4C5C96";

                return (
                  <g
                    key={edge.id}
                    onClick={() => toggleWhatIfFix(edge.fixId)}
                    className="cursor-pointer"
                  >
                    <line
                      x1={s.x + 48}
                      y1={s.y}
                      x2={t.x - 52}
                      y2={t.y}
                      stroke={stroke}
                      strokeWidth={edge.onMostLikelyPath ? 3.2 : 1.7}
                      strokeDasharray={edge.mitigated ? "4 5" : edge.onMostLikelyPath ? "8 5" : undefined}
                      opacity={edge.mitigated ? 0.45 : 0.95}
                      markerEnd={
                        edge.mitigated
                          ? "url(#arrowGreen)"
                          : edge.onMostLikelyPath
                          ? "url(#arrowRed)"
                          : "url(#arrowMuted)"
                      }
                      className={edge.onMostLikelyPath && !edge.mitigated ? "animate-packet-flow" : undefined}
                    />
                    <rect
                      x={midX - 28}
                      y={midY - 10}
                      width="56"
                      height="18"
                      rx="6"
                      fill={edge.mitigated ? "#0F3D33" : edge.onMostLikelyPath ? "#4F1028" : "#151D45"}
                      stroke={stroke}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY + 3}
                      textAnchor="middle"
                      fill={edge.mitigated ? "#86F5C8" : "#FFFFFF"}
                      fontSize="8.5"
                      fontWeight="700"
                    >
                      {edge.mitigated ? "✓ مقطوع" : `${edge.mitreId} ${(edge.prob * 100).toFixed(0)}%`}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {twin.nodes.map((node) => {
                const border = node.isEntry
                  ? "#FF4D79"
                  : node.isCrown && node.compromised
                  ? "#FF3B6B"
                  : node.isCrown
                  ? "#36D399"
                  : node.compromised
                  ? "#F59E0B"
                  : "#4D61B8";

                const fill = node.isEntry
                  ? "#4A0E25"
                  : node.isCrown && !node.compromised
                  ? "#0F3B33"
                  : node.compromised
                  ? "#2B1840"
                  : "#141D4A";

                return (
                  <g key={node.id}>
                    {node.compromised && node.isCrown && (
                      <rect
                        x={node.x - 62}
                        y={node.y - 31}
                        width="124"
                        height="62"
                        rx="16"
                        fill="none"
                        stroke="#FF3B6B"
                        strokeWidth="2"
                        opacity="0.45"
                        className="animate-rogue-pulse"
                      />
                    )}
                    <rect
                      x={node.x - 56}
                      y={node.y - 25}
                      width="112"
                      height="50"
                      rx="12"
                      fill={fill}
                      stroke={border}
                      strokeWidth="2"
                    />
                    <text
                      x={node.x}
                      y={node.y - 3}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {node.labelAr}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 13}
                      textAnchor="middle"
                      fill="#C7CBE2"
                      fontSize="8.2"
                    >
                      {node.subtitle}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#C7CBE2]">
            <span>
              💡 اضغط على أي رابط هجوم في الرسم أو أي نقطة اختناق بالجانب لمحاكاة قطعه لحظياً (Counterfactual What-If).
            </span>
            <span className="font-mono-tech text-[#86F5C8]">
              Feed: {twin.feedMode}
            </span>
          </div>
        </div>

        {/* Right Column: AI-Driven Neuro-Symbolic Prediction + Minimum-Cut Choke Points (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* AI Neuro-Symbolic Executive Verdict Card */}
          <div className="sanad-card-elevated p-5 space-y-3 border-s-4 border-s-[var(--lapis-600)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lapis-600)]">
                <Brain className="w-4 h-4" />
                <span>تحليل وتنبؤ محرك سَنَد الذكي (Neuro-Symbolic AI)</span>
              </span>
              <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-[var(--lapis-50)] text-[var(--lapis-600)] font-bold">
                Sanad-SecLM Ready
              </span>
            </div>

            <div className="font-bold text-sm text-[var(--text-primary)] leading-snug">
              {twin.aiExecutiveHeadlineAr}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong>عقل المدافع:</strong> {twin.aiDefenderStrategyAr}
            </p>
          </div>

          {/* Minimum-Cut Choke Points Interactive What-If Panel */}
          <div className="sanad-card p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm flex items-center gap-1.5">
                <GitBranch className="w-4 h-4 text-[var(--copper-500)]" />
                <span>نقاط الاختناق الذهبية (Minimum-Cut Choke Points)</span>
              </h2>
              <span className="text-[11px] text-[var(--text-muted)]">
                اضغط لتجربة القطع
              </span>
            </div>

            {twin.chokePoints.length === 0 ? (
              <div className="p-4 rounded-xl bg-[var(--secure-bg)] text-[var(--secure)] text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>ممتاز! جميع مسارات الهجوم الحرجة قُطعت داخل التوأم الرقمي (احتمالية الاختراق 0% ✓).</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {twin.chokePoints.slice(0, 4).map((cp) => {
                  const simulated = appliedFixes.includes(cp.fixId);
                  return (
                    <div
                      key={cp.fixId}
                      className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-md bg-[var(--lapis-600)] text-white font-mono-tech text-[11px] font-bold flex items-center justify-center">
                              {cp.rank}
                            </span>
                            <span className="font-bold text-xs">{cp.titleAr}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] font-mono-tech">
                            {cp.actionCode} • يقطع {cp.brokenEdgesCount} روابط
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-lg bg-[var(--secure-bg)] text-[var(--secure)] font-mono-tech text-[11px] font-bold shrink-0">
                          −{cp.deltaPct}% خطر
                        </span>
                      </div>

                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {cp.blastRadiusNoteAr}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] font-mono-tech text-[var(--text-muted)]">
                          {cp.beforePct}% → {cp.afterPct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleWhatIfFix(cp.fixId)}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                            simulated
                              ? "bg-[var(--secure)] text-white"
                              : "bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--lapis-600)]"
                          }`}
                        >
                          {simulated ? "مُطبّق في المحاكاة ✓" : "جرّب قطعه (What-If)"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* End-to-End AI-Driven Execution Button -> Sends Verified Playbook to 3-Lock Passkey Approvals! */}
            <button
              type="button"
              onClick={dispatchPlaybookToApprovals}
              className="w-full py-3 px-4 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 text-[#FFB494]" />
              <span>تحويل خطة الاختناق لأوامر تنفيذ موقّعة بالأقفال الثلاثة ←</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================= STAGE 4: DEEP PROTOCOL SOLVERS & SANAD-SECLM TABS ================= */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
          {[
            {
              id: "killchain" as const,
              label: `مسارات الهجوم وتغذية CVEs (${twin.matchedCves.length})`,
              Icon: ShieldAlert,
            },
            {
              id: "rsop" as const,
              label: `محلل محصلة وتعارضات GPO (RSOP Solver • ${twin.gpoCollisions.length})`,
              Icon: Layers,
            },
            {
              id: "firewall5tuple" as const,
              label: `محلل الجبر الخماسي للفايروول (Shadowing & Conflicts • ${twin.firewallAnomalies.length})`,
              Icon: Flame,
            },
            {
              id: "seclm" as const,
              label: "جسر تدريب وتشغيل Sanad-SecLM (Colab Pro)",
              Icon: Sparkles,
            },
          ].map((t) => {
            const Icon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[var(--lapis-600)] text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Attack Paths & Live NVD/CISA KEV/EPSS Advisories */}
        {activeTab === "killchain" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 sanad-card p-5 space-y-3">
              <h3 className="font-bold text-sm">أخطر مسارات الهجوم المحسوبة بـ Dijkstra</h3>
              {twin.topPaths.length === 0 ? (
                <div className="p-4 rounded-xl bg-[var(--secure-bg)] text-[var(--secure)] text-xs font-bold">
                  لا يوجد أي مسار اختراق مفتوح يصل للأهداف الحيوية ✓
                </div>
              ) : (
                twin.topPaths.map((p) => (
                  <div
                    key={p.targetId}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-xs sm:text-sm">
                        {p.targetNameAr}
                      </span>
                      <span className="font-mono-tech text-xs font-bold text-[var(--critical)]">
                        P = {p.pathProbPct}% • {p.ttcMinutes} دقيقة
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.mitreChain.map((m) => (
                        <span
                          key={m}
                          className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--critical-bg)] text-[var(--critical)]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {p.narrativeAr}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-6 sanad-card p-5 space-y-3">
              <h3 className="font-bold text-sm">
                تغذية الثغرات المثرية (NVD CVSS + CISA KEV + FIRST EPSS)
              </h3>
              <div className="space-y-2.5">
                {twin.matchedCves.map((cve) => (
                  <div
                    key={cve.cveId}
                    className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech font-bold text-xs text-[var(--lapis-600)]">
                          {cve.cveId}
                        </span>
                        {cve.isCisaKev && (
                          <SeverityBadge kind="critical" customLabel="CISA KEV مستغلة فعلياً" />
                        )}
                      </div>
                      <span className="font-mono-tech text-xs font-bold text-[var(--copper-600)]">
                        EPSS {(cve.epssProbability * 100).toFixed(1)}% • CVSS {cve.cvssBaseScore}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-primary)]">{cve.summaryAr}</div>
                    <div className="text-[11px] font-mono-tech text-[var(--text-muted)]">
                      {cve.productBranch} → Patched: {cve.fixedVersionLabel}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Effective GPO RSOP & Collision Solver */}
        {activeTab === "rsop" && (
          <div className="sanad-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-base">
                  محلل المحصلة النهائية للسياسات (Effective GPO RSOP • OU=Finance)
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  يحسب ترتيب التوريث الفعلي في Windows (`LSDOU`) مع `Enforced` و `Block Inheritance` ويكشف التعارضات التي تُضعف الأمان.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={blockFinanceInheritance}
                  onChange={(e) => setBlockFinanceInheritance(e.target.checked)}
                  className="accent-[var(--lapis-600)]"
                />
                <span>تفعيل Block Inheritance على OU=Finance</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-4 rounded-xl border border-[var(--critical)]/40 bg-[var(--critical-bg)]/45 space-y-1">
                <div className="font-bold text-[var(--critical)]">الرتبة #1 (الفائزة إجبارياً — Enforced!)</div>
                <div className="font-mono-tech font-bold">Corp-Logon-Security-Policy</div>
                <div className="text-[var(--text-secondary)]">
                  مربوطة بـ DC=nile,DC=local مع Enforced — اخترقت حجب التوريث وفرضت MinimumPasswordLength = 6!
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[var(--lapis-500)]/40 bg-[var(--lapis-50)] space-y-1">
                <div className="font-bold text-[var(--lapis-600)]">الرتبة #2 (مُغلوبة في الباسورد!)</div>
                <div className="font-mono-tech font-bold">SANAD-Block-SMBv1 / Baseline</div>
                <div className="text-[var(--text-secondary)]">
                  مطبّقة على OU=Finance (SMBv1=0 نافذ ✓، لكن طول الباسورد 12 أُلغي بالسياسة المفروضة فوقها!).
                </div>
              </div>
              <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 space-y-1">
                <div className="font-bold text-[var(--text-muted)]">
                  {blockFinanceInheritance ? "محجوبة (Skipped)" : "الرتبة #3 (موروثة)"}
                </div>
                <div className="font-mono-tech font-bold">Legacy-Corp-Parent-Policy</div>
                <div className="text-[var(--text-secondary)]">
                  {blockFinanceInheritance
                    ? "تم تخطيها تلقائياً بسبب تفعيل Block Inheritance على OU=Finance."
                    : "موروثة من OU=Corp لأن Block Inheritance معطّل."}
                </div>
              </div>
            </div>

            {twin.gpoCollisions.map((col) => (
              <div
                key={col.settingKey}
                className="p-4 rounded-xl border border-[var(--critical)]/40 bg-[var(--critical-bg)]/30 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm">{col.settingNameAr}</span>
                  <SeverityBadge kind="critical" customLabel="Security Hardening Downgraded!" />
                </div>
                <p className="text-xs text-[var(--text-primary)]">{col.explanationAr}</p>
                <div className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                  Winner: {col.winningVal} ({col.winningGpo}) vs Overridden: {col.overriddenVal} ({col.overriddenGpo})
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: 5-Tuple Firewall Shadowing & Correlation Conflict Solver */}
        {activeTab === "firewall5tuple" && (
          <div className="space-y-3">
            {twin.firewallAnomalies.map((an, idx) => (
              <div key={idx} className="sanad-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SeverityBadge
                      kind={an.severity === "Critical" ? "critical" : "high"}
                      customLabel={`${an.kind} (${an.severity})`}
                    />
                    <span className="font-mono-tech text-xs font-bold">
                      Rule #{an.precedingId} ({an.precedingAction}) ∩ Rule #{an.affectedId} ({an.affectedAction})
                    </span>
                  </div>
                  <span className="font-mono-tech text-xs px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)]">
                    {an.overlapSrc} → {an.overlapDst} • {an.overlapPorts}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                  {an.explanationAr}
                </p>
                <div className="text-xs text-[var(--lapis-600)] font-bold">
                  التوصية الرياضية: {an.fixAr}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: Sanad-SecLM Structured Graph Context & Honest Colab Pro Training Status */}
        {activeTab === "seclm" && (
          <div className="space-y-4">
            <PendingStageBanner
              dayRange="Step 2 • تدريب QLoRA على Colab Pro"
              titleAr="طبقة الإدخال المهيكلة (Zero-Secret Attack Graph JSON) جاهزة — ربط موديل Sanad-SecLM المتدرّب في الخطوة الثانية"
              titleEn="Sanitized Graph Context Ready — Fine-Tuned Sanad-SecLM Live Inference Wiring in Step 2"
              detailAr="الـ JSON الموضح بالأسفل هو بالضبط المخرج المعقّم (خالٍ 100% من كلمات المرور والأسرار) الذي يولّده AiDrivenThreatOrchestrator في .NET 10 ليُغذّي به موديل Sanad-SecLM بعد تدريبه على Colab Pro في الخطوة القادمة، لضمان صفر هلوسة وربط كل توصية بكتالوج الأقفال الثلاثة."
              detailEn="Zero-secret graph context emitted by .NET 10 AiDrivenThreatOrchestrator, ready to feed our Colab Pro QLoRA fine-tuned Sanad-SecLM model in Step 2."
              lang={lang}
            />
            <div className="sanad-card p-5 space-y-2">
              <div className="text-xs font-bold text-[var(--text-secondary)]">
                حزمة التغذية القياسية للموديل (sanad.seclm.threat_twin.v1):
              </div>
              <pre
                className="rounded-xl bg-[#0D1330] text-[#86F5C8] p-4 font-mono-tech text-xs overflow-x-auto"
                dir="ltr"
              >
                {twin.sanadSecLmInputJson}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
