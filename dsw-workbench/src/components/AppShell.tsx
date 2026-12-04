import React, { useState } from 'react';
import {
  ArrowsLeftRight,
  Bell,
  CaretDown,
  CaretRight,
  CheckSquareOffset,
  ClockCounterClockwise,
  Database,
  FolderOpen,
  GearSix,
  GitBranch,
  Globe,
  HardDrives,
  LockKey,
  MagnifyingGlass,
  ShieldCheck,
  Table,
  TreeStructure,
  UserCircle,
} from '@phosphor-icons/react';
import { DATA_MODELS, SEMANTIC_TREE, TABLE_METADATA } from '../data/hanoimilkData';
import { CrossWorkspaceId, Lang, TableId, UserRole } from '../types';

interface AppShellProps {
  lang: Lang;
  setLang: (l: Lang) => void;
  role: UserRole;
  setRole: (r: UserRole) => void;
  selectedModelId: string;
  setSelectedModelId: (id: string) => void;
  selectedSpaceId: string;
  setSelectedSpaceId: (id: string) => void;
  activeWorkspace: CrossWorkspaceId;
  setActiveWorkspace: (w: CrossWorkspaceId) => void;
  selectedTableId: TableId;
  onSelectTable: (t: TableId) => void;
  pendingApprovalCount: number;
  showStep3Notes: boolean;
  setShowStep3Notes: (v: boolean) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  lang,
  setLang,
  role,
  setRole,
  selectedModelId,
  setSelectedModelId,
  selectedSpaceId,
  setSelectedSpaceId,
  activeWorkspace,
  setActiveWorkspace,
  selectedTableId,
  onSelectTable,
  pendingApprovalCount,
  showStep3Notes,
  setShowStep3Notes,
  children,
}) => {
  const [treeFilter, setTreeFilter] = useState('');
  const [expandedPkgs, setExpandedPkgs] = useState<Record<string, boolean>>({
    pkg_sales: true,
    pkg_product: false,
  });

  const activeModel = DATA_MODELS.find((m) => m.id === selectedModelId) || DATA_MODELS[0];
  const activeSpace = activeModel.spaces.find((s) => s.id === selectedSpaceId) || activeModel.spaces[0];

  const handleModelChange = (newModelId: string) => {
    setSelectedModelId(newModelId);
    const nextModel = DATA_MODELS.find((m) => m.id === newModelId) || DATA_MODELS[0];
    setSelectedSpaceId(nextModel.spaces[0].id);
  };

  const spaceTierBadge = {
    test: 'bg-[#0284C7]/20 text-[#7DD3FC] border-[#0284C7]/50',
    prep: 'bg-[#D97706]/25 text-[#FCD34D] border-[#D97706]/50',
    prod: 'bg-[#059669]/25 text-[#6EE7B7] border-[#059669]/60',
  }[activeSpace.tier];

  const roleLabels: Record<UserRole, { vi: string; en: string; user: string }> = {
    steward: { vi: 'Data Steward (Chuyên viên dữ liệu)', en: 'Data Steward', user: 'lan.nguyen' },
    approver: { vi: 'Approver (Người phê duyệt 4 mắt)', en: 'Approver (Four-Eyes)', user: 'minh.tran' },
    admin: { vi: 'Admin (Quản trị cấu hình)', en: 'Governance Admin', user: 'quang.le' },
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F3F5F7] text-[#0F172A]">
      {/* TOP GLOBAL HEADER — Pierre's Data Model + Data Space + Permanent Current Context */}
      <header className="h-[56px] bg-[#0C1713] border-b border-[#21382F] px-4 flex items-center justify-between gap-3 shrink-0 z-30">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[4px] bg-[#0F5A3C] border border-[#34D399]/40 flex items-center justify-center text-white font-bold text-[13px] tracking-tight">
            HNM
          </div>
          <div className="leading-tight">
            <div className="text-white font-semibold text-[13px] tracking-tight flex items-center gap-2">
              <span>Hanoimilk · Data Steward Workbench</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#13231D] text-[#6EE7B7] border border-[#21382F]">
                ODS v1.0
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {lang === 'vi'
                ? 'Nền tảng Quản trị Dữ liệu Doanh nghiệp (Engage-Meta)'
                : 'Governed Enterprise ODS Workbench (Engage-Meta)'}
            </div>
          </div>
        </div>

        {/* ENVIRONMENT SELECTORS: Data Model + Data Space + Visible Current Context */}
        <div className="flex items-center gap-2 bg-[#13231D] border border-[#21382F] rounded-[5px] px-2.5 py-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {lang === 'vi' ? 'Mô hình:' : 'Data Model:'}
            </span>
            <select
              aria-label="Data Model"
              value={activeModel.id}
              onChange={(e) => handleModelChange(e.target.value)}
              className="bg-[#0C1713] text-white text-[12px] font-medium border border-[#2A463B] rounded-[4px] px-2 py-0.5 focus:outline-none focus:border-[#34D399] cursor-pointer"
            >
              {DATA_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <span className="text-slate-600">/</span>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {lang === 'vi' ? 'Không gian:' : 'Data Space:'}
            </span>
            <select
              aria-label="Data Space"
              value={activeSpace.id}
              onChange={(e) => setSelectedSpaceId(e.target.value)}
              className="bg-[#0C1713] text-white text-[12px] font-medium border border-[#2A463B] rounded-[4px] px-2 py-0.5 focus:outline-none focus:border-[#34D399] cursor-pointer"
            >
              {activeModel.spaces.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className={`ml-1.5 pl-2.5 border-l border-[#21382F] flex items-center gap-1.5`}>
            <HardDrives size={13} className="text-[#34D399]" />
            <span className="text-[11px] text-slate-300">
              {lang === 'vi' ? 'Ngữ cảnh hiện tại:' : 'Current context:'}
            </span>
            <span className={`px-2 py-0.5 rounded-[3px] border text-[11px] font-mono font-semibold ${spaceTierBadge}`}>
              {activeModel.name.split(' ')[0]} / {activeSpace.label.en}
            </span>
          </div>
        </div>

        {/* RIGHT CONTROLS: Step 3 Toggle, Bilingual VI/EN, Role Switcher, Inbox Bell */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowStep3Notes(!showStep3Notes)}
            title="Toggle Step 3 Pierre UAT & CDM/LDM Architecture Notes"
            className={`px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              showStep3Notes
                ? 'bg-[#0F5A3C] text-white border-[#34D399]/60'
                : 'bg-[#13231D] text-slate-300 border-[#21382F] hover:text-white'
            }`}
          >
            <ShieldCheck size={14} weight="fill" />
            <span>{lang === 'vi' ? 'Ghi chú UAT & CDM/LDM' : 'UAT & CDM/LDM Notes'}</span>
          </button>

          {/* Bilingual VI | EN Switcher */}
          <div className="inline-flex rounded-[4px] bg-[#13231D] border border-[#21382F] p-0.5">
            <button
              type="button"
              onClick={() => setLang('vi')}
              className={`px-2 py-0.5 rounded-[3px] text-[11px] font-semibold transition-colors cursor-pointer ${
                lang === 'vi' ? 'bg-[#0F5A3C] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded-[3px] text-[11px] font-semibold transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-[#0F5A3C] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Approvals Notification Bell */}
          <button
            type="button"
            onClick={() => setActiveWorkspace('approvals_inbox')}
            className="relative p-1.5 rounded-[4px] bg-[#13231D] border border-[#21382F] text-slate-200 hover:text-white cursor-pointer"
            title={lang === 'vi' ? 'Hộp thư phê duyệt 4 mắt' : 'Four-Eyes Approvals Inbox'}
          >
            <Bell size={16} />
            {pendingApprovalCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F59E0B] text-[#0C1713] font-mono font-bold text-[10px] flex items-center justify-center">
                {pendingApprovalCount}
              </span>
            )}
          </button>

          {/* Role Profile Switcher (Business User Context) */}
          <div className="flex items-center gap-1.5 bg-[#13231D] border border-[#21382F] rounded-[4px] px-2 py-1">
            <UserCircle size={16} weight="fill" className="text-[#6EE7B7]" />
            <select
              aria-label="Active User Role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="bg-transparent text-white text-[11px] font-semibold focus:outline-none cursor-pointer"
            >
              <option value="steward" className="bg-[#0C1713] text-white">
                {roleLabels.steward.user} · {lang === 'vi' ? 'Data Steward' : 'Data Steward'}
              </option>
              <option value="approver" className="bg-[#0C1713] text-white">
                {roleLabels.approver.user} · {lang === 'vi' ? 'Approver (4-Mắt)' : 'Approver (4-Eyes)'}
              </option>
              <option value="admin" className="bg-[#0C1713] text-white">
                {roleLabels.admin.user} · {lang === 'vi' ? 'Admin' : 'Admin'}
              </option>
            </select>
          </div>
        </div>
      </header>

      {/* BODY: LEFT SEMANTIC TREE RAIL + MAIN CONTEXTUAL WORKSPACE */}
      <div className="flex-1 flex min-h-0">
        <aside className="w-[264px] bg-white border-r border-[#DDE3EA] flex flex-col shrink-0 select-none">
          {/* Semantic Tree Header */}
          <div className="p-3 border-b border-[#DDE3EA]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F5A3C] flex items-center gap-1.5">
                <TreeStructure size={14} weight="bold" />
                {lang === 'vi' ? 'Cây Ngữ Nghĩa (Semantic Tree)' : 'Semantic Tree (Glossary)'}
              </span>
              <Globe size={13} className="text-slate-400" />
            </div>
            <div className="relative">
              <MagnifyingGlass size={13} className="absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                aria-label="Filter root package or table"
                value={treeFilter}
                onChange={(e) => setTreeFilter(e.target.value)}
                placeholder={lang === 'vi' ? 'Tìm gói gốc hoặc bảng...' : 'Filter root package or table...'}
                className="w-full pl-7 pr-2.5 py-1 text-[12px] bg-[#F8FAFC] border border-[#DDE3EA] rounded-[4px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F5A3C]"
              />
            </div>
          </div>

          {/* Semantic Tree → Root Package → Table */}
          <div className="flex-1 overflow-y-auto p-2 space-y-3">
            <div>
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {lang === 'vi' ? 'Gói gốc nghiệp vụ (Root Packages)' : 'Business Root Packages'}
              </div>
              {SEMANTIC_TREE.map((pkg) => {
                const isOpen = expandedPkgs[pkg.packageId] ?? true;
                const matchingTables = pkg.tables.filter((tId) => {
                  const meta = TABLE_METADATA[tId];
                  const q = treeFilter.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    meta.label.vi.toLowerCase().includes(q) ||
                    meta.label.en.toLowerCase().includes(q) ||
                    pkg.label.vi.toLowerCase().includes(q) ||
                    pkg.label.en.toLowerCase().includes(q)
                  );
                });

                return (
                  <div key={pkg.packageId} className="mt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPkgs((prev) => ({ ...prev, [pkg.packageId]: !isOpen }))
                      }
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-[4px] text-[12px] font-semibold text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {isOpen ? <CaretDown size={12} /> : <CaretRight size={12} />}
                        <FolderOpen size={15} weight="duotone" className="text-[#0F5A3C] shrink-0" />
                        <span className="truncate">{pkg.label[lang]}</span>
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-[3px]">
                        {pkg.tables.length}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="ml-4 pl-2 border-l border-[#DDE3EA] mt-0.5 space-y-0.5">
                        {matchingTables.length === 0 ? (
                          <div className="px-2 py-1.5 text-[11px] text-slate-400 italic">
                            {lang === 'vi' ? 'Chưa gắn bảng ODS trong gói này' : 'No governed tables mapped yet'}
                          </div>
                        ) : (
                          matchingTables.map((tId) => {
                            const meta = TABLE_METADATA[tId];
                            const isSelected =
                              activeWorkspace === 'table_context' && selectedTableId === tId;
                            const catDot =
                              meta.category === 'MASTER'
                                ? 'bg-[#10B981]'
                                : meta.category === 'REFERENCE'
                                ? 'bg-[#0284C7]'
                                : 'bg-[#D97706]';

                            return (
                              <button
                                key={tId}
                                type="button"
                                onClick={() => {
                                  onSelectTable(tId);
                                  setActiveWorkspace('table_context');
                                }}
                                className={`w-full flex items-center justify-between px-2 py-1.5 rounded-[4px] text-left text-[12px] transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#ECFDF5] text-[#0F5A3C] font-semibold border-l-2 border-[#0F5A3C]'
                                    : 'text-[#334155] hover:bg-slate-50'
                                }`}
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <Table size={14} className="shrink-0 opacity-80" />
                                  <span className="truncate">{meta.label[lang]}</span>
                                </span>
                                <span className="flex items-center gap-1 shrink-0">
                                  {meta.ownership === 'SOURCE_OWNED' && (
                                    <span title="Read-Only Source Owned" className="inline-flex">
                                      <LockKey
                                        size={12}
                                        weight="bold"
                                        className="text-[#D97706]"
                                      />
                                    </span>
                                  )}
                                  <span
                                    className={`w-2 h-2 rounded-full ${catDot}`}
                                    title={meta.category}
                                  />
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Role-Contextual Cross-Table Workspaces */}
            <div className="pt-2 border-t border-[#DDE3EA]">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {lang === 'vi' ? 'Điều phối Liên bảng (Theo vai trò)' : 'Cross-Table Governance'}
              </div>
              <div className="space-y-0.5 mt-1">
                <button
                  type="button"
                  onClick={() => setActiveWorkspace('approvals_inbox')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[4px] text-[12px] cursor-pointer ${
                    activeWorkspace === 'approvals_inbox'
                      ? 'bg-[#ECFDF5] text-[#0F5A3C] font-semibold'
                      : 'text-[#334155] hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CheckSquareOffset size={15} />
                    <span>
                      {lang === 'vi' ? 'Phê duyệt & Phiếu sửa nguồn' : 'Approvals & Source Tickets'}
                    </span>
                  </span>
                  {pendingApprovalCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] font-mono text-[10px] font-bold">
                      {pendingApprovalCount}
                    </span>
                  )}
                </button>

                {(role === 'steward' || role === 'admin') && (
                  <button
                    type="button"
                    onClick={() => setActiveWorkspace('mapping_moving')}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[4px] text-[12px] cursor-pointer ${
                      activeWorkspace === 'mapping_moving'
                        ? 'bg-[#ECFDF5] text-[#0F5A3C] font-semibold'
                        : 'text-[#334155] hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ArrowsLeftRight size={15} />
                      <span>
                        {lang === 'vi' ? 'Ánh xạ & Chuyển dữ liệu' : 'Data Mapping & Moving'}
                      </span>
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveWorkspace('dataset_snapshots')}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[4px] text-[12px] cursor-pointer ${
                    activeWorkspace === 'dataset_snapshots'
                      ? 'bg-[#ECFDF5] text-[#0F5A3C] font-semibold'
                      : 'text-[#334155] hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <GitBranch size={15} />
                    <span>
                      {lang === 'vi' ? 'Phiên bản Tập dữ liệu' : 'Dataset Snapshots'}
                    </span>
                  </span>
                </button>

                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => setActiveWorkspace('admin_registry')}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[4px] text-[12px] cursor-pointer ${
                      activeWorkspace === 'admin_registry'
                        ? 'bg-[#ECFDF5] text-[#0F5A3C] font-semibold'
                        : 'text-[#334155] hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <GearSix size={15} />
                      <span>
                        {lang === 'vi' ? 'Từ điển ESS & Metadata' : 'Glossary & Metadata Sync'}
                      </span>
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Legend & Role Scope Footer */}
          <div className="p-3 border-t border-[#DDE3EA] bg-[#F8FAFC] text-[11px] space-y-1.5">
            <div className="font-semibold text-slate-600 flex items-center justify-between">
              <span>{lang === 'vi' ? 'Phân loại bảng dữ liệu' : 'Data Category Legend'}</span>
              <ClockCounterClockwise size={13} className="text-slate-400" />
            </div>
            <div className="flex items-center gap-3 text-[10px] text-slate-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" /> Master
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#0284C7]" /> Reference
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#D97706]" /> Operational
              </span>
            </div>
            <div className="pt-1 border-t border-slate-200 text-[10px] text-slate-500 flex items-center justify-between">
              <span>{roleLabels[role][lang]}</span>
              <Database size={12} />
            </div>
          </div>
        </aside>

        {/* PRIMARY MAIN CONTENT */}
        <main className="flex-1 min-w-0 flex flex-col overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
