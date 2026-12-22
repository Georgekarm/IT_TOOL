"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  FolderTree,
  GitCompare,
  Globe,
  GripVertical,
  HardDrive,
  Lock,
  Monitor,
  Save,
  Search,
  Shield,
  Sliders,
  X,
} from "lucide-react";
import { SanadSelect, SeverityBadge } from "@/components/ui/SanadPrimitives";
import { useSanad } from "@/lib/sanad-store";

type PolicyState = "not_configured" | "enabled" | "disabled";
type PolicyCategoryId = "all" | "system" | "usb" | "desktop" | "browser" | "security";

interface WindowsGpoCatalogItem {
  id: string;
  category: Exclude<PolicyCategoryId, "all">;
  scope: "User Configuration" | "Computer Configuration";
  titleAr: string;
  titleEn: string;
  descAr: string;
  registryPath: string;
  defaultState: PolicyState;
}

const WINDOWS_GPO_CATALOG: WindowsGpoCatalogItem[] = [
  // 1. System & Control Panel Restrictions
  {
    id: "POL-CTRL-PANEL",
    category: "system",
    scope: "User Configuration",
    titleAr: "منع فتح لوحة التحكم وإعدادات ويندوز (Control Panel & Settings)",
    titleEn: "Prohibit access to Control Panel and PC settings",
    descAr: "يمنع الموظف من العبث بإعدادات النظام أو إلغاء تثبيت البرامج.",
    registryPath: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer\\NoControlPanel",
    defaultState: "enabled",
  },
  {
    id: "POL-CMD",
    category: "system",
    scope: "User Configuration",
    titleAr: "تعطيل موجه الأوامر (CMD) ومنع تشغيل السكربتات",
    titleEn: "Prevent access to the command prompt",
    descAr: "يغلق شاشة Command Prompt (cmd.exe) للمستخدمين العاديين لمنع تنفيذ أوامر غير مصرح بها.",
    registryPath: "HKCU\\Software\\Policies\\Microsoft\\Windows\\System\\DisableCMD",
    defaultState: "enabled",
  },
  {
    id: "POL-REGEDIT",
    category: "system",
    scope: "User Configuration",
    titleAr: "منع فتح محرر الريجستري (Registry Editor — regedit)",
    titleEn: "Prevent access to registry editing tools",
    descAr: "يمنع فتح regedit.exe أو تعديل مفاتيح النظام.",
    registryPath: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\DisableRegistryTools",
    defaultState: "enabled",
  },
  {
    id: "POL-TASKMGR",
    category: "system",
    scope: "User Configuration",
    titleAr: "تعطيل مدير المهام (Task Manager — Ctrl+Shift+Esc)",
    titleEn: "Remove Task Manager",
    descAr: "يمنع الموظف من إغلاق برامج الحماية أو مراقبة الموارد يدوياً.",
    registryPath: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\DisableTaskMgr",
    defaultState: "not_configured",
  },
  {
    id: "POL-POWERSHELL",
    category: "system",
    scope: "Computer Configuration",
    titleAr: "منع تشغيل PowerShell لغير مسؤولي النظام",
    titleEn: "Restrict PowerShell Execution (Constrained / Blocked)",
    descAr: "يمنع استخدام powershell.exe من قِبل الموظفين ويسمح به لحسابات الـ IT فقط.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ExecutionPolicy",
    defaultState: "enabled",
  },
  {
    id: "POL-INSTALLER",
    category: "system",
    scope: "Computer Configuration",
    titleAr: "منع تثبيت البرامج والملفات التنفيذية (.msi / .exe)",
    titleEn: "Disable Windows Installer for Non-Managed Apps",
    descAr: "يمنع الموظف من تنزيل وتثبيت برامج عشوائية أو ألعاب على جهاز الشركة.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer\\DisableMSI",
    defaultState: "enabled",
  },

  // 2. USB & Removable Storage
  {
    id: "POL-USB-ALL",
    category: "usb",
    scope: "Computer Configuration",
    titleAr: "حظر فلاشات USB بالكامل (منع القراءة والكتابة)",
    titleEn: "Removable Disks: Deny read and write access",
    descAr: "يقفل جميع منافذ الفلاشات والأقراص الخارجية لمنع تسريب البيانات أو دخول فيروسات.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\RemovableStorageDevices\\{53f5630d}\\Deny_All",
    defaultState: "not_configured",
  },
  {
    id: "POL-USB-WRITE",
    category: "usb",
    scope: "Computer Configuration",
    titleAr: "السماح بقراءة الفلاشات ومنع النسخ عليها (USB Read-Only)",
    titleEn: "Removable Disks: Deny write access",
    descAr: "يسمح بفتح ملفات من الفلاشة لكن يمنع تماماً نسخ ملفات الشركة للخارج.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\RemovableStorageDevices\\{53f5630d}\\Deny_Write",
    defaultState: "enabled",
  },
  {
    id: "POL-CD-DVD",
    category: "usb",
    scope: "Computer Configuration",
    titleAr: "تعطيل الأسطوانات CD/DVD والتشغيل التلقائي AutoPlay",
    titleEn: "Turn off Autoplay & Deny Execute on Removable Media",
    descAr: "يمنع التشغيل التلقائي لأي وسيط خارجي بمجرد توصيله بالجهاز.",
    registryPath: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer\\NoDriveTypeAutoRun",
    defaultState: "enabled",
  },
  {
    id: "POL-BITLOCKER-USB",
    category: "usb",
    scope: "Computer Configuration",
    titleAr: "منع الكتابة على أي فلاشة غير مشفّرة بـ BitLocker",
    titleEn: "Deny write access to removable drives not protected by BitLocker",
    descAr: "يفرض تشفير الفلاشات المعتمدة داخل الشركة فقط.",
    registryPath: "HKLM\\SYSTEM\\CurrentControlSet\\Policies\\Microsoft\\FVE\\RDVDenyWriteAccess",
    defaultState: "not_configured",
  },

  // 3. Desktop & Network Restrictions
  {
    id: "POL-WALLPAPER",
    category: "desktop",
    scope: "User Configuration",
    titleAr: "توحيد خلفية الشركة ومنع الموظف من تغييرها",
    titleEn: "Desktop Wallpaper & Prevent changing desktop background",
    descAr: "يثبّت خلفية رسمية بشعار الشركة على جميع الشاشات.",
    registryPath: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\ActiveDesktop\\NoChangingWallPaper",
    defaultState: "not_configured",
  },
  {
    id: "POL-LOCK-IDLE",
    category: "desktop",
    scope: "Computer Configuration",
    titleAr: "قفل الشاشة تلقائياً بعد 5 دقائق خمول (Auto Screen Lock)",
    titleEn: "Interactive logon: Machine inactivity limit (300 seconds)",
    descAr: "يقفل الجهاز أوتوماتيكياً لو الموظف قام من مكتبه بدون قفل الشاشة.",
    registryPath: "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\InactivityTimeoutSecs",
    defaultState: "enabled",
  },
  {
    id: "POL-NET-PROPS",
    category: "desktop",
    scope: "User Configuration",
    titleAr: "منع تعديل إعدادات الشبكة والـ IP والـ DNS",
    titleEn: "Prohibit access to properties of a LAN connection",
    descAr: "يمنع تغيير IP الجهاز أو الـ Proxy أو إعدادات كارت الشبكة.",
    registryPath: "HKCU\\Software\\Policies\\Microsoft\\Windows\\Network Connections\\NC_LanProperties",
    defaultState: "enabled",
  },
  {
    id: "POL-HIDE-C",
    category: "desktop",
    scope: "User Configuration",
    titleAr: "إخفاء ومنع تصفح قرص النظام (C:\\ Drive)",
    titleEn: "Prevent access to drives from My Computer (C:)",
    descAr: "يسمح للموظف بالعمل على مجلداته ومشاركات الشبكة فقط ويحمي ملفات ويندوز.",
    registryPath: "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer\\NoViewOnDrive",
    defaultState: "not_configured",
  },

  // 4. Browser & Remote Access
  {
    id: "POL-BROWSER-EXT",
    category: "browser",
    scope: "Computer Configuration",
    titleAr: "منع تثبيت إضافات عشوائية في Chrome و Edge",
    titleEn: "Block unauthorized Chrome/Edge browser extensions",
    descAr: "يوقف إضافات المتصفح الخبيثة التي تسرق الجلسات وكلمات المرور.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Google\\Chrome\\ExtensionInstallBlocklist",
    defaultState: "enabled",
  },
  {
    id: "POL-BROWSER-PWD",
    category: "browser",
    scope: "Computer Configuration",
    titleAr: "منع حفظ كلمات المرور داخل المتصفح",
    titleEn: "Disable saving passwords in browser password manager",
    descAr: "يمنع تخزين كلمات سر الأنظمة البنكية والمحاسبية في متصفح الجهاز.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge\\PasswordManagerEnabled",
    defaultState: "not_configured",
  },
  {
    id: "POL-RDP-DENY",
    category: "browser",
    scope: "Computer Configuration",
    titleAr: "تعطيل الدخول عن بُعد (RDP) على أجهزة الموظفين",
    titleEn: "Deny Remote Desktop Services connections on Workstations",
    descAr: "يمنع انتشار المهاجمين أفقياً بين أجهزة الموظفين باستخدام RDP.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\Terminal Services\\fDenyTSConnections",
    defaultState: "enabled",
  },
  {
    id: "POL-STORE-OFF",
    category: "browser",
    scope: "Computer Configuration",
    titleAr: "إغلاق متجر التطبيقات (Microsoft Store)",
    titleEn: "Turn off the Microsoft Store application",
    descAr: "يمنع تنزيل تطبيقات خارجية من المتجر على أجهزة العمل.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\WindowsStore\\RemoveWindowsStore",
    defaultState: "enabled",
  },

  // 5. Security & Domain Hardening
  {
    id: "POL-SMBV1",
    category: "security",
    scope: "Computer Configuration",
    titleAr: "إغلاق بروتوكول SMBv1 لمنع هجمات الفدية",
    titleEn: "Disable SMBv1 Server & Client Protocol",
    descAr: "يمنع ثغرات الانتشار التلقائي للفدية عبر الشبكة المحلية.",
    registryPath: "HKLM\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters\\SMB1",
    defaultState: "enabled",
  },
  {
    id: "POL-SMB-SIGN",
    category: "security",
    scope: "Computer Configuration",
    titleAr: "إلزام التوقيع الرقمي لمشاركات الملفات (SMB Signing)",
    titleEn: "Microsoft network server: Digitally sign communications (Always)",
    descAr: "يوقف هجمات NTLM Relay واعتراض كلمات المرور داخل الشبكة.",
    registryPath: "HKLM\\SYSTEM\\CurrentControlSet\\Services\\LanmanServer\\Parameters\\RequireSecuritySignature",
    defaultState: "enabled",
  },
  {
    id: "POL-LLMNR",
    category: "security",
    scope: "Computer Configuration",
    titleAr: "تعطيل LLMNR / NetBIOS لمنع سرقة الهاشات على الشبكة",
    titleEn: "Turn off multicast name resolution (LLMNR)",
    descAr: "يمنع أدوات التصنت على الشبكة الداخلية من التقاط بيانات الدخول.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows NT\\DNSClient\\EnableMulticast",
    defaultState: "enabled",
  },
  {
    id: "POL-FIREWALL-LOCK",
    category: "security",
    scope: "Computer Configuration",
    titleAr: "إلزام تشغيل Windows Firewall ومنع تعطيله محلياً",
    titleEn: "Windows Defender Firewall: Protect all network connections",
    descAr: "يضمن بقاء جدار الحماية مفعلاً على كل أجهزة الشركة.",
    registryPath: "HKLM\\SOFTWARE\\Policies\\Microsoft\\WindowsFirewall\\DomainProfile\\EnableFirewall",
    defaultState: "enabled",
  },
];

export default function GroupPoliciesPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();

  const {
    ous,
    gpos,
    gpoTemplates,
    advanceGpoTemplateCanary,
    createRemediationApproval,
    draftLinkGpoToOu,
    draftUnlinkGpoFromOu,
  } = useSanad();

  const [tab, setTab] = useState<"editor" | "dragdrop" | "templates" | "diff">("editor");

  // Windows GPO Policy Editor State
  const [selectedOuForPolicies, setSelectedOuForPolicies] = useState<string>(
    "OU=Workstations,OU=Corp,DC=nile,DC=local"
  );
  const [policyCat, setPolicyCat] = useState<PolicyCategoryId>("all");
  const [policySearch, setPolicySearch] = useState("");
  const [policyStates, setPolicyStates] = useState<Record<string, PolicyState>>(() => {
    const map: Record<string, PolicyState> = {};
    WINDOWS_GPO_CATALOG.forEach((p) => (map[p.id] = p.defaultState));
    return map;
  });
  const [dirtyCount, setDirtyCount] = useState(0);

  // Drag & Drop State
  const [draggingGpo, setDraggingGpo] = useState<{ id: string; name: string } | null>(null);
  const [hoverOuDn, setHoverOuDn] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; aprId?: string } | null>(null);

  const showToast = (msg: string, aprId?: string) => {
    setToast({ msg, aprId });
    setTimeout(() => setToast(null), 4500);
  };

  const filteredCatalog = useMemo(() => {
    const q = policySearch.trim().toLowerCase();
    return WINDOWS_GPO_CATALOG.filter((p) => {
      if (policyCat !== "all" && p.category !== policyCat) return false;
      if (!q) return true;
      return (
        p.titleAr.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.descAr.toLowerCase().includes(q) ||
        p.registryPath.toLowerCase().includes(q)
      );
    });
  }, [policyCat, policySearch]);

  const enabledPoliciesCount = Object.values(policyStates).filter((s) => s === "enabled").length;
  const driftedGpo = gpos.find((g) => g.source === "drift") ?? gpos[1];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            سياسات المجموعة (Windows Group Policies)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            تحكم في كل قيود أجهزة الموظفين (USB، لوحة التحكم، CMD، الريجستري، تثبيت البرامج، قفل الشاشة…) وطبّقها على أي OU.
          </p>
        </div>

        {dirtyCount > 0 && (
          <button
            type="button"
            onClick={() => {
              const aprId = draftLinkGpoToOu("GPO-01", selectedOuForPolicies);
              setDirtyCount(0);
              showToast(
                `تم تجهيز تطبيق ${enabledPoliciesCount} سياسة على ${selectedOuForPolicies.split(",")[0]}`,
                aprId
              );
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>حفظ وتطبيق ({dirtyCount} تعديلات) بالبصمة ←</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="p-3.5 rounded-xl bg-[var(--secure-bg)] border border-[var(--secure)]/35 text-[var(--secure)] text-xs font-bold flex items-center justify-between gap-3">
          <span>{toast.msg}</span>
          {toast.aprId && (
            <button
              type="button"
              onClick={() => router.push(`/t/${tenantSlug}/approvals`)}
              className="px-3 py-1 rounded-lg bg-[var(--secure)] text-white text-[11px] font-bold cursor-pointer"
            >
              توقيع بالبصمة ({toast.aprId}) ←
            </button>
          )}
        </div>
      )}

      {/* Clean Segmented Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xs">
        {[
          { id: "editor" as const, label: `محرر سياسات ويندوز (${WINDOWS_GPO_CATALOG.length} سياسة)` },
          { id: "dragdrop" as const, label: "ربط الـ GPOs بالـ OUs (سحب وإفلات)" },
          { id: "templates" as const, label: `قوالب التحصين (${gpoTemplates.length})` },
          { id: "diff" as const, label: "مقارنة التعديلات (Diff)" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? "bg-[var(--lapis-600)] text-white shadow-xs"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: FULL WINDOWS GPO POLICY EDITOR (LIKE GPEDIT.MSC!) ================= */}
      {tab === "editor" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Categories Tree Sidebar (3 cols) */}
          <aside className="lg:col-span-3 sanad-card p-4 space-y-4">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[var(--text-muted)]">
                تُطبَّق هذه السياسات على:
              </div>
              <SanadSelect
                compact
                value={selectedOuForPolicies}
                onChange={setSelectedOuForPolicies}
                options={ous.map((o) => ({
                  value: o.dn,
                  label: o.labelAr,
                  sublabel: o.name,
                }))}
              />
            </div>

            <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
              <div className="px-2 pb-1 text-[11px] font-bold text-[var(--text-muted)]">
                أقسام سياسات Windows (ADMX)
              </div>
              {[
                { id: "all" as const, label: "كل السياسات", count: WINDOWS_GPO_CATALOG.length, Icon: Sliders },
                { id: "system" as const, label: "النظام و Control Panel و CMD", count: 6, Icon: Lock },
                { id: "usb" as const, label: "فلاشات USB والتخزين", count: 4, Icon: HardDrive },
                { id: "desktop" as const, label: "سطح المكتب والشبكة", count: 4, Icon: Monitor },
                { id: "browser" as const, label: "المتصفح و RDP والمتجر", count: 4, Icon: Globe },
                { id: "security" as const, label: "أمان الدومين والفدية", count: 4, Icon: Shield },
              ].map((cat) => {
                const Icon = cat.Icon;
                const active = policyCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPolicyCat(cat.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-[var(--lapis-600)] text-white"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{cat.label}</span>
                    </span>
                    <span
                      className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded ${
                        active ? "bg-white/20" : "bg-[var(--bg-subtle)]"
                      }`}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-3 rounded-xl bg-[var(--lapis-50)] text-xs space-y-1">
              <div className="font-bold text-[var(--lapis-600)]">
                مفعّل حالياً: {enabledPoliciesCount} من {WINDOWS_GPO_CATALOG.length}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                عدّل أي سياسة ثم اضغط «حفظ وتطبيق بالبصمة».
              </div>
            </div>
          </aside>

          {/* Searchable Policy Toggle List (9 cols) */}
          <div className="lg:col-span-9 space-y-4">
            <div className="sanad-card p-3.5 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[var(--lapis-600)] absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  value={policySearch}
                  onChange={(e) => setPolicySearch(e.target.value)}
                  placeholder="ابحث داخل السياسات (مثال: USB، Control Panel، CMD، Task Manager، خلفية، برامج)…"
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs sm:text-sm outline-none focus:border-[var(--lapis-600)]"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredCatalog.map((pol) => {
                const state = policyStates[pol.id] ?? "not_configured";
                return (
                  <div
                    key={pol.id}
                    className={`sanad-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition ${
                      state === "enabled"
                        ? "border-s-4 border-s-[var(--secure)]"
                        : state === "disabled"
                        ? "border-s-4 border-s-[var(--critical)]"
                        : ""
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[var(--text-primary)]">
                          {pol.titleAr}
                        </span>
                        <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                          {pol.scope}
                        </span>
                      </div>
                      <div className="font-mono-tech text-[11px] text-[var(--lapis-600)]">
                        {pol.titleEn}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {pol.descAr}
                      </p>
                      <div className="font-mono-tech text-[10px] text-[var(--text-muted)] truncate pt-0.5">
                        {pol.registryPath}
                      </div>
                    </div>

                    {/* Authentic 3-State Windows GPO Toggle */}
                    <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] shrink-0 self-start lg:self-center">
                      {(
                        [
                          { id: "not_configured", label: "غير مُعد" },
                          { id: "enabled", label: "مفعّل ✓" },
                          { id: "disabled", label: "معطّل" },
                        ] as const
                      ).map((opt) => {
                        const active = state === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setPolicyStates((prev) => ({ ...prev, [pol.id]: opt.id }));
                              setDirtyCount((c) => c + 1);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                              active
                                ? opt.id === "enabled"
                                  ? "bg-[var(--secure)] text-white shadow-xs"
                                  : opt.id === "disabled"
                                  ? "bg-[var(--critical)] text-white shadow-xs"
                                  : "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: INTERACTIVE DRAG & DROP GPO -> OU STUDIO ================= */}
      {tab === "dragdrop" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 sanad-card p-5 space-y-4">
            <div>
              <h2 className="font-bold text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-[var(--lapis-600)]" />
                <span>السياسات الجاهزة للسحب ({gpos.length})</span>
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                اسحب أي سياسة وأفلتها على إحدى الوحدات التنظيمية في اليسار.
              </p>
            </div>

            <div className="space-y-3">
              {gpos.map((g) => (
                <div
                  key={g.id}
                  draggable
                  onDragStart={() => setDraggingGpo({ id: g.id, name: g.name })}
                  onDragEnd={() => {
                    setDraggingGpo(null);
                    setHoverOuDn(null);
                  }}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 hover:border-[var(--lapis-600)] cursor-grab active:cursor-grabbing flex items-start justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <GripVertical className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="font-mono-tech text-xs sm:text-sm font-bold truncate">
                        {g.name}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {g.settings.length} إعدادات
                      </div>
                    </div>
                  </div>
                  <SeverityBadge
                    kind={g.source === "sanad" ? "secure" : g.source === "drift" ? "drift" : "info"}
                    customLabel={g.source === "sanad" ? "سَنَد" : g.source === "drift" ? "تعديل خارجي" : "قياسي"}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            <div className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-2 px-1">
              <FolderTree className="w-4 h-4 text-[var(--lapis-600)]" />
              <span>الوحدات التنظيمية (OUs) والسياسات المرتبطة</span>
            </div>

            {ous.map((ou) => {
              const linked = gpos.filter((g) =>
                (g.linkedOus ?? [g.linkedOu]).includes(ou.dn)
              );
              const isOver = hoverOuDn === ou.dn;

              return (
                <div
                  key={ou.dn}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setHoverOuDn(ou.dn);
                  }}
                  onDragLeave={() => {
                    if (hoverOuDn === ou.dn) setHoverOuDn(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setHoverOuDn(null);
                    if (!draggingGpo) return;
                    const aprId = draftLinkGpoToOu(draggingGpo.id, ou.dn);
                    showToast(`تم ربط السياسة ${draggingGpo.name} بالوحدة ${ou.labelAr}`, aprId);
                    setDraggingGpo(null);
                  }}
                  className={`sanad-card p-5 space-y-3 transition-all ${
                    isOver
                      ? "border-2 border-dashed border-[var(--lapis-600)] bg-[var(--lapis-50)]/75 animate-drop-pulse"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm">{ou.labelAr}</div>
                      <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">{ou.dn}</div>
                    </div>
                    <span className="text-xs font-bold text-[var(--text-secondary)]">
                      {linked.length} سياسات
                    </span>
                  </div>

                  {linked.length === 0 ? (
                    <div className="p-3 rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
                      اسحب أي سياسة وأفلتها هنا
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {linked.map((g, idx) => (
                        <div
                          key={g.id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--lapis-50)] border border-[var(--lapis-500)]/35 text-xs font-bold text-[var(--lapis-600)]"
                        >
                          <span className="font-mono-tech text-[10px]">#{idx + 1}</span>
                          <span className="font-mono-tech">{g.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const aprId = draftUnlinkGpoFromOu(g.id, ou.dn);
                              showToast(`تم فك ربط ${g.name}`, aprId);
                            }}
                            className="hover:text-[var(--critical)] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: HARDENING TEMPLATES & CANARY ================= */}
      {tab === "templates" && (
        <div className="space-y-4">
          {gpoTemplates.map((tpl) => (
            <div key={tpl.code} className="sanad-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="font-mono-tech font-bold text-xs text-[var(--lapis-600)]">
                  {tpl.code}
                </span>
                <h3 className="font-bold text-sm sm:text-base">{tpl.nameAr}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{tpl.blastRadiusNoteAr}</p>
              </div>
              {tpl.canaryStage !== "rolled_out" ? (
                <button
                  type="button"
                  onClick={() => {
                    const aprId = advanceGpoTemplateCanary(tpl.code);
                    if (aprId) router.push(`/t/${tenantSlug}/approvals`);
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
                >
                  تطبيق متدرّج بالبصمة ←
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--secure-bg)] text-[var(--secure)] text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  مطبّق ✓
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB 4: SIDE-BY-SIDE DRIFT DIFF ================= */}
      {tab === "diff" && driftedGpo && (
        <div className="sanad-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[var(--drift)]" />
              <span className="font-mono-tech font-bold text-sm">{driftedGpo.name}</span>
              <SeverityBadge kind="drift" />
            </div>

            <button
              type="button"
              onClick={() => {
                createRemediationApproval("FND-07");
                router.push(`/t/${tenantSlug}/approvals`);
              }}
              className="px-4 py-2 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
            >
              استرجاع النسخة المعتمدة بالبصمة ←
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--secure)]/35 bg-[var(--secure-bg)]/45 p-4 space-y-2.5">
              <div className="text-xs font-bold text-[var(--secure)]">✓ النسخة المعتمدة</div>
              {driftedGpo.settings.map((s) => (
                <div key={s.settingName} className="p-3 rounded-lg bg-[var(--bg-surface)] font-mono-tech text-xs">
                  <div className="font-bold">{s.settingName}</div>
                  <div className="text-[var(--secure)]">= {s.recommendedValue}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--critical)]/35 bg-[var(--critical-bg)]/45 p-4 space-y-2.5">
              <div className="text-xs font-bold text-[var(--critical)]">✗ التعديل اليدوي الحالي</div>
              {driftedGpo.settings.map((s) => (
                <div key={s.settingName} className="p-3 rounded-lg bg-[var(--bg-surface)] font-mono-tech text-xs">
                  <div className="font-bold">{s.settingName}</div>
                  <div className="text-[var(--critical)]">= {s.currentValue}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
