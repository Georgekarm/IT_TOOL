"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FolderTree,
  Laptop,
  Plus,
  Search,
  Settings2,
  ShieldAlert,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import {
  SeverityBadge,
  SlideDrawer,
} from "@/components/ui/SanadPrimitives";
import { AdUserItem, useSanad } from "@/lib/sanad-store";

export default function ActiveDirectoryPage() {
  const params = useParams<{ tenant: string }>();
  const tenantSlug = params?.tenant || "nile-trading";
  const router = useRouter();

  const {
    ous,
    adUsers,
    adGroups,
    networkAssets,
    draftCreateOu,
    draftUpdateAdUserSettings,
    draftCreateAdUser,
    draftCreateAdGroup,
    draftToggleGroupMember,
    draftBulkDomainOnboarding,
  } = useSanad();

  const [tab, setTab] = useState<"users" | "groups" | "ous" | "onboarding">("users");
  const [selectedOu, setSelectedOu] = useState<string>("ALL");
  const [userFilter, setUserFilter] = useState<"all" | "stale" | "shadow" | "noexpire">("all");
  const [search, setSearch] = useState("");

  // Full Windows Server User Settings Drawer State
  const [editingUser, setEditingUser] = useState<AdUserItem | null>(null);
  const [creatingUserOpen, setCreatingUserOpen] = useState(false);

  // New User Form State
  const [newSam, setNewSam] = useState("h.mahmoud");
  const [newName, setNewName] = useState("هشام محمود");
  const [newDept, setNewDept] = useState("المشتريات");
  const [newOu, setNewOu] = useState("OU=Workstations,OU=Corp,DC=nile,DC=local");
  const [newWorkstations, setNewWorkstations] = useState("NILE-PC-01");

  // New Group Form State
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [selectedGroupForMember, setSelectedGroupForMember] = useState<string>("Finance-Share-RW");
  const [memberToAdd, setMemberToAdd] = useState<string>("s.nabil");

  // New OU Form State
  const [newOuName, setNewOuName] = useState("");
  const [newOuLabel, setNewOuLabel] = useState("");

  // Bulk Domain Onboarding (ODJ) Studio State
  const unjoinedPcs = networkAssets.filter(
    (a) => !a.domainJoined && a.category === "Workstation"
  );
  const [selectedPcIds, setSelectedPcIds] = useState<string[]>(
    unjoinedPcs.map((p) => p.id)
  );
  const [bulkOu, setBulkOu] = useState("OU=Workstations,OU=Corp,DC=nile,DC=local");
  const [bulkPrefix, setBulkPrefix] = useState("NILE-WS");
  const [pcUserMap, setPcUserMap] = useState<Record<string, string>>({
    "AST-06": "m.shazly",
    "AST-07": "k.adel",
    "AST-08": "s.nabil",
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const flashToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const filteredUsers = adUsers.filter((u) => {
    if (selectedOu !== "ALL" && u.ouDn !== selectedOu) return false;
    if (userFilter === "stale" && u.lastLogonDaysAgo < 60) return false;
    if (userFilter === "shadow" && !u.isShadowAdmin) return false;
    if (userFilter === "noexpire" && !u.passwordNeverExpires) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.samAccountName.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            مساحة العمل / الدليل النشط الكامل (Windows Server Active Directory)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            دليل المستخدمين، المجموعات، والضم الجماعي للأجهزة
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            تحكم في كل إعدادات Windows Server للمستخدمين والمجموعات والـ OUs بتفويض آمن وبدون SQL/LDAP Injection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCreatingUserOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>مستخدم جديد</span>
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="p-3.5 rounded-xl bg-[var(--secure-bg)] border border-[var(--secure)]/30 text-[var(--secure)] text-xs font-bold flex items-center justify-between">
          <span>{toastMsg}</span>
          <button
            type="button"
            onClick={() => router.push(`/t/${tenantSlug}/approvals`)}
            className="underline font-bold cursor-pointer"
          >
            افتح غرفة الموافقات للتوقيع بالبصمة ←
          </button>
        </div>
      )}

      {/* 4 Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
        {[
          { id: "users" as const, label: `المستخدمون (${adUsers.length})`, Icon: Users },
          { id: "groups" as const, label: `المجموعات والعضويات (${adGroups.length})`, Icon: UserCheck },
          { id: "ous" as const, label: `الوحدات التنظيمية OUs (${ous.length})`, Icon: FolderTree },
          {
            id: "onboarding" as const,
            label: `الضم الجماعي لأجهزة الشبكة للدومين (${unjoinedPcs.length})`,
            Icon: Laptop,
          },
        ].map((t) => {
          const Icon = t.Icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === t.id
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

      {/* ================= TAB 1: USERS & FULL WINDOWS SERVER SETTINGS ================= */}
      {tab === "users" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* OU Sidebar Tree (3 cols) */}
          <div className="lg:col-span-3 sanad-card p-4 space-y-2">
            <div className="text-xs font-bold text-[var(--text-muted)] px-2 pb-1">
              الوحدات التنظيمية (OU Scope)
            </div>
            <button
              type="button"
              onClick={() => setSelectedOu("ALL")}
              className={`w-full text-start px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                selectedOu === "ALL"
                  ? "bg-[var(--lapis-50)] text-[var(--lapis-600)]"
                  : "hover:bg-[var(--bg-subtle)]"
              }`}
            >
              كل الوحدات ({adUsers.length})
            </button>
            {ous.map((ou) => (
              <button
                key={ou.dn}
                type="button"
                onClick={() => setSelectedOu(ou.dn)}
                className={`w-full text-start px-3 py-2 rounded-xl text-xs cursor-pointer transition ${
                  selectedOu === ou.dn
                    ? "bg-[var(--lapis-50)] text-[var(--lapis-600)] font-bold"
                    : "hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                <div className="font-mono-tech font-bold">{ou.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {ou.labelAr}
                </div>
              </button>
            ))}
          </div>

          {/* Users Table & Quick Security Filters (9 cols) */}
          <div className="lg:col-span-9 space-y-4">
            <div className="sanad-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all" as const, label: "الكل" },
                  { id: "stale" as const, label: "خامل +60 يوم" },
                  { id: "shadow" as const, label: "Shadow Admin خفي" },
                  { id: "noexpire" as const, label: "الباسورد ما بينتهيش" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setUserFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      userFilter === f.id
                        ? "bg-[var(--lapis-100)] text-[var(--lapis-600)]"
                        : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 start-3" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث بالاسم أو sAMAccountName…"
                  className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs outline-none"
                />
              </div>
            </div>

            <div className="sanad-card overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-[var(--bg-subtle)]/70 text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="text-start p-3.5">المستخدم</th>
                    <th className="text-start p-3.5">الوحدة / الإدارة</th>
                    <th className="text-start p-3.5">الأجهزة وساعات الدخول</th>
                    <th className="text-start p-3.5">الحالة الأمنية</th>
                    <th className="text-end p-3.5">إعدادات Windows Server</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.objectGuid}
                      className="hover:bg-[var(--bg-subtle)]/35 transition"
                    >
                      <td className="p-3.5">
                        <div className="font-bold text-sm text-[var(--text-primary)]">
                          {u.displayName}
                        </div>
                        <div className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                          {u.samAccountName} • {u.email}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono-tech font-bold">{u.ouShort}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {u.department}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-mono-tech text-[11px]">
                          PCs: {u.allowedWorkstationsCsv}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {u.logonHoursPolicy} • RDP: {u.allowRdp ? "مسموح" : "ممنوع"}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          {!u.enabled ? (
                            <SeverityBadge kind="warning" customLabel="معطّل / معزول" />
                          ) : u.lastLogonDaysAgo >= 60 ? (
                            <SeverityBadge
                              kind="critical"
                              customLabel={`خامل ${u.lastLogonDaysAgo} يوم`}
                            />
                          ) : u.isShadowAdmin ? (
                            <SeverityBadge kind="critical" customLabel="Shadow Admin" />
                          ) : (
                            <SeverityBadge kind="secure" customLabel="نشط وسليم" />
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-end">
                        <button
                          type="button"
                          onClick={() => setEditingUser(u)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-strong)] hover:border-[var(--lapis-600)] text-xs font-bold cursor-pointer"
                        >
                          <Settings2 className="w-3.5 h-3.5 text-[var(--lapis-600)]" />
                          <span>كل الإعدادات</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: GROUPS & MEMBERSHIPS ================= */}
      {tab === "groups" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {adGroups.map((g) => (
              <div key={g.name} className="sanad-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech font-bold text-sm text-[var(--text-primary)]">
                        {g.name}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] font-mono-tech">
                        {g.scope} • {g.category}
                      </span>
                      {g.isPrivileged && (
                        <SeverityBadge kind="warning" customLabel="مجموعة حساسة (بصمتان)" />
                      )}
                    </div>
                    <div className="text-xs font-bold text-[var(--text-secondary)] mt-1">
                      {g.displayNameAr}
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{g.description}</p>
                  </div>
                </div>

                {/* Members Chips with 1-Click Remove */}
                <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">
                    الأعضاء ({g.members.length}):
                  </span>
                  {g.members.map((m) => (
                    <span
                      key={m}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-mono-tech"
                    >
                      <span>{m}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const aprId = draftToggleGroupMember(g.name, m, false);
                          flashToast(
                            `تم تجهيز طلب الموافقة (${aprId}) لإزالة ${m} من مجموعة ${g.name}`
                          );
                        }}
                        className="text-[var(--critical)] hover:underline font-sans font-bold cursor-pointer"
                        title="إزالة من المجموعة"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Add Member to Group + Create New Group Panel (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="sanad-card p-5 space-y-4">
              <h3 className="font-bold text-sm">إضافة مستخدم داخل مجموعة</h3>
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">اختر المجموعة</span>
                  <select
                    value={selectedGroupForMember}
                    onChange={(e) => setSelectedGroupForMember(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  >
                    {adGroups.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} ({g.displayNameAr})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">اختر المستخدم</span>
                  <select
                    value={memberToAdd}
                    onChange={(e) => setMemberToAdd(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  >
                    {adUsers.map((u) => (
                      <option key={u.samAccountName} value={u.samAccountName}>
                        {u.displayName} ({u.samAccountName})
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    const id = draftToggleGroupMember(
                      selectedGroupForMember,
                      memberToAdd,
                      true
                    );
                    flashToast(
                      `تم إنشاء طلب الموافقة (${id}) لإضافة ${memberToAdd} إلى ${selectedGroupForMember}`
                    );
                  }}
                  className="w-full py-2.5 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
                >
                  إضافة للمجموعة (تجهيز موافقة البصمة)
                </button>
              </div>
            </div>

            <div className="sanad-card p-5 space-y-4">
              <h3 className="font-bold text-sm">إنشاء مجموعة Active Directory جديدة</h3>
              <div className="space-y-3">
                <input
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="اسم المجموعة التقني (مثال: Legal-Contracts-RO)"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                />
                <input
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="وصف الصلاحية والغرض…"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newGroupName.trim()) return;
                    const id = draftCreateAdGroup({
                      name: newGroupName.trim(),
                      displayNameAr: newGroupDesc || newGroupName,
                      ouDn: "OU=Corp,DC=nile,DC=local",
                      scope: "Global",
                      category: "Security",
                      isPrivileged: false,
                      members: [],
                      description: newGroupDesc || "مجموعة صلاحيات قياسية",
                    });
                    setNewGroupName("");
                    setNewGroupDesc("");
                    flashToast(`تم إنشاء طلب الموافقة (${id}) للمجموعة الجديدة.`);
                  }}
                  className="w-full py-2.5 rounded-xl border border-[var(--border-strong)] hover:border-[var(--lapis-600)] text-xs font-bold cursor-pointer"
                >
                  + إنشاء المجموعة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: ORGANIZATIONAL UNITS (OUs) ================= */}
      {tab === "ous" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 sanad-card divide-y divide-[var(--border-subtle)]">
            {ous.map((ou) => (
              <div
                key={ou.dn}
                className="p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{ou.labelAr}</div>
                  <div className="font-mono-tech text-xs text-[var(--text-muted)] mt-0.5">
                    {ou.dn}
                  </div>
                </div>
                <SeverityBadge
                  kind={ou.delegated ? "secure" : "info"}
                  customLabel={
                    ou.delegated ? "نطاق تفويض سَنَد ✓" : "قراءة فقط (جذر الدومين)"
                  }
                />
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 sanad-card p-5 space-y-4">
            <h3 className="font-bold text-sm">إنشاء وحدة تنظيمية (OU) تحت OU=Corp</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              يتم تطهير الاسم تلقائياً بمعيار RFC 4514 وتفعيل الحماية من الحذف العشوائي.
            </p>
            <input
              value={newOuName}
              onChange={(e) => setNewOuName(e.target.value)}
              placeholder="اسم الـ OU بالإنجليزية (مثال: HR-Department)"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
            />
            <input
              value={newOuLabel}
              onChange={(e) => setNewOuLabel(e.target.value)}
              placeholder="الوصف بالعربية (مثال: الموارد البشرية)"
              className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
            />
            <button
              type="button"
              onClick={() => {
                if (!newOuName.trim()) return;
                const id = draftCreateOu(
                  newOuName,
                  "OU=Corp,DC=nile,DC=local",
                  newOuLabel || newOuName
                );
                setNewOuName("");
                setNewOuLabel("");
                flashToast(`تم تجهيز طلب الموافقة (${id}) لإنشاء الوحدة التنظيمية.`);
              }}
              className="w-full py-2.5 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء OU وتوجيه للموافقات</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 4: BULK DOMAIN ONBOARDING STUDIO (AD.Onboarding.BulkProvision) ================= */}
      {tab === "onboarding" && (
        <div className="sanad-card-elevated p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div className="space-y-1 max-w-2xl">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--copper-100)] text-[var(--copper-600)]">
                أتمتة تأسيس الشركات والفروع • AD.Onboarding.BulkProvision
              </span>
              <h2 className="font-display text-2xl font-bold pt-1">
                الضم الجماعي لأجهزة الشبكة للدومين وتخصيص موظف لكل جهاز
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                اكتشف رادار الشبكة الأجهزة التالية المتصلة على نفس الـ Subnet والواخدة IPs من الـ DHCP ولكنها غير منضمة للدومين بعد. حدد الوحدة التنظيمية وبادئة الأسماء واربط كل جهاز بموظفه ليقوم سَنَد بتوليد حزم Offline Domain Join مشفرة وتقييد <span className="font-mono-tech">userWorkstations</span> دفعة واحدة!
              </p>
            </div>
          </div>

          {unjoinedPcs.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-[var(--secure-bg)] text-[var(--secure)] font-bold text-sm">
              تم ضم جميع أجهزة العمل المكتشفة على الشبكة للدومين وتخصيص مستخدميها بنجاح ✓
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">الوحدة التنظيمية المستهدفة للأجهزة (Target OU)</span>
                  <select
                    value={bulkOu}
                    onChange={(e) => setBulkOu(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  >
                    {ous
                      .filter((o) => o.delegated)
                      .map((o) => (
                        <option key={o.dn} value={o.dn}>
                          {o.dn} ({o.labelAr})
                        </option>
                      ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">نمط تسمية الأجهزة القياسي (Naming Prefix)</span>
                  <input
                    value={bulkPrefix}
                    onChange={(e) => setBulkPrefix(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                    <tr>
                      <th className="p-3 text-start">تحديد</th>
                      <th className="p-3 text-start">الجهاز المكتشف على الشبكة</th>
                      <th className="p-3 text-start">IP / MAC / منفذ السويتش</th>
                      <th className="p-3 text-start">الاسم الجديد في الدومين</th>
                      <th className="p-3 text-start">تخصيص لمستخدم (يربط userWorkstations)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {unjoinedPcs.map((pc, idx) => {
                      const checked = selectedPcIds.includes(pc.id);
                      const targetName = `${bulkPrefix}-${String(idx + 1).padStart(2, "0")}`;
                      return (
                        <tr key={pc.id}>
                          <td className="p-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSelectedPcIds((prev) =>
                                  e.target.checked
                                    ? [...prev, pc.id]
                                    : prev.filter((id) => id !== pc.id)
                                )
                              }
                              className="w-4 h-4 accent-[var(--lapis-600)]"
                            />
                          </td>
                          <td className="p-3">
                            <div className="font-mono-tech font-bold">{pc.hostname}</div>
                            <div className="text-[11px] text-[var(--text-muted)]">
                              {pc.vendor} • {pc.site}
                            </div>
                          </td>
                          <td className="p-3 font-mono-tech text-[11px]">
                            <div>{pc.ip}</div>
                            <div className="text-[var(--text-muted)]">
                              {pc.mac} ({pc.switchPort})
                            </div>
                          </td>
                          <td className="p-3 font-mono-tech font-bold text-[var(--lapis-600)]">
                            {targetName}.nile.local
                          </td>
                          <td className="p-3">
                            <select
                              value={pcUserMap[pc.id] || "k.adel"}
                              onChange={(e) =>
                                setPcUserMap((prev) => ({
                                  ...prev,
                                  [pc.id]: e.target.value,
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                            >
                              {adUsers
                                .filter((u) => u.enabled)
                                .map((u) => (
                                  <option key={u.samAccountName} value={u.samAccountName}>
                                    {u.displayName} ({u.samAccountName})
                                  </option>
                                ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={selectedPcIds.length === 0}
                  onClick={() => {
                    const aprId = draftBulkDomainOnboarding(
                      selectedPcIds,
                      bulkOu,
                      bulkPrefix,
                      pcUserMap
                    );
                    flashToast(
                      `تم توليد خطة الضم الجماعي (${aprId}) وتوجيهها لغرفة الموافقات للتوقيع بالبصمتين!`
                    );
                  }}
                  className="px-6 py-3.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] disabled:opacity-40 text-white font-bold text-sm shadow-md cursor-pointer"
                >
                  تجهيز حزم الضم الجماعي للدومين ({selectedPcIds.length} أجهزة) ←
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================= FULL WINDOWS SERVER USER SETTINGS DRAWER ================= */}
      <SlideDrawer
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={
          editingUser
            ? `إعدادات حساب Windows Server: ${editingUser.displayName}`
            : ""
        }
        subtitle={
          editingUser
            ? `${editingUser.samAccountName} • USN ${editingUser.usnChanged} • ${editingUser.ouDn}`
            : ""
        }
        widthClass="max-w-2xl"
      >
        {editingUser && (
          <div className="space-y-6">
            {editingUser.isShadowAdmin && (
              <div className="p-3.5 rounded-xl bg-[var(--critical-bg)] text-[var(--critical)] text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  <span>تحذير: مسار صلاحيات خفي (Shadow Admin Path) مرصود على هذا الحساب!</span>
                </div>
                <div className="font-mono-tech">{editingUser.shadowAdminPath}</div>
              </div>
            )}

            {/* Section 1: General & Organization */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[var(--lapis-600)] uppercase">
                ١. البيانات الوظيفية والوحدة التنظيمية
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">الاسم المعروض (Display Name)</span>
                  <input
                    value={editingUser.displayName}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, displayName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">الإدارة (Department)</span>
                  <input
                    value={editingUser.department}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, department: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">المسمى الوظيفي (Job Title)</span>
                  <input
                    value={editingUser.jobTitle}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, jobTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-bold">البريد الإلكتروني</span>
                  <input
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser({ ...editingUser, email: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  />
                </label>
              </div>
            </div>

            {/* Section 2: Windows Server Account & UAC Security Flags */}
            <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
              <h4 className="text-xs font-bold text-[var(--lapis-600)] uppercase">
                ٢. خصائص أمان الحساب (Windows Server UAC & Kerberos Flags)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[
                  {
                    key: "enabled" as const,
                    label: "الحساب مفعّل (Account Enabled)",
                  },
                  {
                    key: "mustChangePasswordNextLogon" as const,
                    label: "تغيير الباسورد عند الدخول القادم",
                  },
                  {
                    key: "passwordNeverExpires" as const,
                    label: "كلمة المرور لا تنتهي (غير مستحسن أمنياً)",
                  },
                  {
                    key: "smartCardRequired" as const,
                    label: "إلزام بطاقة ذكية / شهادة دخول (Smart Card)",
                  },
                  {
                    key: "accountNotDelegated" as const,
                    label: "منع تفويض Kerberos (Account is sensitive)",
                  },
                  {
                    key: "allowRdp" as const,
                    label: "السماح بالدخول عن بُعد (Remote Desktop RDP)",
                  },
                ].map((flag) => (
                  <label
                    key={flag.key}
                    className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 flex items-center gap-2.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(editingUser[flag.key])}
                      onChange={(e) =>
                        setEditingUser({
                          ...editingUser,
                          [flag.key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[var(--lapis-600)]"
                    />
                    <span className="font-semibold">{flag.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 3: Workstations, Logon Hours & Profile Paths */}
            <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
              <h4 className="text-xs font-bold text-[var(--lapis-600)] uppercase">
                ٣. تقييد الأجهزة، ساعات الدخول، ومسار الملفات
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold">
                    الأجهزة المسموح الدخول منها (userWorkstations CSV)
                  </span>
                  <input
                    value={editingUser.allowedWorkstationsCsv}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        allowedWorkstationsCsv: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold">مواعيد تسجيل الدخول المسموحة (Logon Hours)</span>
                  <select
                    value={editingUser.logonHoursPolicy}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        logonHoursPolicy: e.target.value as
                          | "24/7"
                          | "Sun-Thu 08:00-19:00",
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                  >
                    <option value="Sun-Thu 08:00-19:00">
                      مواعيد العمل (الأحد - الخميس 08:00 ص إلى 07:00 م)
                    </option>
                    <option value="24/7">طوال الأسبوع (24/7)</option>
                  </select>
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold">
                    مجلد المستخدم على سيرفر الملفات (Home Drive {editingUser.homeDrive})
                  </span>
                  <input
                    value={editingUser.homeDirectory}
                    onChange={(e) =>
                      setEditingUser({
                        ...editingUser,
                        homeDirectory: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
                  />
                </label>
              </div>
            </div>

            {/* Save via 3-Lock Passkey Approval OR Immediate Offboard */}
            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const id = draftUpdateAdUserSettings(
                    editingUser.objectGuid,
                    {
                      enabled: false,
                      ouShort: "Quarantine",
                      ouDn: "OU=Quarantine,OU=Corp,DC=nile,DC=local",
                      groups: [],
                    },
                    `إنهاء وصول وعزل حساب ${editingUser.displayName} إلى OU=Quarantine وسحب كل المجموعات`
                  );
                  setEditingUser(null);
                  flashToast(`تم تجهيز بروتوكول عزل المستخدم (${id}) للتوقيع بالبصمة!`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--critical)] text-[var(--critical)] hover:bg-[var(--critical-bg)] text-xs font-bold cursor-pointer"
              >
                <UserMinus className="w-4 h-4" />
                <span>إنهاء الوصول وعزل الحساب (Offboard)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = draftUpdateAdUserSettings(
                    editingUser.objectGuid,
                    editingUser,
                    `تحديث إعدادات Windows Server (PCs=${editingUser.allowedWorkstationsCsv}, Hours=${editingUser.logonHoursPolicy}, RDP=${editingUser.allowRdp}, NoExpire=${editingUser.passwordNeverExpires})`
                  );
                  setEditingUser(null);
                  flashToast(
                    `تم حفظ مسودة الإعدادات وإنشاء طلب موافقة بالبصمة (${id})!`
                  );
                }}
                className="px-6 py-2.5 rounded-xl bg-[var(--lapis-600)] hover:bg-[var(--lapis-700)] text-white text-xs font-bold cursor-pointer"
              >
                حفظ التعديلات وتجهيز موافقة البصمة ←
              </button>
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* ================= CREATE NEW AD USER DRAWER ================= */}
      <SlideDrawer
        open={creatingUserOpen}
        onClose={() => setCreatingUserOpen(false)}
        title="إنشاء حساب مستخدم جديد في Active Directory"
        subtitle="يطبق سياسة أقل الصلاحيات وإلزام تغيير كلمة المرور تلقائياً"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const id = draftCreateAdUser({
              samAccountName: newSam,
              displayName: newName,
              email: `${newSam}@nile-trading.eg`,
              ouDn: newOu,
              ouShort: newOu.split(",")[0].replace("OU=", ""),
              department: newDept,
              jobTitle: "موظف",
              enabled: true,
              isShadowAdmin: false,
              lastLogonDaysAgo: 0,
              passwordAgeDays: 0,
              passwordNeverExpires: false,
              mustChangePasswordNextLogon: true,
              smartCardRequired: false,
              accountNotDelegated: true,
              allowRdp: false,
              allowedWorkstationsCsv: newWorkstations,
              logonHoursPolicy: "Sun-Thu 08:00-19:00",
              profilePath: "",
              homeDrive: "H:",
              homeDirectory: `\\\\SRV-FILE-01\\Homes\\${newSam}`,
              groups: [],
            });
            setCreatingUserOpen(false);
            flashToast(`تم إنشاء طلب الموافقة (${id}) لإضافة المستخدم ${newName}.`);
          }}
          className="space-y-4"
        >
          <label className="block space-y-1">
            <span className="text-xs font-bold">الاسم الكامل</span>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold">اسم الدخول (sAMAccountName)</span>
            <input
              required
              value={newSam}
              onChange={(e) => setNewSam(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold">الإدارة</span>
            <input
              required
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold">الوحدة التنظيمية (OU)</span>
            <select
              value={newOu}
              onChange={(e) => setNewOu(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
            >
              {ous
                .filter((o) => o.delegated)
                .map((o) => (
                  <option key={o.dn} value={o.dn}>
                    {o.dn}
                  </option>
                ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold">تقييد جهاز الموظف المسموح (userWorkstations)</span>
            <input
              value={newWorkstations}
              onChange={(e) => setNewWorkstations(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-mono-tech"
            />
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[var(--lapis-600)] text-white text-xs font-bold cursor-pointer"
          >
            إنشاء الحساب وتجهيز موافقة البصمة ←
          </button>
        </form>
      </SlideDrawer>
    </div>
  );
}
